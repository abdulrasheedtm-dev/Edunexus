const mongoose = require("mongoose");
const user = require("../models/user.model");
const passwordChangeSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: [true, "sessionId is required"],
      unique: [true, "sessionId must be unique"],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: user,
      required: [true, "userId is required"],
    },
    authVersion: {
      type: Number,
      required: [true, "authVersion is required"],
      default: 1,
    },
    device: {
      os: { type: String, required: [true, "os is required"] },
      browser: { type: String, required: [true, "browser is required"] },
      deviceType: { type: String, required: [true, "device type is required"] },
    },
    sessionState: {
      type: String,
      required: [true, "sessionState is required"],
      enum: ["password_change_required", "completed"],
      default: "password_change_required",
    },
    lastActivityAt: {
      type: Date,
      default: Date.now,
      required: [true, "lastActivityAt is required"],
    },
  },
  {
    timestamps: {
      createdAt: "createdAt",
    },
  },
);
const passwordChangeSession = mongoose.model(
  "PasswordChangeSession",
  passwordChangeSchema,
);
module.exports = passwordChangeSession;
