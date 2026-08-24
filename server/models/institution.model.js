const mongoose = require("mongoose");
const institutionSchema = new mongoose.Schema(
  {
    institutionCode: {
      type: String,
      required: [true, "InstitutionCode is required"],
      unique: [true, "InstitutionCode must be unique"],
    },
    name: {
      type: String,
      required: [true, "Institution name is required"],
    },
    email: {
      type: String,
      required: [true, "Institution email is required"],
      unique: [true, "Institution email must be unique"],
    },
    phone: {
      type: String,
      required: [true, "Institution contact is required"],
    },
    status: {
      type: String,
      required: [true, "Status is required"],
      enum: ["active", "inactive"],
    },
    setupCompleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  },
);
const institutionModel = mongoose.model("Institution", institutionSchema);
module.exports = institutionModel;
