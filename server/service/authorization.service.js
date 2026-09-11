const User = require("../models/user.model");
const rolePolicy = require("../auth/rolePolicy.auth");
const InvalidRequestError = require("../errors/invalidrequestpayload");
const InternalServerError = require("../errors/internalservererror");
const UnauthorizedError = require("../errors/unauthorizederror");
const ServiceUnavailableError = require("../errors/serviceerror");
const { redisclient } = require("../config/redisconfig");
const sessiondb = require("../models/session.model");
const User = require("../models/user.model");
const Department = require("../models/department");
const TeacherAssignment = require("../models/teacherassignment");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const ForbiddenError = require("../errors/forbiddenerror");
exports.repopulateredisSession = async (data) => {
  if (!data) {
    throw new UnauthorizedError();
  }
  const redissessionId = "session:" + data.sessionId;
  const expire = 8 * 24 * 60 * 60;
  let repopulatedSession;
  try {
    repopulatedSession = await redisclient
      .multi()
      .hSet(redissessionId, {
        userId: data.userId,
        sessionId: data.sessionId,
        authVersion: data.authVersion,
        sessionState: data.sessionState,
        createdAt: data.createdAt,
        lastActivityAt: data.lastActivityAt,
        currentRefreshTokenHash: data.currentRefreshTokenHash,
      })
      .expire(redissessionId, expire)
      .exec();
  } catch {
    throw new ServiceUnavailableError();
  }
  if (!repopulatedSession) {
    throw new ServiceUnavailableError();
  }
  const [hsetresult, expireresult] = repopulatedSession;
  if (hsetresult[0] || expireresult[0] || expireresult[1] === 0) {
    throw new ServiceUnavailableError();
  }
  return data.sessionId;
};

