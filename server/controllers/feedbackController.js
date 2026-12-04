import Feedback from "../models/Feedback.js";
import { isValidDateString } from "../utils/date.js";

const categories = ["UI/UX", "Functionality", "Performance", "Bug Report", "Feature Request", "General Feedback"];
const fields = ["uiUx", "liked", "problems", "suggestions", "comments"];
const text = (value, limit = 2000) => typeof value === "string" ? value.trim().slice(0, limit) : "";

export async function submitFeedback(req, res) {
  try {
    // Honeypot field catches basic bots without adding friction for beta testers.
    if (req.body.website) return res.status(201).json({ message: "Thanks for helping improve DailyTrack." });
    const { rating, category, anonymous = false } = req.body;
    const parsedRating = Number(rating);
    if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) return res.status(400).json({ message: "Choose a rating from 1 to 5 stars." });
    if (!categories.includes(category)) return res.status(400).json({ message: "Choose a valid feedback category." });
    if (typeof anonymous !== "boolean") return res.status(400).json({ message: "Anonymous preference must be true or false." });
    const content = Object.fromEntries(fields.map((field) => [field, text(req.body[field])]));
    if (!Object.values(content).some(Boolean)) return res.status(400).json({ message: "Please add at least one feedback comment." });
    const name = text(req.body.name, 80);
    const email = text(req.body.email, 150);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: "Enter a valid email address or leave it blank." });
    const feedback = await Feedback.create({
      rating: parsedRating,
      category,
      ...content,
      name,
      email,
      anonymous: anonymous || !req.user,
      user: !anonymous && req.user ? req.user._id : null,
    });
    res.status(201).json({ message: "Thanks for helping improve DailyTrack.", feedbackId: feedback._id });
  } catch (error) {
    res.status(500).json({ message: "Unable to save feedback right now." });
  }
}

export async function listFeedback(req, res) {
  const filter = {};
  if (req.query.category && categories.includes(req.query.category)) filter.category = req.query.category;
  if (req.query.status && ["new", "reviewed", "resolved"].includes(req.query.status)) filter.status = req.query.status;
  if (req.query.from || req.query.to) {
    if ((req.query.from && !isValidDateString(req.query.from)) || (req.query.to && !isValidDateString(req.query.to))) return res.status(400).json({ message: "Dates must use YYYY-MM-DD format." });
    filter.createdAt = {};
    if (req.query.from) filter.createdAt.$gte = new Date(`${req.query.from}T00:00:00.000Z`);
    if (req.query.to) filter.createdAt.$lte = new Date(`${req.query.to}T23:59:59.999Z`);
  }
  const feedback = await Feedback.find(filter).populate("user", "name email").sort({ createdAt: -1 }).limit(500).lean();
  const summary = await Feedback.aggregate([
    { $match: filter },
    { $group: { _id: "$category", count: { $sum: 1 }, averageRating: { $avg: "$rating" } } },
    { $sort: { count: -1 } },
  ]);
  res.json({ feedback, summary });
}

export async function updateFeedbackStatus(req, res) {
  const { status } = req.body;
  if (!["reviewed", "resolved"].includes(status)) return res.status(400).json({ message: "Choose reviewed or resolved." });
  const feedback = await Feedback.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true }).populate("user", "name email");
  if (!feedback) return res.status(404).json({ message: "Feedback not found." });
  res.json({ feedback });
}

export async function deleteFeedback(req, res) {
  const feedback = await Feedback.findByIdAndDelete(req.params.id);
  if (!feedback) return res.status(404).json({ message: "Feedback not found." });
  res.json({ message: "Feedback deleted." });
}
