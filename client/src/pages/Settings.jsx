import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { ShieldCheck, Trash2, LogOut, User, Lock, KeyRound } from "lucide-react";

export default function Settings() {
  const { user, logout, setUser } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  // Profile update
  const [editingName, setEditingName] = useState(false);
  const [name, setName] = useState(user?.name || "");
  
  // Password change
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [preferences, setPreferences] = useState({ timezone: user?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone, dateFormat: user?.dateFormat || "YYYY-MM-DD", timeFormat: user?.timeFormat || "12h", theme: user?.theme || "light", defaultPriority: user?.defaultPriority || "medium", notificationPreferences: { enabled: false, browserNotifications: false, reminderMinutes: 30, ...(user?.notificationPreferences || {}) } });

  const savePreferences = async (e) => {
    e.preventDefault(); setBusy(true); setError(""); setSuccess("");
    try { const { data } = await api.patch("/auth/settings", preferences); setUser(data.user); setPreferences((old) => ({ ...old, ...data.user, notificationPreferences: { ...old.notificationPreferences, ...data.user.notificationPreferences } })); setSuccess("Settings saved."); }
    catch (e) { setError(e.response?.data?.message || "Unable to save settings."); }
    finally { setBusy(false); }
  };

  const requestBrowserPermission = async () => {
    if (!("Notification" in window)) { setError("This browser does not support notifications."); return; }
    const permission = await Notification.requestPermission();
    setPreferences((old) => ({ ...old, notificationPreferences: { ...old.notificationPreferences, browserNotifications: permission === "granted" } }));
    setSuccess(permission === "granted" ? "Browser notification permission granted. DailyTrack has not enabled reminder delivery yet." : "Browser notification permission was not granted.");
  };

  const updateName = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const { data } = await api.put("/auth/profile", { name });
      setUser(data.user);
      setSuccess("Profile updated successfully.");
      setEditingName(false);
    } catch (e) {
      setError(e.response?.data?.message || "Unable to update profile.");
    } finally {
      setBusy(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      await api.put("/auth/change-password", { currentPassword, newPassword });
      setSuccess("Password changed successfully.");
      setShowPasswordForm(false);
      setCurrentPassword("");
      setNewPassword("");
    } catch (e) {
      setError(e.response?.data?.message || "Unable to change password.");
    } finally {
      setBusy(false);
    }
  };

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
      
      {error && <div className="alert alert-danger mb-3">{error}</div>}
      {success && <div className="alert alert-success mb-3">{success}</div>}

      <div className="white-panel settings-card mb-3">
        <div className="settings-profile">
          <div className="avatar avatar-large">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h3>{user?.name}</h3>
            <p>{user?.email}</p>
          </div>
        </div>
      </div>

      <div className="white-panel mb-3">
        <div className="panel-heading">
          <div>
            <h3><User size={18} className="me-2" />Profile</h3>
            <p className="muted">Update your profile information</p>
          </div>
        </div>
        {editingName ? (
          <form onSubmit={updateName} className="p-3">
            <div className="mb-3">
              <label>Your name</label>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength="80"
                required
              />
            </div>
            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary-custom" disabled={busy}>
                {busy ? "Saving..." : "Save"}
              </button>
              <button 
                type="button" 
                className="btn btn-outline-secondary"
                onClick={() => {
                  setEditingName(false);
                  setName(user?.name || "");
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="p-3 d-flex justify-content-between align-items-center">
            <div>
              <strong>Name</strong>
              <p className="muted mb-0">{user?.name}</p>
            </div>
            <button className="btn btn-sm btn-outline-primary" onClick={() => setEditingName(true)}>
              Edit
            </button>
          </div>
        )}
      </div>

      <div className="white-panel mb-3">
        <div className="panel-heading">
          <div>
            <h3><Lock size={18} className="me-2" />Password</h3>
            <p className="muted">Change your password</p>
          </div>
        </div>
        {showPasswordForm ? (
          <form onSubmit={changePassword} className="p-3">
            <div className="mb-3">
              <label>Current password</label>
              <input
                type="password"
                className="form-control"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>
            <div className="mb-3">
              <label>New password (min 8 characters)</label>
              <input
                type="password"
                className="form-control"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength="8"
                required
              />
            </div>
            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary-custom" disabled={busy}>
                {busy ? "Changing..." : "Change password"}
              </button>
              <button 
                type="button" 
                className="btn btn-outline-secondary"
                onClick={() => {
                  setShowPasswordForm(false);
                  setCurrentPassword("");
                  setNewPassword("");
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="p-3">
            <button 
              className="btn btn-outline-primary w-100"
              onClick={() => setShowPasswordForm(true)}
            >
              Change password
            </button>
          </div>
        )}
      </div>

      <div className="white-panel mb-3">
        <div className="panel-heading">
          <div>
            <h3><KeyRound size={18} className="me-2" />Forgot Password</h3>
            <p className="muted">Reset your password via email</p>
          </div>
        </div>
        <div className="p-3">
          <p className="muted small">
            If you forgot your password, you can reset it by going to the login page and clicking "Forgot password".
          </p>
        </div>
      </div>

      <div className="white-panel mb-3">
        <div className="settings-info">
          <ShieldCheck size={19} />
          <div>
            <strong>Your account is private</strong>
            <p>
              Your tasks and categories are only accessible to your account.
            </p>
          </div>
        </div>
      </div>

      <form className="white-panel mb-3 p-3" onSubmit={savePreferences}>
        <div className="panel-heading"><div><h3>Planning preferences</h3><p className="muted">Display and reminder preferences for your account.</p></div></div>
        <div className="exercise-form-grid">
          <label>Timezone<input className="form-control" value={preferences.timezone} onChange={(e)=>setPreferences({...preferences, timezone:e.target.value})} placeholder="Asia/Kolkata"/></label>
          <label>Date format<select className="form-select" value={preferences.dateFormat} onChange={(e)=>setPreferences({...preferences, dateFormat:e.target.value})}><option>YYYY-MM-DD</option><option>DD/MM/YYYY</option><option>MM/DD/YYYY</option></select></label>
          <label>Time format<select className="form-select" value={preferences.timeFormat} onChange={(e)=>setPreferences({...preferences, timeFormat:e.target.value})}><option value="12h">12-hour</option><option value="24h">24-hour</option></select></label>
          <label>Default task priority<select className="form-select" value={preferences.defaultPriority} onChange={(e)=>setPreferences({...preferences, defaultPriority:e.target.value})}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
          <label>Theme<select className="form-select" value={preferences.theme} onChange={(e)=>setPreferences({...preferences, theme:e.target.value})}><option value="light">Light</option><option value="dark">Dark</option></select></label>
          <label>Reminder lead time (minutes)<input className="form-control" type="number" min="0" max="10080" value={preferences.notificationPreferences.reminderMinutes} onChange={(e)=>setPreferences({...preferences, notificationPreferences:{...preferences.notificationPreferences, reminderMinutes:Number(e.target.value)}})}/></label>
        </div>
        <div className="d-flex gap-2 mt-3"><button type="submit" className="btn btn-primary-custom" disabled={busy}>Save preferences</button><button type="button" className="btn btn-outline-secondary" onClick={requestBrowserPermission}>Request browser notification permission</button></div>
        <p className="muted small mt-2 mb-0">Browser permission alone does not deliver reminders. Background reminders require a configured backend scheduler and delivery service.</p>
      </form>

      <div className="white-panel danger-zone mb-3">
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

      <button
        className="btn btn-outline-secondary w-100"
        onClick={() => {
          logout();
          navigate("/login");
        }}
      >
        <LogOut size={17} /> Log out
      </button>
    </div>
  );
}
