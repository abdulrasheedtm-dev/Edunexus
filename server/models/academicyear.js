const mongoose = require("mongoose");
require("../models/institution.model");
const academicyearSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      required: [true, "InstitutionId is required"],
    },
    label: {
      type: String,
      required: [true, "label is required"],
    },
    startDate: {
      type: Date,
      required: [true, "startDate is required"],
    },
    endDate: {
      type: Date,
      required: [true, "endDate is required"],
      validate: {
        validator: function (value) {
          return this.startDate && value > this.startDate;
        },
        message: "EndDate must be greater than startDate",
      },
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
academicyearSchema.index(
  {
    institutionId: 1,
    status: 1,
  },
  { unique: true, partialFilterExpression: { status: "active" } },
);
academicyearSchema.index(
  {
    institutionId: 1,
    label: 1,
  },
  { unique: true },
);
const academicYearModel = mongoose.model("AcademicYear", academicyearSchema);
module.exports = academicYearModel;
