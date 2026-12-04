import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
    timezone: { type: String, default: "UTC" },
    dateFormat: { type: String, enum: ["YYYY-MM-DD", "DD/MM/YYYY", "MM/DD/YYYY"], default: "YYYY-MM-DD" },
    timeFormat: { type: String, enum: ["12h", "24h"], default: "12h" },
    notificationPreferences: {
      enabled: { type: Boolean, default: false },
      browserNotifications: { type: Boolean, default: false },
      emailReminders: { type: Boolean, default: false },
      reminderMinutes: { type: Number, default: 30 } // minutes before task
    },
    theme: { type: String, enum: ["light", "dark"], default: "light" },
    defaultPriority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
  },
  { timestamps: true },
);

export default mongoose.model("User", userSchema);
