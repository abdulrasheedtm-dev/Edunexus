const mongoose = require("mongoose");
const noticeSchema = new mongoose.Schema(
  {
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      required: [true, "Institution Id is required"],
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxLength: 200,
    },
    content: {
      type: String,
      required: [true, "Content is required"],
      trim: true,
      maxLength: 10000,
    },
    audience: {
      type: String,
      required: [true, "Audience is required"],
      enum: ["all", "teachers", "students", "parents"],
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
noticeSchema.index({
  institutionId: 1,
  status: 1,
  audience: 1,
  createdAt: -1,
});
const noticeModel = mongoose.model("Notice", noticeSchema);
module.exports = noticeModel;
