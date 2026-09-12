const mongoose = require("mongoose");
const auditEventSchema = new mongoose.Schema(
  {
    actor: {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User ID is required"],
      },
      role: {
        type: String,
        enum: ["owner", "principal", "admin", "hod", "teacher", "accountant"],
        required: [true, "Role is required"],
      },
    },
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      required: [true, "Institution ID is required"],
    },
    action: {
      type: String,
      required: [true, "Action is required"],
    },
    resource: {
      resourceType: {
        type: String,
        required: [true, "Resource Type is required"],
      },
      resourceId: {
        type: mongoose.Schema.Types.ObjectId,
        required: [true, "Resource ID is required"],
      },
    },
    changes: {
      before: {
        type: mongoose.Schema.Types.Mixed,
      },
      after: {
        type: mongoose.Schema.Types.Mixed,
      },
    },
    reason: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: {
      createdAt: "createdAt",
    },
  },
);
auditEventSchema.index({
  institutionId: 1,
  createdAt: -1,
});
auditEventSchema.index({
  institutionId: 1,
  "actor.userId": 1,
  createdAt: -1,
});
auditEventSchema.index({
  institutionId: 1,
  "resource.resourceType": 1,
  "resource.resourceId": 1,
  createdAt: -1,
});
auditEventSchema.index({
  institutionId: 1,
  action: 1,
  createdAt: -1,
});

const auditEventModel = mongoose.model("AuditEvent", auditEventSchema);
module.exports = auditEventModel;
