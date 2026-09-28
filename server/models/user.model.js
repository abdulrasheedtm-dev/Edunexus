const mongoose = require("mongoose");
require("../models/institution.model");
const userSchema = new mongoose.Schema(
  {
    institutionalId: {
      type: String,
      required: [true, "institutionalId is required"],
    },
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      required: [true, "institutionId is required"],
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: [true, "Email must be unique"],
    },
    authVersion: {
      type: Number,
      required: [true, "authVersion is required"],
      default: 1,
    },
    passwordHash: {
      type: String,
      required: [true, "Password is required"],
    },
    role: {
      type: String,
      required: [true, "Role is required"],
      enum: ["owner", "principal", "admin", "accountant", "hod", "teacher"],
    },
    status: {
      type: String,
      required: [true, "Status is required"],
      enum: ["active", "inactive"],
    },
    mustChangePassword: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  },
);
userSchema.index(
  {
    institutionId: 1,
    institutionalId: 1,
  },
  { unique: true },
);
userSchema.index(
  { institutionId: 1 },
  { unique: true, partialFilterExpression: { role: "owner" } },
);
const userModel = mongoose.model("User", userSchema);
module.exports = userModel;
