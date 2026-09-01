const mongoose = require("mongoose");
const userSchema = new mongoose.Schema(
  {
    institutionalId: {
      type: String,
      required: [true, "institutionalId is required"],
      unique: [true, "institutionalId must be unique"],
    },
    institutionId: {
      type: String,
      required: [true, "institutionId is required"],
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
      enum: [
        "owner",
        "principal",
        "admin",
        "accountant",
        "fee_collector",
        "hod",
        "teacher",
        "librarian",
        "maintenance",
        "student",
      ],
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
const userModel = mongoose.model("User", userSchema);
module.exports = userModel;
