const User = require("../models/user.model");
const InvalidCredentialError = require("../errors/invalidcredentials");
const bcrypt = require("bcrypt");
const deviceInfo = require("../util/deviceinformation.util");
const authservice = require("../service/auth.service");
exports.login = async (req, res, next) => {
  let user = null;
  let sessionId = null;
  let data = null;
  let refreshToken = null;
  let refreshTokenHash = null;
  let sessionData = null;
  const { identifier, password } = req.body;
  const emailregex = new RegExp(
    "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
  );
  const device = deviceInfo.deviceInformation(req);
  if (emailregex.test(identifier)) {
    user = await User.findOne({ email: identifier });
  } else {
    user = await User.findOne({ institutionalId: identifier });
  }
  if (!user) {
    return next(new InvalidCredentialError());
  }
  if (user.status === "inactive") {
    return next(new InvalidCredentialError());
  }
  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    return next(new InvalidCredentialError());
  }
  if (user.mustChangePassword) {
    // TODO: Implement the mandatory password-change flow before creating an authenticated session.
  }
  sessionId = authservice.generatesessionid();
  data = {
    userId: user._id,
    authVersion: user.authVersion,
    sessionId: sessionId,
  };
  refreshToken = authservice.generaterefreshtoken(data);
  refreshTokenHash = authservice.hashrefreshtoken(refreshToken);
  sessionData = {
    sessionId: sessionId,
    userId: user._id,
    authVersion: user.authVersion,
    device: device,
    refreshTokenHash: refreshTokenHash,
  };
};
