const jwt = require("jsonwebtoken");
const config = require("../config/config");
const InvalidAuthenticationError = require("../errors/invalidcredentials");
const UnauthorizedError = require("../errors/unauthorizederror");
const crypto = require("node:crypto");
const { redisclient } = require("../config/redisconfig");
const ServiceUnavailableError = require("../errors/serviceerror");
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
