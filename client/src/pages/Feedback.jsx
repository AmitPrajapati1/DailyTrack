import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Star } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const categories = ["UI/UX", "Functionality", "Performance", "Bug Report", "Feature Request", "General Feedback"];
const fields = [
  ["uiUx", "UI/UX feedback", "What felt clear or confusing?"],
  ["liked", "What you liked", "Which parts were useful?"],
  ["problems", "Problems or bugs", "What went wrong? Include steps if helpful."],
  ["suggestions", "Feature suggestions", "What would make DailyTrack more useful?"],
  ["comments", "Anything else", "Add any other comments (optional)."],
];

export default function Feedback() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", rating: 0, category: "General Feedback", anonymous: false, uiUx: "", liked: "", problems: "", suggestions: "", comments: "", website: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const update = (key, value) => setForm((old) => ({ ...old, [key]: value }));
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    try { await api.post("/feedback", form); setSuccess(true); }
    catch (err) { setError(err.response?.data?.message || "Unable to send feedback. Please try again."); }
    finally { setBusy(false); }
  };
  return <main className="feedback-page"><div className="feedback-wrap"><Link to={user ? "/" : "/"} className="feedback-back"><ArrowLeft size={16}/> Back to DailyTrack</Link><div className="feedback-heading"><span className="beta-badge">BETA TESTER FEEDBACK</span><h1>Help us make DailyTrack better</h1><p>Your honest feedback helps us improve planning, routines, and the overall experience.</p></div>
    {success ? <section className="feedback-success"><CheckCircle2 size={34}/><h2>Thank you for sharing your feedback!</h2><p>Your suggestions help us make DailyTrack better.</p><Link className="btn btn-primary-custom" to={user ? "/" : "/register"}>{user ? "Back to your day" : "Create an account"}</Link></section> : <form className="feedback-form white-panel" onSubmit={submit}>
      {error && <div className="alert alert-danger">{error}</div>}
      {!user && <div className="feedback-contact-fields"><label className="feedback-label">Name (optional)<input className="form-control" maxLength="80" value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Your name"/></label><label className="feedback-label">Email (optional)<input className="form-control" type="email" maxLength="150" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com"/></label></div>}
      <fieldset className="rating-field"><legend>Overall experience <span aria-hidden="true">*</span></legend><div className="star-picker" role="radiogroup" aria-label="Overall experience rating">{[1,2,3,4,5].map((rating) => <button type="button" key={rating} role="radio" aria-checked={form.rating === rating} aria-label={`${rating} star${rating === 1 ? "" : "s"}`} className={rating <= form.rating ? "selected" : ""} onClick={() => update("rating", rating)}><Star size={26} fill={rating <= form.rating ? "currentColor" : "none"}/></button>)}</div>{!form.rating && <small>Choose a rating from 1 to 5.</small>}</fieldset>
      <label className="feedback-label">Feedback category <span>*</span><select className="form-select" value={form.category} onChange={(e) => update("category", e.target.value)} required>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
      {fields.map(([key, label, placeholder]) => <label className="feedback-label" key={key}>{label}{key !== "comments" && <span> *</span>}<textarea className="form-control" rows="3" maxLength="2000" placeholder={placeholder} value={form[key]} onChange={(e) => update(key, e.target.value)} required={key !== "comments" && !fields.filter(([other]) => other !== "comments").some(([other]) => other !== key && form[other].trim())}/></label>)}
      {!user && <p className="feedback-privacy">You’re submitting anonymously. No account is required.</p>}
      {user && <label className="feedback-anonymous"><input type="checkbox" checked={form.anonymous} onChange={(e) => update("anonymous", e.target.checked)}/> Submit anonymously (don’t attach my account to this response)</label>}
      <label className="feedback-honeypot" aria-hidden="true">Leave this field empty<input tabIndex="-1" autoComplete="off" value={form.website} onChange={(e) => update("website", e.target.value)}/></label>
      <button className="btn btn-primary-custom" disabled={busy || !form.rating}>{busy ? "Sending feedback…" : "Send feedback"}</button><small className="feedback-privacy">Required fields are marked with *. Please don’t include passwords or sensitive personal information.</small>
    </form>}</div></main>;
}
