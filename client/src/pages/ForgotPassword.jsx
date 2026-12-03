import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";
import api from "../services/api";
import AuthLayout from "../components/AuthLayout";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState("request"); // request, reset
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const requestReset = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      const res = await api.post("/auth/forgot-password", { email });
      setSuccess(`Reset token: ${res.data.resetToken}`);
      setToken(res.data.resetToken);
      setStep("reset");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to process request.");
    } finally {
      setBusy(false);
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      await api.post("/auth/reset-password", { token, newPassword });
      setSuccess("Password reset successfully!");
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to reset password.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="We'll help you get back into your account."
    >
      {step === "request" ? (
        <form onSubmit={requestReset} className="auth-form">
          {error && <div className="alert alert-danger py-2">{error}</div>}
          {success && <div className="alert alert-success py-2">{success}</div>}
          <label>Email address</label>
          <div className="input-icon">
            <Mail size={18} />
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button className="btn btn-primary-custom w-100 mt-2" disabled={busy}>
            {busy ? "Processing..." : "Send reset link"}
          </button>
        </form>
      ) : (
        <form onSubmit={resetPassword} className="auth-form">
          {error && <div className="alert alert-danger py-2">{error}</div>}
          {success && (
            <div className="alert alert-success py-2">
              <CheckCircle size={16} className="me-2" />
              {success}
            </div>
          )}
          <div className="mb-3">
            <label>Reset token</label>
            <input
              type="text"
              className="form-control"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
            />
            <small className="muted">
              In production, this would be sent via email. For demo, use the token above.
            </small>
          </div>
          <label>New password</label>
          <div className="input-icon">
            <input
              type="password"
              required
              minLength="8"
              placeholder="At least 8 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <button className="btn btn-primary-custom w-100 mt-2" disabled={busy}>
            {busy ? "Resetting..." : "Reset password"}
          </button>
        </form>
      )}
      <p className="auth-switch">
        <Link to="/login">
          <ArrowLeft size={14} /> Back to login
        </Link>
      </p>
    </AuthLayout>
  );
}
