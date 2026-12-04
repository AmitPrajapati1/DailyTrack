import mongoose from "mongoose";

const dailyTaskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    template: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TaskTemplate",
      default: null,
    },
    title: { type: String, required: true, trim: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    date: { type: String, required: true, index: true },
    scheduledTime: { type: String, default: null }, // HH:MM format
    endTime: { type: String, default: null }, // HH:MM format for meetings
    taskType: { 
      type: String, 
      enum: ["general", "exercise", "meeting"],
      default: "general"
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium"
    },
    status: {
      type: String,
      enum: ["pending", "completed", "skipped"],
      default: "pending"
    },
    description: { type: String, default: "", trim: true, maxlength: 1000 },
    location: { type: String, default: "", trim: true, maxlength: 500 }, // for meetings
    participants: [{ type: String, trim: true }], // for meetings
    exerciseMetrics: {
      duration: { type: Number, default: null }, // in minutes
      repetitions: { type: Number, default: null },
      completedDuration: { type: Number, default: 0 },
      completedRepetitions: { type: Number, default: 0 },
    },
    notes: { type: String, default: "", trim: true, maxlength: 500 },
    skipReason: { type: String, default: "", trim: true, maxlength: 500 },
    recurring: { type: Boolean, default: false },
    recurrenceRuleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RecurrenceRule",
      default: null
    },
    isMeeting: { type: Boolean, default: false },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

dailyTaskSchema.index(
  { user: 1, date: 1, template: 1 },
  {
    unique: true,
    partialFilterExpression: { template: { $type: "objectId" } },
  },
);
dailyTaskSchema.index({ user: 1, date: 1, scheduledTime: 1 });
dailyTaskSchema.index({ user: 1, status: 1 });
export default mongoose.model("DailyTask", dailyTaskSchema);
