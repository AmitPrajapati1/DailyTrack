import { useState } from "react";
import { Plus, X } from "lucide-react";

export default function TaskForm({ categories, onAdd, onClose }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(categories[0]?._id || "");
  const [recurring, setRecurring] = useState(true);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !category) return;
    setBusy(true);
    try {
      await onAdd({ title: title.trim(), category, recurring });
      setTitle("");
      onClose?.();
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="task-form" onSubmit={submit}>
      <div className="task-form-row">
        <input
          autoFocus
          className="form-control"
          placeholder="What do you want to get done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength="160"
          required
        />
        <select
          className="form-select category-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
        >
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <button
          className="btn btn-primary-custom add-task-btn"
          disabled={busy || !title.trim() || !category}
        >
          <Plus size={17} /> Add task
        </button>
        {onClose && (
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        )}
      </div>
      <label className="recurring-toggle">
        <input
          type="checkbox"
          checked={recurring}
          onChange={(e) => setRecurring(e.target.checked)}
        />
        <span>Repeat every day</span>
        <small>On by default — this task will appear on future dates.</small>
      </label>
    </form>
  );
}
