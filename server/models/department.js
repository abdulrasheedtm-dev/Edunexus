const mongoose = require("mongoose");
require("../models/institution.model");
const departmentSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      required: [true, "InstitutionId is required"],
    },
    departmentCode: {
      type: String,
      required: [true, "DepartmentCode is required"],
    },
    name: {
      type: String,
      required: [true, "name is required"],
    },
    hodUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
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
departmentSchema.index(
  { institutionId: 1, departmentCode: 1 },
  {
    unique: true,
  },
);
departmentSchema.index(
  { institutionId: 1, name: 1 },
  {
    unique: true,
  },
);
departmentSchema.index(
  {
    hodUserId: 1,
  },
  {
    unique: true,
    partialFilterExpression: { hodUserId: { $type: "objectId" } },
  },
);
const departmentModel = mongoose.model("Department", departmentSchema);
module.exports = departmentModel;
