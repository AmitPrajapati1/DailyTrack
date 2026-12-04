import mongoose from "mongoose";

const exercisePlanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, default: "", trim: true, maxlength: 500 },
    measurementType: {
      type: String,
      enum: ["reps", "seconds", "minutes", "hours", "km", "meters", "steps"],
      required: true
    },
    targetMethod: {
      type: String,
      enum: ["fixed", "progression", "custom"],
      required: true
    },
    fixedTarget: { type: Number, default: null }, // For fixed method
    progressionConfig: {
      initial: { type: Number, default: null },
      increment: { type: Number, default: null },
      interval: { type: Number, default: 1 }, // days
      maxTarget: { type: Number, default: null }
    },
    customTargets: {
      // Format: { "YYYY-MM-DD": 10, "Mon": 15, "Tue": 20 }
      type: Map,
      of: Number,
      default: {}
    },
    sets: { type: Number, default: 1 },
    restDuration: { type: Number, default: 0 }, // in seconds
    recurrenceRuleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RecurrenceRule",
      default: null
    },
    startDate: { type: String, required: true },
    endDate: { type: String, default: null },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

exercisePlanSchema.index({ user: 1, active: 1 });

export default mongoose.model("ExercisePlan", exercisePlanSchema);