exports.getAuthenticatedSession = async (verifiedTokenData) => {
  if (!verifiedTokenData) {
    throw new UnauthorizedError();
  }
  let redisSession;
  let dbSession;
  let redisSessionData;
  try {
    redisSession = await exports.getsession(verifiedTokenData.sessionId);
  } catch (error) {
    if (error.name === "UnauthorizedError") {
      try {
        dbSession = await sessiondb.findOne({
          sessionId: verifiedTokenData.sessionId,
        });
      } catch {
        throw new ServiceUnavailableError();
      }
      if (!dbSession) {
        throw new UnauthorizedError();
      }
      if (
        dbSession.userId.toString() !== verifiedTokenData.userId ||
        dbSession.sessionId !== verifiedTokenData.sessionId ||
        dbSession.authVersion !== verifiedTokenData.authVersion ||
        dbSession.sessionState !== "active"
      ) {
        throw new UnauthorizedError();
      }
      redisSessionData = {
        sessionId: dbSession.sessionId,
        userId: dbSession.userId,
        authVersion: dbSession.authVersion,
        createdAt: dbSession.createdAt,
        lastActivityAt: dbSession.lastActivityAt,
        sessionState: dbSession.sessionState,
        currentRefreshTokenHash: dbSession.currentRefreshTokenHash,
      };
      await exports.repopulateredisSession(redisSessionData);
      return dbSession;
    }
    if (error.name === "ServiceUnavailableError") {
      throw new ServiceUnavailableError();
    }
    throw error;
  }
  if (
    redisSession.userId !== verifiedTokenData.userId ||
    redisSession.sessionId !== verifiedTokenData.sessionId ||
    Number(redisSession.authVersion) !== verifiedTokenData.authVersion ||
    redisSession.sessionState !== "active"
  ) {
    throw new UnauthorizedError();
  }
  return redisSession;
};
exports.getTrusteduserContext = async (userId) => {
  if (!userId) {
    throw new UnauthorizedError();
  }
  let userContextData;
  const institutionIdregex = /^INS-[A-Z0-9]{8}$/;
  const allowedRoles = [
    "owner",
    "principal",
    "admin",
    "accountant",
    "hod",
    "teacher",
  ];
  try {
    userContextData = await User.findById(userId);
  } catch {
    throw new ServiceUnavailableError();
  }
  if (!userContextData) {
    throw new UnauthorizedError();
  }
  if (
    typeof userContextData.institutionId !== "string" ||
    !institutionIdregex.test(userContextData.institutionId)
  ) {
    throw new UnauthorizedError();
  }
  if (!allowedRoles.includes(userContextData.role)) {
    throw new UnauthorizedError();
  }
  if (userContextData.status !== "active") {
    throw new UnauthorizedError();
  }
  const userContext = {
    userId: userContextData._id,
    institutionId: userContextData.institutionId,
    role: userContextData.role,
  };
  return userContext;
};
exports.evaluatePermission = (role, permission) => {
  if (!role || !permission) {
    throw new InvalidRequestError();
  }
  if (!rolePolicy[role]) {
    throw new InternalServerError();
  }
  if (!rolePolicy[role].includes(permission)) {
    return false;
  }
  return true;
};
exports.scopeContextResolution = async (
  userId,
  authenticatedInstitutionId,
  role,
) => {
  if (!userId || !authenticatedInstitutionId || !role) {
    throw new InvalidRequestError();
  }
  if (role === "owner") {
    let scopeContext = {
      userId: userId,
      institutionId: authenticatedInstitutionId,
      role: role,
      scope: "Institution",
    };
    return scopeContext;
  }
  if (role === "principal") {
    let scopeContext = {
      userId: userId,
      institutionId: authenticatedInstitutionId,
      role: role,
      scope: "Institution",
    };
    return scopeContext;
  }
  if (role === "accountant") {
    let scopeContext = {
      userId: userId,
      institutionId: authenticatedInstitutionId,
      role: role,
      scope: "Institution",
    };
    return scopeContext;
  }
  if (role === "admin") {
    let scopeContext = {
      userId: userId,
      institutionId: authenticatedInstitutionId,
      role: role,
      scope: "Institution",
    };
    return scopeContext;
  }
  if (role === "hod") {
    let retrievedHodDepartment;
    try {
      retrievedHodDepartment = await Department.findOne({
        institutionId: authenticatedInstitutionId,
        hodUserId: userId,
      });
    } catch (error) {
      if (error.name === "CastError") {
        throw new InvalidRequestError();
      }
      throw new ServiceUnavailableError();
    }
    if (!retrievedHodDepartment) {
      let scopeContext = {
        userId: userId,
        institutionId: authenticatedInstitutionId,
        role: role,
        scope: "No Active Department",
      };
      return scopeContext;
    }
    if (
      retrievedHodDepartment.institutionId.toString() !==
      authenticatedInstitutionId
    ) {
      throw new ResourceUnavailableError();
    }
    if (retrievedHodDepartment.status !== "active") {
      let scopeContext = {
        userId: userId,
        institutionId: authenticatedInstitutionId,
        role: role,
        scope: "No Active Department",
      };
      return scopeContext;
    }
    let scopeContext = {
      userId: userId,
      institutionId: authenticatedInstitutionId,
      role: role,
      scope: {
        departmentId: retrievedHodDepartment._id,
      },
    };
    return scopeContext;
  }
  if (role === "teacher") {
    let retrievedTeacherAssignment;
    try {
      retrievedTeacherAssignment = await TeacherAssignment.find({
        teacherId: userId,
        institutionId: authenticatedInstitutionId,
        status: "active",
      });
    } catch (error) {
      if (error.name === "CastError") {
        throw new InvalidRequestError();
      }
      throw new ServiceUnavailableError();
    }
    if (retrievedTeacherAssignment.length === 0) {
      let scopeContext = {
        userId: userId,
        institutionId: authenticatedInstitutionId,
        role: role,
        scope: "No Active Teacher Assignment",
      };
      return scopeContext;
    }
    let assignments = retrievedTeacherAssignment.map((assignment) => {
      let context = {
        classId: assignment.classId,
        subjectId: assignment.subjectId,
        academicYearId: assignment.academicYearId,
      };
      return context;
    });
    let scopeContext = {
      userId: userId,
      institutionId: authenticatedInstitutionId,
      role: role,
      scope: assignments,
    };
    return scopeContext;
  }
  throw new InvalidRequestError();
};
exports.scopeAuthorization = (
  authenticatedScopeContext,
  targetScopeContext,
) => {
  if (!authenticatedScopeContext || !targetScopeContext) {
    throw new InvalidRequestError();
  }
  if (authenticatedScopeContext.role === "owner") {
    if (
      authenticatedScopeContext.institutionId !==
      targetScopeContext.institutionId
    ) {
      throw new ForbiddenError();
    }
    return true;
  }
  if (authenticatedScopeContext.role === "principal") {
    if (
      authenticatedScopeContext.institutionId !==
      targetScopeContext.institutionId
    ) {
      throw new ForbiddenError();
    }
    return true;
  }
  if (authenticatedScopeContext.role === "accountant") {
    if (
      authenticatedScopeContext.institutionId !==
      targetScopeContext.institutionId
    ) {
      throw new ForbiddenError();
    }
    return true;
  }
  if (authenticatedScopeContext.role === "admin") {
    if (
      authenticatedScopeContext.institutionId !==
      targetScopeContext.institutionId
    ) {
      throw new ForbiddenError();
    }
    return true;
  }
  if (authenticatedScopeContext.role === "hod") {
    if (
      authenticatedScopeContext.institutionId !==
        targetScopeContext.institutionId ||
      authenticatedScopeContext.scope.departmentId !==
        targetScopeContext.departmentId
    ) {
      throw new ForbiddenError();
    }
    return true;
  }
  if (authenticatedScopeContext.role === "teacher") {
    const isWithinScope = authenticatedScopeContext.scope.some(
      (fields) =>
        fields.classId === targetScopeContext.classId &&
        fields.subjectId === targetScopeContext.subjectId &&
        fields.academicYearId === targetScopeContext.academicYearId,
    );
    if (!isWithinScope) {
      throw new ForbiddenError();
    }
    return true;
  }
  throw new InvalidRequestError();
};
