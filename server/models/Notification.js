import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DailyTask",
      required: true
    },
    type: {
      type: String,
      enum: ["task", "meeting", "exercise"],
      required: true
    },
    scheduledTime: { type: Date, required: true },
    sentTime: { type: Date, default: null },
    status: {
      type: String,
      enum: ["pending", "sent", "failed"],
      default: "pending"
    },
    errorMessage: { type: String, default: "" }
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, status: 1, scheduledTime: 1 });

export default mongoose.model("Notification", notificationSchema);
