import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
  anonymous: { type: Boolean, default: false },
  name: { type: String, trim: true, maxlength: 80, default: "" },
  email: { type: String, trim: true, lowercase: true, maxlength: 150, default: "" },
  rating: { type: Number, required: true, min: 1, max: 5 },
  category: { type: String, required: true, enum: ["UI/UX", "Functionality", "Performance", "Bug Report", "Feature Request", "General Feedback"] },
  uiUx: { type: String, trim: true, maxlength: 2000, default: "" },
  liked: { type: String, trim: true, maxlength: 2000, default: "" },
  problems: { type: String, trim: true, maxlength: 2000, default: "" },
  suggestions: { type: String, trim: true, maxlength: 2000, default: "" },
  comments: { type: String, trim: true, maxlength: 2000, default: "" },
  status: { type: String, enum: ["new", "reviewed", "resolved"], default: "new", index: true },
}, { timestamps: true });

feedbackSchema.index({ category: 1, createdAt: -1 });
export default mongoose.model("Feedback", feedbackSchema);
