import mongoose from "mongoose";

const exerciseOccurrenceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    exercisePlanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ExercisePlan",
      required: true,
      index: true
    },
    date: { type: String, required: true, index: true },
    plannedTarget: { type: Number, required: true },
    actualCompleted: { type: Number, default: 0 },
    completedSets: [{ type: Number }], // Array of completed reps per set
    duration: { type: Number, default: null }, // Actual duration in minutes
    status: {
      type: String,
      enum: ["pending", "completed", "skipped"],
      default: "pending"
    },
    notes: { type: String, default: "", trim: true, maxlength: 500 }
  },
  { timestamps: true }
);

exerciseOccurrenceSchema.index({ user: 1, date: 1 });
exerciseOccurrenceSchema.index({ exercisePlanId: 1, date: 1 }, { unique: true });

export default mongoose.model("ExerciseOccurrence", exerciseOccurrenceSchema);
