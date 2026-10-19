const User = require("../models/user.model");
const Institution = require("../models/institution.model");
const InvalidCredentialError = require("../errors/invalidcredentials");
const bcrypt = require("bcrypt");
const deviceInfo = require("../util/deviceinformation.util");
const authservice = require("../service/auth.service");
const ServiceUnavailableError = require("../errors/serviceerror");
const config = require("../config/config");
exports.login = async (req, res, next) => {
  let user = null;
  let sessionId = null;
  let data = null;
  let refreshToken = null;
  let refreshTokenHash = null;
  let sessionData = null;
  let passwordChangeData = null;
  let passwordChangeTokenData = null;
  let sessionState = "active";
  let passwordChangeToken = null;
  const { instituteCode, email, password } = req.body;
  const device = deviceInfo.deviceInformation(req);
  let retrievedInstitution;
  try {
    retrievedInstitution = await Institution.findOne({
      institutionCode: instituteCode,
    });
  } catch (error) {
    throw new ServiceUnavailableError();
  }
  if (!retrievedInstitution) {
    return next(new InvalidCredentialError());
  }
  if (retrievedInstitution.status !== "active") {
    return next(new InvalidCredentialError());
  }
  try {
    const validatedEmail = email.toLowerCase();
    user = await User.findOne({ email: validatedEmail });
  } catch (dberror) {
    return next(new ServiceUnavailableError());
  }
  if (!user) {
    return next(new InvalidCredentialError());
  }
  if (user.status === "inactive") {
    return next(new InvalidCredentialError());
  }
  if (user.institutionId.toString() !== retrievedInstitution._id.toString()) {
    return next(new InvalidCredentialError());
  }
  let match = null;
  try {
    match = await bcrypt.compare(password, user.passwordHash);
  } catch (Bcrypterror) {
    throw new ServiceUnavailableError();
  }
  if (!match) {
    return next(new InvalidCredentialError());
  }
  sessionId = authservice.generatesessionid();
  if (user.mustChangePassword) {
    passwordChangeData = {
      sessionId: sessionId,
      userId: user._id,
      authVersion: user.authVersion,
      device: device,
      sessionState: "password_change_required",
    };
    passwordChangeTokenData = {
      userId: user._id,
      sessionId: sessionId,
      authVersion: user.authVersion,
    };
    passwordChangeToken = await authservice.orchestratepasswordchangesession(
      passwordChangeData,
      passwordChangeTokenData,
    );
    res.status(200).json({
      passwordChangeRequired: true,
      passwordChangeToken: passwordChangeToken,
    });
    return;
  }
  data = {
    userId: user._id,
    authVersion: user.authVersion,
    sessionId: sessionId,
    institutionId: user.institutionId,
  };
  refreshToken = authservice.generaterefreshtoken(data);
  refreshTokenHash = authservice.hashrefreshtoken(refreshToken);
  sessionData = {
    sessionId: sessionId,
    userId: user._id,
    authVersion: user.authVersion,
    device: device,
    sessionState: sessionState,
    refreshTokenHash: refreshTokenHash,
  };
  const accessToken = await authservice.orchestrationfunction(
    sessionData,
    data,
  );
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: false, //(SELFNOTE) Set to true if using HTTPS in production
    sameSite: "lax",
    maxAge: Number(config.COOKIE_REFRESH_TTL) * 24 * 60 * 60 * 1000,
  });
  res.status(200).json({
    accessToken: accessToken,
    user: {
      name: user.name,
      userId: user._id,
      institutionalId: user.institutionalId,
      role: user.role,
    },
  });
};
