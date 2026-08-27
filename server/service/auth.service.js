const jwt = require("jsonwebtoken");
const config = require("../config/config");
const InvalidAuthenticationError = require("../errors/invalidcredentials");
const UnauthorizedError = require("../errors/unauthorizederror");
const crypto = require("node:crypto");
const { redisclient } = require("../config/redisconfig");
const ServiceUnavailableError = require("../errors/serviceerror");
const sessiondb = require("../models/session.model");
exports.generateaccesstoken = (data) => {
  if (!data) {
    throw new InvalidAuthenticationError("Invalid Authentication.");
  }
  const token = jwt.sign(
    {
      userId: data.userID,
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
  if (verifiedtoken.type !== "access") {
    throw new UnauthorizedError();
  }
  return verifiedtoken;
};
exports.generaterefreshtoken = (data) => {
  if (!data) {
    throw new UnauthorizedError();
  }
  const refershtoken = jwt.sign(
    {
      userId: data.userID,
      authVersion: data.authVersion,
      sessionId: data.sessionId,
      type: "refresh",
    },
    config.JWT_REFRESH_KEY,
    { expiresIn: config.JWT_REFRESH_TTL },
  );
  return refershtoken;
};
exports.generatesessionid = () => {
  const generatedid = crypto.randomBytes(16).toString("hex");
  return generatedid;
};
exports.createsession = async (data) => {
  const redissessionId = "session:" + data.sessionId;
  const now = Date.now().toString();
  const expire = 8 * 24 * 60 * 60;
  try {
    await redisclient
      .multi()
      .hSet(redissessionId, {
        userId: data.userId,
        authVersion: data.authVersion,
        createdAt: now,
        lastActivityAt: now,
        sessionState: "active",
        refreshTokenHash: data.refreshTokenHash,
      })
      .expire(redissessionId, expire)
      .exec();
  } catch (error) {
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
    //dont know what to do ＞﹏＜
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
      sessionState: "active",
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
