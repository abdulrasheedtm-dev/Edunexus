const mongoose = require("mongoose");
const markSchema = new mongoose.Schema(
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
    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assessment",
      required: [true, "Assessment Id is required"],
    },
    marksObtained: {
      type: Number,
      required: [true, "Marks obtained is required"],
      validate: {
        validator: function (v) {
          return v >= 0;
        },
        message: "Marks obtained must be greater or equal to zero",
      },
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User Id is required"],
    },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  },
);
markSchema.index(
  {
    institutionId: 1,
    assessmentId: 1,
    studentId: 1,
  },
  { unique: true },
);
const markModel = mongoose.model("Mark", markSchema);
module.exports = markModel;
