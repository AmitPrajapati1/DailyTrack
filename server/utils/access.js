const adminEmails = () => (process.env.ADMIN_EMAILS || "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

export const isAdminEmail = (email) => adminEmails().includes(String(email || "").toLowerCase());

export function requireAdmin(req, res, next) {
  if (!req.user || !isAdminEmail(req.user.email)) {
    return res.status(403).json({ message: "Administrator access is required." });
  }
  next();
}
