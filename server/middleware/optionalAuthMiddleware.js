import jwt from "jsonwebtoken";
import User from "../models/User.js";

export default async function optionalAuth(req, res, next) {
  const header = req.headers.authorization || "";
  if (!header) return next();
  try {
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    if (!req.user) return res.status(401).json({ message: "Account not found." });
    next();
  } catch {
    return res.status(401).json({ message: "Your session is invalid or expired. Please log in again." });
  }
}
