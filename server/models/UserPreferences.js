import mongoose from "mongoose";

const userPreferencesSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true
    },
    defaultPriority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium"
    },
    defaultCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null
    },
    calendarView: {
      type: String,
      enum: ["month", "week", "day"],
      default: "month"
    },
    exerciseUnits: {
      // Default units for each exercise type
      reps: { type: String, default: "reps" },
      duration: { type: String, default: "minutes" },
      distance: { type: String, default: "km" }
    },
    showCompletedTasks: { type: Boolean, default: true },
    showSkippedTasks: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("UserPreferences", userPreferencesSchema);
