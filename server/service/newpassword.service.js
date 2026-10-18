const bcrypt = require("bcrypt");
const ServiceUnavailableError = require("../errors/serviceerror");
const User = require("../models/user.model");
const PasswordSession = require("../models/passwordchangesession.model");
const ResourceUnavailableError = require("../errors/resourceunavailableerror");
const InvalidRequestError = require("../errors/invalidrequest");
const TransactionRollBackError = require("../errors/sessionrollbackerror");
const { redisclient } = require("../config/redisconfig");
const {
  createAuditEvent,
} = require("../audit.service/createauditevent.service");
exports.updateUserAfterPasswordChange = async (data) => {
  if (!data) {
    throw new InvalidRequestError();
  }
  let previousUserState;
  const { newPassword, userId } = data;
  const saltCount = 10;
  let hashedPassword;
  try {
    hashedPassword = await bcrypt.hash(newPassword, saltCount);
  } catch {
    throw new ServiceUnavailableError();
  }
  try {
    previousUserState = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          passwordHash: hashedPassword,
          mustChangePassword: false,
        },
        $inc: { authVersion: 1 },
      },
      { runValidators: true },
    );
  } catch {
    throw new ServiceUnavailableError();
  }
  if (!previousUserState) {
    throw new ResourceUnavailableError();
  }
  let rollBackData = {
    userId: userId,
    passwordHash: previousUserState.passwordHash,
    mustChangePassword: previousUserState.mustChangePassword,
    authVersion: previousUserState.authVersion,
  };
  return rollBackData;
};
exports.updatePasswordSessionState = async (sessionId) => {
  if (!sessionId) {
    throw new InvalidRequestError();
  }
  let previousSessionState;
  const updateTime = new Date();
  try {
    previousSessionState = await PasswordSession.findOneAndUpdate(
      { sessionId: sessionId, sessionState: "password_change_required" },
      {
        $set: { sessionState: "completed", lastActivityAt: updateTime },
      },
      { runValidators: true },
    );
  } catch {
    throw new ServiceUnavailableError();
  }
  if (!previousSessionState) {
    throw new ResourceUnavailableError();
  }
  let sessionStateData = {
    sessionState: previousSessionState.sessionState,
    lastActivityAt: previousSessionState.lastActivityAt,
  };
  return sessionStateData;
};
exports.rollbackUserAfterPasswordChange = async (rollbackdata) => {
  if (!rollbackdata) {
    throw new InvalidRequestError();
  }
  let rolledBackData;
  try {
    rolledBackData = await User.findByIdAndUpdate(
      rollbackdata.userId,
      {
        $set: {
          passwordHash: rollbackdata.passwordHash,
          mustChangePassword: rollbackdata.mustChangePassword,
          authVersion: rollbackdata.authVersion,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );
  } catch {
    throw new ServiceUnavailableError();
  }
  if (!rolledBackData) {
    throw new ResourceUnavailableError();
  }
  return rolledBackData;
};
exports.rollBackSessionState = async (sessionId, sessionrollbackdata) => {
  if (!sessionId) {
    throw new InvalidRequestError();
  }
  let rolledbacksessionstate;
  try {
    rolledbacksessionstate = await PasswordSession.findOneAndUpdate(
      { sessionId: sessionId, sessionState: "completed" },
      {
        $set: {
          sessionState: sessionrollbackdata.sessionState,
          lastActivityAt: sessionrollbackdata.lastActivityAt,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );
  } catch {
    throw new ServiceUnavailableError();
  }
  if (!rolledbacksessionstate) {
    throw new ResourceUnavailableError();
  }
  return rolledbacksessionstate;
};
exports.deleteredispasswordchangesession = async (sessionId) => {
  if (!sessionId) {
    throw new InvalidRequestError();
  }
  let deletedredissession;
  try {
    deletedredissession = await redisclient.del("session:" + sessionId);
  } catch {
    throw new ServiceUnavailableError();
  }
  if (deletedredissession === 0) {
    throw new ResourceUnavailableError();
  }
  return deletedredissession;
};
exports.orchestratePasswordChange = async (
  data,
  sessionId,
  authenticatedUserRole,
  authenticatedInstitutionId,
) => {
  if (
    !data ||
    !sessionId ||
    !authenticatedInstitutionId ||
    !authenticatedUserRole
  ) {
    throw new InvalidRequestError();
  }
  let rollbackdata;
  let sessionrollbackdata;
  let sessionRollBackError = false;
  let userRollBackError = false;
  rollbackdata = await exports.updateUserAfterPasswordChange(data);
  try {
    sessionrollbackdata = await exports.updatePasswordSessionState(sessionId);
    const auditPayload = {
      actor: "user",
      userId: data.userId,
      role: authenticatedUserRole,
      institutionId: authenticatedInstitutionId,
      action: "PASSWORD_CHANGED",
      resource: {
        resourceType: "user",
        resourceId: data.userId,
      },
      changes: {
        before: { mustChangePassword: previousUserState.mustChangePassword },
        after: { mustChangePassword: true },
      },
      reason: "Necessary password change",
    };
    createAuditEvent(auditPayload).catch((error) => {
      console.error(
        `[Audit Failed] Failed to record PASSWORD_CHANGED for user ${data.userId}:`,
        error.message || error,
      );
    });
  } catch (sessionStateError) {
    try {
      await exports.rollbackUserAfterPasswordChange(rollbackdata);
    } catch {
      throw new TransactionRollBackError();
    }
    throw sessionStateError;
  }
  try {
    await exports.deleteredispasswordchangesession(sessionId);
  } catch (redisError) {
    try {
      await exports.rollBackSessionState(sessionId, sessionrollbackdata);
    } catch {
      sessionRollBackError = true;
    }
    try {
      await exports.rollbackUserAfterPasswordChange(rollbackdata);
    } catch {
      userRollBackError = true;
    }
    if (sessionRollBackError || userRollBackError) {
      throw new TransactionRollBackError();
    }
    throw redisError;
  }
  return {
    success: true,
  };
};
