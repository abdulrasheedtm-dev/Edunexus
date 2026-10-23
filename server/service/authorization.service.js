const User = require("../models/user.model");
const rolePolicy = require("../auth/rolepermissionpolicy.auth");
const InvalidRequestError = require("../errors/invalidrequestpayload");
const InternalServerError = require("../errors/internalservererror");
const UnauthorizedError = require("../errors/unauthorizederror");
const ServiceUnavailableError = require("../errors/serviceerror");
const { redisclient } = require("../config/redisconfig");
const sessiondb = require("../models/session.model");
const Department = require("../models/department");
const TeacherAssignment = require("../models/teacherassignment");
const ResourceUnavailableError = require("../errors/resourceunavailableerror");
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
exports.getsession = async (sessionid) => {
  if (!sessionid) {
    throw new UnauthorizedError();
  }
  const redissessionid = "session:" + sessionid;
  let redisdata = null;
  try {
    redisdata = await redisclient.hGetAll(redissessionid);
  } catch {
    throw new ServiceUnavailableError();
  }
  if (Object.keys(redisdata).length === 0) {
    throw new UnauthorizedError();
  }
  return redisdata;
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
    Number(redisSession.authVersion) !==
      Number(verifiedTokenData.authVersion) ||
    redisSession.sessionState !== "active"
  ) {
    throw new UnauthorizedError();
  }
  return redisSession;
};
exports.getTrusteduserContext = async (userId, authVersion) => {
  if (!userId || !authVersion) {
    throw new UnauthorizedError();
  }
  let userContextData;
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
  if (!userContextData.institutionId) {
    throw new UnauthorizedError();
  }
  if (!allowedRoles.includes(userContextData.role)) {
    throw new UnauthorizedError();
  }
  if (userContextData.status !== "active") {
    throw new UnauthorizedError();
  }
  if (Number(authVersion) !== Number(userContextData.authVersion)) {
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
        departmentId: retrievedHodDepartment._id.toString(),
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
        classId: assignment.classId.toString(),
        subjectId: assignment.subjectId.toString(),
        academicYearId: assignment.academicYearId.toString(),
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
  if (
    !authenticatedScopeContext ||
    !targetScopeContext ||
    !authenticatedScopeContext.institutionId ||
    !authenticatedScopeContext.scope ||
    !targetScopeContext.institutionId ||
    !targetScopeContext.scope
  ) {
    throw new InvalidRequestError();
  }
  if (targetScopeContext.scope === "Institution") {
    if (
      targetScopeContext.institutionId !==
      authenticatedScopeContext.institutionId
    ) {
      throw new ForbiddenError();
    }
    return true;
  }
  if (targetScopeContext.scope === "Department") {
    if (
      targetScopeContext.institutionId !==
        authenticatedScopeContext.institutionId ||
      targetScopeContext.departmentId !==
        authenticatedScopeContext.scope.departmentId
    ) {
      throw new ForbiddenError();
    }
    return true;
  }
  if (targetScopeContext.scope === "TeacherAssignment") {
    if (
      targetScopeContext.institutionId ===
      authenticatedScopeContext.institutionId
    ) {
      const isWithInScope = authenticatedScopeContext.scope.some(
        (fields) =>
          fields.classId === targetScopeContext.classId &&
          fields.subjectId === targetScopeContext.subjectId &&
          fields.academicYearId === targetScopeContext.academicYearId,
      );
      if (!isWithInScope) {
        throw new ForbiddenError();
      }
      return true;
    }
  }
  throw new ForbiddenError();
};
