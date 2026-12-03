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
    taskType: { 
      type: String, 
      enum: ["general", "exercise"],
      default: "general"
    },
    exerciseMetrics: {
      duration: { type: Number, default: null }, // in minutes
      repetitions: { type: Number, default: null },
      completedDuration: { type: Number, default: 0 },
      completedRepetitions: { type: Number, default: 0 },
    },
    notes: { type: String, default: "", trim: true, maxlength: 500 },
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
export default mongoose.model("DailyTask", dailyTaskSchema);
