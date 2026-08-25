const User = require("../models/user.model");
const InvalidCredentialError = require("../errors/invalidcredentials");
const bcrypt = require("bcrypt");
exports.login = async (req, res, next) => {
  let user = null;
  const { identifier, password } = req.body;
  const emailregex = new RegExp(
    "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
  );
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
  }
};
