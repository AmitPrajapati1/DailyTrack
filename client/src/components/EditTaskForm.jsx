import { useState } from "react";
import { Save, X } from "lucide-react";

export default function EditTaskForm({ task, categories, onSave, onClose }) {
  const [title, setTitle] = useState(task.title);
  const [category, setCategory] = useState(
    task.category?._id || task.category || "",
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !category) {
      setError("Please enter a title and select a category.");
      return;
    }

    setBusy(true);

    try {
      await onSave({
        title: title.trim(),
        category,
      });
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update task.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="white-panel edit-form-panel">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Edit task</h3>
        <button type="button" className="btn btn-light" onClick={onClose}>
          <X size={18} />
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={submit}>
        <label className="form-label">Task title</label>
        <input
          className="form-control mb-3"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
          required
        />

        <label className="form-label">Category</label>
        <select
          className="form-select mb-3"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
        >
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>

        <div className="d-flex gap-2">
          <button
            type="submit"
            className="btn btn-primary-custom"
            disabled={busy}
          >
            <Save size={16} />
            {busy ? "Saving..." : "Save changes"}
          </button>

          <button type="button" className="btn btn-light" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
