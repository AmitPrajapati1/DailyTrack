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
    startDate: { type: String, required: true },
  },
  { timestamps: true },
);

export default mongoose.model("TaskTemplate", taskTemplateSchema);
