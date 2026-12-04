import mongoose from "mongoose";

const taskTemplateSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    recurring: { type: Boolean, default: true },
    active: { type: Boolean, default: true },
    paused: { type: Boolean, default: false },
    startDate: { type: String, required: true },
    endDate: { type: String, default: null }, // Optional end date
    recurrenceRuleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RecurrenceRule",
      default: null
    },
    description: { type: String, default: "", trim: true, maxlength: 1000 },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium"
    },
    taskType: {
      type: String,
      enum: ["general", "exercise", "meeting"],
      default: "general"
    },
    scheduledTime: { type: String, default: null },
    endTime: { type: String, default: null },
    location: { type: String, default: "", trim: true, maxlength: 500 },
    participants: [{ type: String, trim: true }],
    notes: { type: String, default: "", trim: true, maxlength: 500 },
  },
  { timestamps: true },
);

export default mongoose.model("TaskTemplate", taskTemplateSchema);
