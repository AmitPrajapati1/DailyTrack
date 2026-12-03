import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Category from "../models/Category.js";
import TaskTemplate from "../models/TaskTemplate.js";
import DailyTask from "../models/DailyTask.js";

const issueToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
});

export async function register(req, res) {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password) {
      return res
        .status(400)
        .json({ message: "Name, email and password are required." });
    }
    if (password.length < 8)
      return res
        .status(400)
        .json({ message: "Password must be at least 8 characters." });
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) {
      return res
        .status(409)
        .json({ message: "An account with this email already exists." });
    }
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12),
    });
    await Category.insertMany([
      { user: user._id, name: "Study", color: "#6366f1" },
      { user: user._id, name: "Exercise", color: "#16a34a" },
      { user: user._id, name: "Work", color: "#f59e0b" },
      { user: user._id, name: "Personal", color: "#ec4899" },
      { user: user._id, name: "Other", color: "#64748b" },
    ]);
    res
      .status(201)
      .json({
        message: "Account created successfully.",
        token: issueToken(user._id),
        user: publicUser(user),
      });
  } catch (error) {
    res.status(500).json({ message: error.message || "Unable to register." });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Incorrect email or password." });
    }
    res.json({
      message: "Login successful.",
      token: issueToken(user._id),
      user: publicUser(user),
    });
  } catch (error) {
    res.status(500).json({ message: error.message || "Unable to log in." });
  }
}

export function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

export async function deleteAccount(req, res) {
  try {
    const userId = req.user._id;
    await Promise.all([
      Category.deleteMany({ user: userId }),
      TaskTemplate.deleteMany({ user: userId }),
      DailyTask.deleteMany({ user: userId }),
      User.findByIdAndDelete(userId),
    ]);
    res.json({
      message: "Your account and associated data have been deleted.",
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: error.message || "Unable to delete account." });
  }
}
