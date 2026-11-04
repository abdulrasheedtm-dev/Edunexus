const jwt = require("jsonwebtoken");
const config = require("../config/config");
const InvalidAuthenticationError = require("../errors/invalidcredentials");
const UnauthorizedError = require("../errors/unauthorizederror");
const crypto = require("node:crypto");
const { redisclient } = require("../config/redisconfig");
const ServiceUnavailableError = require("../errors/serviceerror");
const sessiondb = require("../models/session.model");
const SessionRollbackError = require("../errors/sessionrollbackerror");
const passwordChangeSessiondb = require("../models/passwordchangesession.model");
const authorizationService = require("../service/authorization.service");
const InvalidRequestError = require("../errors/invalidrequestpayload");
const ResourceUnavailableError = require("../errors/resourceunavailableerror");
exports.generateaccesstoken = (data) => {
  if (!data) {
    throw new InvalidAuthenticationError("Invalid Authentication.");
  }
  const token = jwt.sign(
    {
      userId: data.userId,
      institutionId: data.institutionId,
      authVersion: data.authVersion,
      sessionId: data.sessionId,
      type: "access",
    },
    config.JWT_SECRET_KEY,
    { expiresIn: config.JWT_ACCESS_TTL },
  );
  return token;
};
exports.verifytoken = (token) => {
  let verifiedtoken;
  const userIdRegex = /^[a-fA-F0-9]{24}$/;
  const sessionIdRegex = /^[a-f0-9]{32}$/i;
  if (!token) {
    throw new UnauthorizedError();
  }
  try {
    verifiedtoken = jwt.verify(token, config.JWT_SECRET_KEY);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new UnauthorizedError();
    }
    if (error.name === "JsonWebTokenError") {
      throw new UnauthorizedError();
    }
    throw error;
  }
  if (
    typeof verifiedtoken.userId !== "string" ||
    !userIdRegex.test(verifiedtoken.userId)
  ) {
    throw new UnauthorizedError();
  }
  if (
    typeof verifiedtoken.sessionId !== "string" ||
    !sessionIdRegex.test(verifiedtoken.sessionId)
  ) {
    throw new UnauthorizedError();
  }
  const authVersion = Number(verifiedtoken.authVersion);
  if (
    typeof authVersion !== "number" ||
    authVersion <= 0 ||
    !Number.isInteger(authVersion)
  ) {
    throw new UnauthorizedError();
  }
  if (verifiedtoken.type !== "access") {
    throw new UnauthorizedError();
  }
  return verifiedtoken;
};
exports.generaterefreshtoken = (data) => {
  if (!data) {
    throw new UnauthorizedError();
  }
  const refreshtoken = jwt.sign(
    {
      userId: data.userId,
      authVersion: data.authVersion,
      sessionId: data.sessionId,
      type: "refresh",
    },
    config.JWT_REFRESH_KEY,
    { expiresIn: config.JWT_REFRESH_TTL },
  );
  return refreshtoken;
};
exports.generatesessionid = () => {
  const generatedid = crypto.randomBytes(16).toString("hex");
  return generatedid;
};
exports.createsession = async (data) => {
  if (!data) {
    throw new UnauthorizedError();
  }
  const redissessionId = "session:" + data.sessionId;
  const now = Date.now().toString();
  const expire = 7 * 24 * 60 * 60;
  let session = null;
  try {
    session = await redisclient
      .multi()
      .hSet(redissessionId, {
        userId: String(data.userId),
        sessionId: String(data.sessionId),
        authVersion: String(data.authVersion),
        createdAt: String(now),
        lastActivityAt: String(now),
        sessionState: String(data.sessionState),
        currentRefreshTokenHash: String(data.refreshTokenHash),
      })
      .expire(redissessionId, expire)
      .exec();
  } catch (error) {
    throw new ServiceUnavailableError();
  }
  if (!session) {
    throw new ServiceUnavailableError();
  }
  const [hsetresult, expireresult] = session;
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
exports.createsessiondb = async (data) => {
  if (!data) {
    throw new UnauthorizedError();
  }
  let sessiondata;
  let saveddata;
  try {
    sessiondata = new sessiondb({
      sessionId: data.sessionId,
      userId: data.userId,
      authVersion: data.authVersion,
      device: data.device,
      sessionState: data.sessionState,
      currentRefreshTokenHash: data.refreshTokenHash,
    });
    saveddata = await sessiondata.save();
  } catch (error) {
    if (error.name === "ValidationError") {
      throw error;
    }
    throw new ServiceUnavailableError();
  }
  return saveddata;
};
exports.hashrefreshtoken = (refreshtoken) => {
  if (!refreshtoken) {
    throw new UnauthorizedError();
  }
  const hashedrefreshtoken = crypto
    .createHash("sha256")
    .update(refreshtoken, "utf-8")
    .digest("hex");
  return hashedrefreshtoken;
};
exports.sessiondeletionfromdb = async (sessionId) => {
  let deleted = null;
  try {
    deleted = await sessiondb.deleteOne({ sessionId: sessionId });
  } catch (error) {
    throw new ServiceUnavailableError();
  }
  if (deleted.deletedCount === 0) {
    throw new SessionRollbackError();
  }
};
exports.deletesessionfromredis = async (sessionid) => {
  let redisdeleted;
  try {
    redisdeleted = await redisclient.del("session:" + sessionid);
  } catch (rediserror) {
    throw new ServiceUnavailableError();
  }
  if (redisdeleted === 0) {
    throw new SessionRollbackError();
  }
};
exports.orchestrationfunction = async (sessionData, data) => {
  if (!sessionData || !data) {
    throw new UnauthorizedError();
  }
  const sessionId = sessionData.sessionId;
  let accessToken;
  await exports.createsessiondb(sessionData);
  try {
    await exports.createsession(sessionData);
  } catch (rediserror) {
    await exports.sessiondeletionfromdb(sessionId);
    throw rediserror;
  }
  try {
    accessToken = exports.generateaccesstoken(data);
  } catch (accesstokenerror) {
    await exports.deletesessionfromredis(sessionId);
    await exports.sessiondeletionfromdb(sessionId);
    throw accesstokenerror;
  }
  return accessToken;
};
exports.generatepasswordchangetoken = (data) => {
  if (!data) {
    throw new InvalidAuthenticationError();
  }
  const passwordchangeaccesstoken = jwt.sign(
    {
      userId: data.userId,
      sessionId: data.sessionId,
      authVersion: data.authVersion,
      type: "password_change",
    },
    config.JWT_PASSWORD_CHANGE_ACCESS_KEY,
    {
      expiresIn: config.JWT_PASSWORD_CHANGE_ACCESS_TTL,
    },
  );
  return passwordchangeaccesstoken;
};
exports.verifypasswordchangetoken = (passwordchangeaccesstoken) => {
  let verifiedpasswordchangetoken;
  const userIdRegex = /^[a-fA-F0-9]{24}$/;
  const sessionIdRegex = /^[a-f0-9]{32}$/i;
  if (!passwordchangeaccesstoken) {
    throw new UnauthorizedError();
  }
  try {
    verifiedpasswordchangetoken = jwt.verify(
      passwordchangeaccesstoken,
      config.JWT_PASSWORD_CHANGE_ACCESS_KEY,
    );
  } catch (verificationerror) {
    if (verificationerror.name === "TokenExpiredError") {
      throw new UnauthorizedError();
    }
    if (verificationerror.name === "JsonWebTokenError") {
      throw new UnauthorizedError();
    }
    throw verificationerror;
  }
  if (
    typeof verifiedpasswordchangetoken.userId !== "string" ||
    !userIdRegex.test(verifiedpasswordchangetoken.userId)
  ) {
    throw new UnauthorizedError();
  }
  if (
    typeof verifiedpasswordchangetoken.sessionId !== "string" ||
    !sessionIdRegex.test(verifiedpasswordchangetoken.sessionId)
  ) {
    throw new UnauthorizedError();
  }
  if (
    typeof verifiedpasswordchangetoken.authVersion !== "number" ||
    verifiedpasswordchangetoken.authVersion <= 0 ||
    !Number.isInteger(verifiedpasswordchangetoken.authVersion)
  ) {
    throw new UnauthorizedError();
  }
  if (verifiedpasswordchangetoken.type !== "password_change") {
    throw new UnauthorizedError();
  }
  return verifiedpasswordchangetoken;
};
exports.createpasswordchangesession = async (data) => {
  if (!data) {
    throw new UnauthorizedError();
  }
  const passwordchangesessionid = "session:" + data.sessionId;
  const expire = 30 * 60;
  const now = Date.now().toString();
  let passwordchangesession;
  try {
    passwordchangesession = await redisclient
      .multi()
      .hSet(passwordchangesessionid, {
        userId: String(data.userId),
        sessionId: String(data.sessionId),
        authVersion: String(data.authVersion),
        sessionState: String(data.sessionState),
        lastActivityAt: String(now),
        createdAt: String(now),
      })
      .expire(passwordchangesessionid, expire)
      .exec();
  } catch (passwordchangesessionerror) {
    throw new ServiceUnavailableError();
  }
  if (!passwordchangesession) {
    throw new ServiceUnavailableError();
  }
  const [hsetresult, expireresult] = passwordchangesession;
  if (hsetresult[0] || expireresult[0] || expireresult[1] === 0) {
    throw new ServiceUnavailableError();
  }
  return data.sessionId;
};
exports.createpasswordchangesessiondb = async (data) => {
  if (!data) {
    throw new UnauthorizedError();
  }
  let passwordChangedata;
  let savedpasswordChangedata;
  try {
    passwordChangedata = new passwordChangeSessiondb({
      sessionId: data.sessionId,
      userId: data.userId,
      authVersion: data.authVersion,
      device: data.device,
      sessionState: data.sessionState,
    });
    savedpasswordChangedata = await passwordChangedata.save();
  } catch (passwordChangedberror) {
    if (passwordChangedberror.name === "ValidationError") {
      throw passwordChangedberror;
    }
    throw new ServiceUnavailableError();
  }
  return savedpasswordChangedata;
};
exports.getpasswordchangesession = async (sessionId) => {
  if (!sessionId) {
    throw new UnauthorizedError();
  }
  const passwordChangeSessionId = "session:" + sessionId;
  let passwordChangeSessionRedisData;
  try {
    passwordChangeSessionRedisData = await redisclient.hGetAll(
      passwordChangeSessionId,
    );
  } catch {
    throw new ServiceUnavailableError();
  }
  if (Object.keys(passwordChangeSessionRedisData).length === 0) {
    throw new UnauthorizedError();
  }
  return passwordChangeSessionRedisData;
};
exports.deletepasswordchangesessionfromdb = async (sessionId) => {
  if (!sessionId) {
    throw new UnauthorizedError();
  }
  let deletedPasswordChangeSessiondata = null;
  try {
    deletedPasswordChangeSessiondata = await passwordChangeSessiondb.deleteOne({
      sessionId: sessionId,
    });
  } catch {
    throw new ServiceUnavailableError();
  }
  if (deletedPasswordChangeSessiondata.deletedCount === 0) {
    throw new SessionRollbackError();
  }
};
exports.deletepasswordchangesessionfromredis = async (sessionid) => {
  let deletedredispasswordsession;
  try {
    deletedredispasswordsession = await redisclient.del("session:" + sessionid);
  } catch (rediserror) {
    throw new ServiceUnavailableError();
  }
  if (deletedredispasswordsession === 0) {
    throw new SessionRollbackError();
  }
};
exports.orchestratepasswordchangesession = async (sessionData, data) => {
  if (!sessionData || !data) {
    throw new UnauthorizedError();
  }
  let sessionId = sessionData.sessionId;
  let passwordChangeToken;
  await exports.createpasswordchangesessiondb(sessionData);
  try {
    await exports.createpasswordchangesession(sessionData);
  } catch (redisError) {
    await exports.deletepasswordchangesessionfromdb(sessionId);
    throw redisError;
  }
  try {
    passwordChangeToken = exports.generatepasswordchangetoken(data);
  } catch (tokenError) {
    await exports.deletepasswordchangesessionfromredis(sessionId);
    await exports.deletepasswordchangesessionfromdb(sessionId);
    throw tokenError;
  }
  return passwordChangeToken;
};
exports.updateRedisSession = async (
  sessionId,
  newRefreshTokenHash,
  redisData,
) => {
  if (!sessionId) {
    throw new UnauthorizedError();
  }
  let existingData;
  try {
    existingData = await exports.getsession(sessionId);
  } catch (error) {
    if (error.name === "ServiceUnavailableError") {
      throw new ServiceUnavailableError();
    }
    if (error.name === "UnauthorizedError") {
      let recreateSession;
      let redisSessionId = "session:" + sessionId;
      const expire = 8 * 24 * 60 * 60;
      const now = Date.now().toString();
      try {
        recreateSession = await redisclient
          .multi()
          .hSet(redisSessionId, {
            userId: redisData.userId,
            sessionId: redisData.sessionId,
            authVersion: redisData.authVersion,
            createdAt: redisData.createdAt,
            lastActivityAt: now,
            sessionState: redisData.sessionState,
            currentRefreshTokenHash: redisData.currentRefreshTokenHash,
          })
          .expire(redisSessionId, expire)
          .exec();
      } catch {
        throw new ServiceUnavailableError();
      }
      if (!recreateSession) {
        throw new ServiceUnavailableError();
      }
      const [hsetresult, expireresult] = recreateSession;
      if (hsetresult[0] || expireresult[0] || expireresult[1] === 0) {
        throw new ServiceUnavailableError();
      }
      return sessionId;
    }
    throw new ServiceUnavailableError();
  }
  let redisSessionId = "session:" + sessionId;
  const now = Date.now().toString();
  const expire = 8 * 24 * 60 * 60;
  let updatedRedisSession;
  try {
    updatedRedisSession = await redisclient
      .multi()
      .hSet(redisSessionId, {
        currentRefreshTokenHash: newRefreshTokenHash,
        lastActivityAt: now,
      })
      .expire(redisSessionId, expire)
      .exec();
  } catch {
    throw new ServiceUnavailableError();
  }
  if (!updatedRedisSession) {
    throw new ServiceUnavailableError();
  }
  const [hsetresult, expireresult] = updatedRedisSession;
  if (hsetresult[0] || expireresult[0] || expireresult[1] === 0) {
    throw new ServiceUnavailableError();
  }
  return sessionId;
};
exports.verifyrefreshtoken = (refreshToken) => {
  if (!refreshToken) {
    throw new UnauthorizedError();
  }
  let verifiedrefreshtoken;
  const userIdRegex = /^[a-fA-F0-9]{24}$/;
  const sessionIdRegex = /^[a-f0-9]{32}$/i;
  try {
    verifiedrefreshtoken = jwt.verify(refreshToken, config.JWT_REFRESH_KEY);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new UnauthorizedError();
    }
    if (error.name === "JsonWebTokenError") {
      throw new UnauthorizedError();
    }
    throw error;
  }
  if (!verifiedrefreshtoken) {
    throw new UnauthorizedError();
  }
  if (
    typeof verifiedrefreshtoken.userId !== "string" ||
    !userIdRegex.test(verifiedrefreshtoken.userId)
  ) {
    throw new UnauthorizedError();
  }
  if (
    typeof verifiedrefreshtoken.sessionId !== "string" ||
    !sessionIdRegex.test(verifiedrefreshtoken.sessionId)
  ) {
    throw new UnauthorizedError();
  }
  const authVersion = Number(verifiedrefreshtoken.authVersion);
  if (
    typeof authVersion !== "number" ||
    authVersion <= 0 ||
    !Number.isInteger(authVersion)
  ) {
    throw new UnauthorizedError();
  }
  if (verifiedrefreshtoken.type !== "refresh") {
    throw new UnauthorizedError();
  }
  return verifiedrefreshtoken;
};
exports.revokeSession = async (sessionId) => {
  if (!sessionId) {
    throw new InvalidRequestError();
  }
  let previousSessionState;
  let sessionData;
  try {
    previousSessionState = await sessiondb.findOne({
      sessionId: sessionId,
    });
  } catch {
    throw new ServiceUnavailableError();
  }
  if (!previousSessionState) {
    throw new ResourceUnavailableError();
  }
  try {
    sessionData = await sessiondb.findOneAndUpdate(
      { sessionId: sessionId },
      {
        $set: {
          sessionState: "revoked",
        },
      },
      { new: true, runValidators: true },
    );
  } catch (error) {
    if (error.name === "ValidationError") {
      throw new ServiceUnavailableError();
    }
    throw new ServiceUnavailableError();
  }
  if (!sessionData) {
    throw new ResourceUnavailableError();
  }
  try {
    await exports.deletesessionfromredis(sessionId);
  } catch (rediserror) {
    if (rediserror.name === "ServiceUnavailableError") {
      let rollBackSession;
      try {
        rollBackSession = await sessiondb.findOneAndUpdate(
          { sessionId: sessionId, sessionState: sessionData.sessionState },
          {
            $set: {
              sessionState: previousSessionState.sessionState,
            },
          },
          { new: true, runValidators: true },
        );
      } catch (dberror) {
        if (dberror.name === "ValidationError") {
          throw new ServiceUnavailableError();
        }
        throw new SessionRollbackError();
      }
      if (!rollBackSession) {
        throw new SessionRollbackError();
      }
      throw rediserror;
    }
    if (rediserror.name === "SessionRollbackError") {
      //this is an acceptable idempotent state
      return true;
    }
  }
  return true;
};
exports.validateRefreshSession = async (
  verifiedrefreshtoken,
  rawrefreshtoken,
) => {
  if (!verifiedrefreshtoken || !rawrefreshtoken) {
    throw new UnauthorizedError();
  }
  const graceWindow = 15 * 1000;
  const now = Date.now();
  let validatedRefreshSession;
  validatedRefreshSession =
    await authorizationService.getAuthenticatedSession(verifiedrefreshtoken);
  if (!validatedRefreshSession) {
    throw new UnauthorizedError();
  }
  let incominghashedrefreshtoken = exports.hashrefreshtoken(rawrefreshtoken);
  if (
    validatedRefreshSession.currentRefreshTokenHash !==
    incominghashedrefreshtoken
  ) {
    let recentTokenHashes;
    try {
      recentTokenHashes = await sessiondb.findOne({
        sessionId: verifiedrefreshtoken.sessionId,
      });
    } catch {
      throw new ServiceUnavailableError();
    }
    if (!recentTokenHashes) {
      throw new UnauthorizedError();
    }
    if (
      recentTokenHashes.recentlyRotatedTokenHashes.includes(
        incominghashedrefreshtoken,
      )
    ) {
      const isMostRecentRefreshHash =
        recentTokenHashes.recentlyRotatedTokenHashes[
          recentTokenHashes.recentlyRotatedTokenHashes.length - 1
        ] === incominghashedrefreshtoken;
      const elapsedTime =
        now - new Date(recentTokenHashes.lastActivityAt).getTime();
      if (isMostRecentRefreshHash && elapsedTime < graceWindow) {
        return validatedRefreshSession;
      }
      await exports.revokeSession(verifiedrefreshtoken.sessionId);
    }
    throw new UnauthorizedError();
  }
  return validatedRefreshSession;
};
exports.rotateRefreshTokenOrchestration = async (validatedRefreshSession) => {
  if (!validatedRefreshSession) {
    throw new UnauthorizedError();
  }
  let existingRefreshTokenHash =
    validatedRefreshSession.currentRefreshTokenHash;
  const rotateData = {
    userId: validatedRefreshSession.userId,
    authVersion: validatedRefreshSession.authVersion,
    sessionId: validatedRefreshSession.sessionId,
    type: "refresh",
  };
  let newRefreshToken = exports.generaterefreshtoken(rotateData);
  let newRefreshTokenHash = exports.hashrefreshtoken(newRefreshToken);
  let previousSessionState;
  let rollBackSession;
  let now = new Date();
  try {
    previousSessionState = await sessiondb.findOneAndUpdate(
      {
        sessionId: validatedRefreshSession.sessionId,
        currentRefreshTokenHash: existingRefreshTokenHash,
      },
      {
        $set: {
          currentRefreshTokenHash: newRefreshTokenHash,
          lastActivityAt: now,
        },
        $push: {
          recentlyRotatedTokenHashes: {
            $each: [existingRefreshTokenHash],
            $slice: -5,
          },
        },
      },
      { runValidators: true },
    );
  } catch {
    throw new ServiceUnavailableError();
  }
  if (!previousSessionState) {
    throw new UnauthorizedError();
  }
  const redisData = {
    userId: validatedRefreshSession.userId,
    sessionId: validatedRefreshSession.sessionId,
    authVersion: validatedRefreshSession.authVersion,
    createdAt: validatedRefreshSession.createdAt,
    sessionState: validatedRefreshSession.sessionState,
    currentRefreshTokenHash: newRefreshTokenHash,
  };
  try {
    await exports.updateRedisSession(
      validatedRefreshSession.sessionId,
      newRefreshTokenHash,
      redisData,
    );
  } catch (redisError) {
    try {
      rollBackSession = await sessiondb.findOneAndUpdate(
        {
          sessionId: validatedRefreshSession.sessionId,
          currentRefreshTokenHash: newRefreshTokenHash,
        },
        {
          $set: {
            currentRefreshTokenHash:
              previousSessionState.currentRefreshTokenHash,
            recentlyRotatedTokenHashes:
              previousSessionState.recentlyRotatedTokenHashes,
            lastActivityAt: previousSessionState.lastActivityAt,
          },
        },
        { new: true, runValidators: true },
      );
    } catch {
      throw new ServiceUnavailableError();
    }
    if (!rollBackSession) {
      throw new SessionRollbackError();
    }
    throw redisError;
  }
  return newRefreshToken;
};
exports.rotateRefreshToken = async (validatedRefreshSession) => {
  if (!validatedRefreshSession) {
    throw new UnauthorizedError();
  }
  let newRefreshToken = await exports.rotateRefreshTokenOrchestration(
    validatedRefreshSession,
  );
  return newRefreshToken;
};
exports.logoutAllDevices = async (userId) => {
  if (!userId) {
    throw new UnauthorizedError();
  }
  let activesessions;
  let revokedSessions;
  try {
    activesessions = await sessiondb.find({
      userId: userId,
      sessionState: "active",
    });
    revokedSessions = await sessiondb.updateMany(
      { userId: userId, sessionState: "active" },
      {
        $set: {
          sessionState: "revoked",
        },
      },
      { runValidators: true },
    );
  } catch {
    throw new ServiceUnavailableError();
  }
  if (revokedSessions.matchedCount === 0) {
    return true;
  }
  let sessionIds = activesessions.map((sessions) => sessions.sessionId);
  let redisSessionId;
  let constructedSession = sessionIds.map((sessions) => {
    redisSessionId = "session:" + sessions;
    return redisSessionId;
  });
  try {
    await redisclient.del(...constructedSession);
  } catch {
    throw new ServiceUnavailableError();
  }
  return true;
};
exports.refreshAuthenticationOrchestration = async (
  validatedRefreshSession,
) => {
  if (!validatedRefreshSession) {
    throw new UnauthorizedError();
  }
  const authenticatedUserId = validatedRefreshSession.userId;
  const trustedUserContext = await authorizationService.getTrusteduserContext(
    authenticatedUserId,
    validatedRefreshSession.authVersion,
  );
  const authenticatedInstitutionId = trustedUserContext.institutionId;
  const accessTokenData = {
    userId: validatedRefreshSession.userId,
    institutionId: authenticatedInstitutionId,
    authVersion: validatedRefreshSession.authVersion,
    sessionId: validatedRefreshSession.sessionId,
  };
  const newAccessToken = await exports.generateaccesstoken(accessTokenData);
  const rotatedrefreshToken = await exports.rotateRefreshToken(
    validatedRefreshSession,
  );
  const accessRefreshToken = {
    accessToken: newAccessToken,
    refreshToken: rotatedrefreshToken,
    userId: validatedRefreshSession.userId,
    institutionId: authenticatedInstitutionId,
  };
  return accessRefreshToken;
};
