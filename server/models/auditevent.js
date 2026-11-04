const mongoose = require("mongoose");
const auditEventSchema = new mongoose.Schema(
  {
    actor: {
      type: String,
      enum: ["user", "system"],
      required: [true, "Actor is required"],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: function () {
        return this.actor === "user";
      },
    },
    usersIntitutionalId: {
      type: String,
      required: [true, "user institutional id is required"],
    },
    publicEventId: {
      type: String,
      required: [true, "public event id is required"],
    },
    role: {
      type: String,
      enum: ["owner", "principal", "admin", "accountant", "hod", "teacher"],
      required: function () {
        return this.actor === "user";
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
      },
      resourceId: {
        type: mongoose.Schema.Types.ObjectId,
      },
      publicResourceId: {
        type: String,
        required: [true, "public resource id is required"],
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
  userId: 1,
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
