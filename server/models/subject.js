const mongoose = require("mongoose");
require("../models/institution.model");
const subjectSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      required: [true, "InstitutionId is required"],
    },
    subjectCode: {
      type: String,
      required: [true, "subjectCode is required"],
    },
    name: {
      type: String,
      required: [true, "name is required"],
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
subjectSchema.index(
  {
    institutionId: 1,
    subjectCode: 1,
  },
  { unique: true },
);
const subjectModel = mongoose.model("Subject", subjectSchema);
module.exports = subjectModel;
