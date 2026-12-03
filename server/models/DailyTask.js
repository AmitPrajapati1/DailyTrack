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
