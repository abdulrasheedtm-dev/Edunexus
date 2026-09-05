const mongoose = require("mongoose");
require("../models/institution.model");
require("../models/department");
require("../models/subject");
const departmentSubjectSchema = new mongoose.Schema(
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
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: [true, "subjectModel is required"],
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
departmentSubjectSchema.index(
  {
    institutionId: 1,
    departmentId: 1,
    subjectId: 1,
  },
  { unique: true },
);
const departmentSubjectModel = mongoose.model(
  "DepartmentSubject",
  departmentSubjectSchema,
);
module.exports = departmentSubjectModel;
