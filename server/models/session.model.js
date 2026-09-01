const mongoose = require("mongoose");
const user = require("../models/user.model");
const sessionschema = new mongoose.Schema(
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
    lastActivityAt: {
      type: Date,
      default: Date.now,
      required: [true, "lastActivityAt is required"],
    },
    device: {
      os: { type: String, required: [true, "os is required"] },
      browser: { type: String, required: [true, "browser is required"] },
      deviceType: { type: String, required: [true, "device type is required"] },
    },
    sessionState: {
      type: String,
      required: [true, "sessionState is required"],
      enum: ["active", "revoked", "password_change_required"],
    },
    currentRefreshTokenHash: {
      type: String,
      required: [true, "currentRefreshTokenHash is required"],
    },
    recentlyRotatedTokenHashes: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: {
      createdAt: "createdAt",
    },
  },
);
const sessionModel = mongoose.model("Session", sessionschema);
module.exports = sessionModel;
