const mongoose = require("mongoose");
require("../models/institution.model");
require("../models/student");
require("../models/academicyear");
require("../models/class");
const studentEnrollmentSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      required: [true, "InstitutionId is required"],
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: [true, "studentId is required"],
    },
    academicYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicYear",
      required: [true, "academicYearId is required"],
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
      required: [true, "classId is required"],
    },
    status: {
      type: String,
      required: [true, "Status is required"],
      enum: ["active", "completed", "transferred", "withdrawn"],
    },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  },
);
studentEnrollmentSchema.index(
  {
    institutionId: 1,
    studentId: 1,
    academicYearId: 1,
    status: 1,
  },
  { unique: true, partialFilterExpression: { status: "active" } },
);
const studentEnrollmentModel = mongoose.model(
  "StudentEnrollment",
  studentEnrollmentSchema,
);
module.exports = studentEnrollmentModel;
