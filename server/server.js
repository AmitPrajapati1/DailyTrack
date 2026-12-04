
import "dotenv/config";
import express from "express";
import cors from "cors";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import exerciseRoutes from "./routes/exerciseRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";

const app = express();

// CORS configuration - allow all origins for deployment flexibility
app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps, curl, Postman)
      if (!origin) return callback(null, true);
      // Allow localhost for development
      try {
        const hostname = new URL(origin).hostname;
        if (hostname === "localhost" || hostname === "127.0.0.1") return callback(null, true);
      } catch { return callback(new Error("Invalid request origin.")); }
      const allowed = (process.env.CLIENT_URL || "").split(",").map((url) => url.trim()).filter(Boolean);
      if (allowed.includes(origin)) return callback(null, true);
      return callback(new Error("Origin is not allowed by CORS."));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
  })
);

// Middleware
app.use(express.json({ limit: "10kb" }));

// Home route
app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "DailyTrack API is running."
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/exercises", exerciseRoutes);
app.use("/api/feedback", feedbackRoutes);

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err);

  res.status(500).json({
    message: "Unexpected server error."
  });
});

// Start server
const PORT = process.env.PORT || 5000;

await connectDB();

app.listen(PORT, () => {
  console.log(`DailyTrack API listening on port ${PORT}`);
});
