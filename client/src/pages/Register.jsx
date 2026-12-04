import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";
import { UserRound, Mail, Lock, ArrowRight } from "lucide-react";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await register(form);
      localStorage.setItem("dailytrack_show_onboarding", "1");
      navigate("/", { replace: true });
    } catch (err) {
      console.error("Registration error:", err);
      const errorMessage = err.response?.data?.message || err.message || "Unable to create account.";
      setError(errorMessage);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="A little consistency goes a long way."
    >
      <form onSubmit={submit} className="auth-form">
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <label>Your name</label>
        <div className="input-icon">
          <UserRound size={18} />
          <input
            required
            maxLength="80"
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <label>Email address</label>
        <div className="input-icon">
          <Mail size={18} />
          <input
            type="email"
            required
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <label>Password</label>
        <div className="input-icon">
          <Lock size={18} />
          <input
            type="password"
            required
            minLength="8"
            placeholder="At least 8 characters"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>
        <button className="btn btn-primary-custom w-100 mt-2" disabled={busy}>
          {busy ? (
            "Creating account..."
          ) : (
            <>
              Create account <ArrowRight size={17} />
            </>
          )}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthLayout>
  );
}
