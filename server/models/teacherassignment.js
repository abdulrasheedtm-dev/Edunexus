const mongoose = require("mongoose");
const teacherAssignmentSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      required: [true, "Institution Id is required"],
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Teacher Id is required"],
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
      required: [true, "Class Id is required"],
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: [true, "Subject Id is required"],
    },
    academicYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicYear",
      required: [true, "Academic Year Id is required"],
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      required: [true, "Status is required"],
    },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  },
);
teacherAssignmentSchema.index(
  {
    institutionId: 1,
    teacherId: 1,
    classId: 1,
    subjectId: 1,
    academicYearId: 1,
  },
  { unique: true, partialFilterExpression: { status: "active" } },
);
const TeacherAssignmentModel = mongoose.model(
  "TeacherAssignment",
  teacherAssignmentSchema,
);
module.exports = TeacherAssignmentModel;
