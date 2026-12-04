import mongoose from "mongoose";

const recurrenceRuleSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["daily", "alternate", "weekly", "weekdays", "weekends", "custom", "monthly"],
      required: true
    },
    selectedDays: [{ 
      type: Number, 
      min: 0, 
      max: 6 // 0 = Sunday, 6 = Saturday
    }], // For custom/weekdays selection
    interval: { type: Number, default: 1 }, // For "every N days/weeks"
    startDate: { type: String, required: true },
    endDate: { type: String, default: null }, // Optional end date
    customDates: [{ type: String }], // For specific dates
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

recurrenceRuleSchema.index({ user: 1, active: 1 });

export default mongoose.model("RecurrenceRule", recurrenceRuleSchema);
