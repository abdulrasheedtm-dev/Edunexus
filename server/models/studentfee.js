const mongoose = require("mongoose");
const studentFeeSchema = new mongoose.Schema(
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
    feeStructureId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FeeStructure",
      required: [true, "Fee structure Id is required"],
    },
    amountDue: {
      type: Number,
      required: [true, "Amount due is required"],
      validate: {
        validator: function (v) {
          return v > 0 && Number.isFinite(v);
        },
        message:
          "Amount due must be greater than 0 and should be a finite number.",
      },
    },
    amountPaid: {
      type: Number,
      required: [true, "Amount paid is required"],
      default: 0,
      validate: {
        validator: function (v) {
          return v >= 0;
        },
        message: "Amount paid must be greater than or equal to 0 ",
      },
    },
    dueDate: {
      type: Date,
      required: [true, "Due date is required"],
    },
    status: {
      type: String,
      required: [true, "Status is required"],
      enum: ["pending", "paid", "overdue"],
      default: "pending",
    },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  },
);
studentFeeSchema.index(
  {
    institutionId: 1,
    studentId: 1,
    feeStructureId: 1,
  },
  { unique: true },
);
const studentFeeModel = mongoose.model("StudentFee", studentFeeSchema);
module.exports = studentFeeModel;
