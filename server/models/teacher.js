const mongoose = require("mongoose");
const teacherSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      required: [true, "Institution Id is required"],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User Id is required"],
    },
    name: {
      type: String,
      required: [true, "Name is required"],
    },
    dateOfBirth: {
      type: Date,
      required: [true, "Date Of Birth is required"],
    },
    contactInformation: {
      type: String,
      required: [true, "Contact Information is required"],
    },
    qualification: {
      type: [String],
      required: [true, "Qualification is required"],
    },
    specialization: {
      type: String,
    },
    joiningDate: {
      type: Date,
      required: [true, "Joining Date is required"],
    },
    status: {
      type: String,
      required: [true, "Status is required"],
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  },
);
teacherSchema.index(
  { institutionId: 1, userId: 1 },
  { unique: true, partialFilterExpression: { status: "active" } },
);
teacherSchema.index({ institutionId: 1 });
const teacherModel = mongoose.model("Teacher", teacherSchema);
module.exports = teacherModel;
