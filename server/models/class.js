const mongoose = require("mongoose");
require("../models/institution.model");
require("../models/department");
require("../models/academicyear");
const classSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      required: [true, "InstitutionId is required"],
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: [true, "departmentModel is required"],
    },
    academicYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicYear",
      required: [true, "academicYearId is required"],
    },
    classCode: {
      type: String,
      required: [true, "classCode is required"],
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
classSchema.index(
  {
    institutionId: 1,
    academicYearId: 1,
    departmentId: 1,
    classCode: 1,
  },
  { unique: true },
);
classSchema.index(
  {
    institutionId: 1,
    academicYearId: 1,
    departmentId: 1,
    name: 1,
  },
  { unique: true },
);
const classModel = mongoose.model("Class", classSchema);
module.exports = classModel;
