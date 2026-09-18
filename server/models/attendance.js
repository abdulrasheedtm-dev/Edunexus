const mongoose = require("mongoose");
const attendanceSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      required: [true, "Institution Id is required"],
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: [true, "Student Id is required"],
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
    attendanceDate: {
      type: Date,
      required: [true, "Attendance Date is required"],
    },
    status: {
      type: String,
      required: [true, "Status is required"],
      enum: ["present", "absent", "late", "excused"],
    },
    markedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Marked by is required"],
    },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  },
);
attendanceSchema.index(
  {
    institutionId: 1,
    studentId: 1,
    classId: 1,
    subjectId: 1,
    academicYearId: 1,
    attendanceDate: 1,
  },
  { unique: true },
);
const attendanceModel = mongoose.model("Attendance", attendanceSchema);
module.exports = attendanceModel;
