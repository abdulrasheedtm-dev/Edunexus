const mongoose = require("mongoose");
const feeStructureSchema = new mongoose.Schema(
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
    academicYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicYear",
      required: [true, "Academic Year Id is required"],
    },
    feeType: {
      type: String,
      enum: ["tuition", "admission", "exam", "other"],
      required: [true, "Fee type is required"],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      validate: {
        validator: function (v) {
          return v > 0 && Number.isFinite(v);
        },
        message: "Amount should be greater than 0",
      },
    },
    dueDate: {
      type: Date,
      required: [true, "Due date is required"],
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
feeStructureSchema.index(
  { institutionId: 1, academicYearId: 1, classId: 1, feeType: 1, dueDate: 1 },
  { unique: true },
);
const feeStructureModel = mongoose.model("FeeStructure", feeStructureSchema);
module.exports = feeStructureModel;
