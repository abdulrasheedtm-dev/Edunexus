const mongoose = require("mongoose");
require("../models/institution.model");
const studentSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      required: [true, "InstitutionId is required"],
    },
    institutionalId: {
      type: String,
      required: [true, "institutionalId is required"],
      trim: true,
    },
    name: {
      type: String,
      required: [true, "name is required"],
      trim: true,
    },
    dateOfBirth: {
      type: Date,
      required: [true, "dateOfBirth is required"],
    },
    contactInformation: {
      type: String,
      required: [true, "contactInformation is required"],
    },
    status: {
      type: String,
      required: [true, "Status is required"],
      enum: ["active", "inactive"],
    },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  },
);
studentSchema.index(
  {
    institutionId: 1,
    institutionalId: 1,
  },
  { unique: true },
);
const studentModel = mongoose.model("Student", studentSchema);
module.exports = studentModel;
