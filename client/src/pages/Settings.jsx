import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { ShieldCheck, Trash2, LogOut } from "lucide-react";

export default function Settings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const deleteAccount = async () => {
    const confirmation = window.prompt(
      "This permanently deletes your account and all your tasks. Type DELETE to confirm.",
    );
    if (confirmation !== "DELETE") return;
    setBusy(true);
    setError("");
    try {
      await api.delete("/auth/delete-account");
      logout();
      navigate("/register");
    } catch (e) {
      setError(e.response?.data?.message || "Unable to delete account.");
      setBusy(false);
    }
  };
  return (
    <div className="content-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">YOUR ACCOUNT</div>
          <h1>Settings</h1>
          <p className="muted">Manage your DailyTrack account.</p>
        </div>
      </div>
      <div className="white-panel settings-card">
        <div className="settings-profile">
          <div className="avatar avatar-large">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h3>{user?.name}</h3>
            <p>{user?.email}</p>
          </div>
        </div>
        <div className="settings-info">
          <ShieldCheck size={19} />
          <div>
            <strong>Your account is private</strong>
            <p>
              Your tasks and categories are only accessible to your account.
            </p>
          </div>
        </div>
        <div className="danger-zone">
          <div>
            <strong>Delete account</strong>
            <p>
              Permanently delete your account, categories, tasks and history.
              This cannot be undone.
            </p>
          </div>
          <button
            className="btn btn-outline-danger"
            onClick={deleteAccount}
            disabled={busy}
          >
            <Trash2 size={16} /> {busy ? "Deleting..." : "Delete account"}
          </button>
        </div>
        {error && <div className="alert alert-danger mt-3">{error}</div>}
        <button
          className="logout-settings"
          onClick={() => {
            logout();
            navigate("/login");
          }}
        >
          <LogOut size={17} /> Log out
        </button>
      </div>
    </div>
  );
}
