const mongoose = require("mongoose");
const assessmentSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      required: [true, "Institution Id is required"],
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
    title: {
      type: String,
      required: [true, "Title is required"],
    },
    assessmentType: {
      type: String,
      enum: ["unit_test", "mid_term", "final_exam", "assignment", "other"],
      required: [true, "Assessment type is required"],
    },
    assessmentDate: {
      type: Date,
      required: [true, "Assessment Date is required"],
    },
    maximumMark: {
      type: Number,
      required: [true, "Maximum mark is required"],
      validate: {
        validator: function (v) {
          return v > 0;
        },
        message: "Maximum mark must be greater than 0",
      },
    },
    status: {
      type: String,
      required: [true, "Status is required"],
      enum: ["scheduled", "completed", "cancelled"],
    },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  },
);
assessmentSchema.index(
  {
    institutionId: 1,
    classId: 1,
    subjectId: 1,
    academicYearId: 1,
    title: 1,
    assessmentDate: 1,
  },
  { unique: true },
);
assessmentSchema.index({ institutionId: 1 });
const assessmentModel = mongoose.model("Assessment", assessmentSchema);
module.exports = assessmentModel;
