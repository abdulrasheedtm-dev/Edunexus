const mongoose = require("mongoose");
const paymentSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      required: [true, "Institution Id is required"],
    },
    studentFeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentFee",
      required: [true, "student fee Id is required"],
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: [true, "studentId is required"],
    },
    paymentId: {
      type: String,
      required: [true, "PaymentId is required"],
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
    paymentMethod: {
      type: String,
      required: [true, "Payment method is required"],
      enum: ["cash", "bank_transfer", "card", "upi"],
    },
    transactionReference: {
      type: String,
      trim: true,
    },
    paidAt: {
      type: Date,
      required: [true, "Paid at is required"],
    },
    status: {
      type: String,
      required: [true, "Status is required"],
      enum: ["completed", "reversed"],
      default: "completed",
    },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  },
);
paymentSchema.index({ institutionId: 1, paymentId: 1 }, { unique: true });
const paymentModel = mongoose.model("Payment", paymentSchema);
module.exports = paymentModel;
