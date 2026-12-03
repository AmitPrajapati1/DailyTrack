import { useEffect, useState } from "react";
import { Plus, Tags, Trash2, Pencil, Save, X } from "lucide-react";
import api from "../services/api";

const DEFAULT_CATEGORIES = ["Study", "Exercise", "Work", "Personal", "Other"];

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#64748b");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editColor, setEditColor] = useState("#64748b");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get("/categories");
      setCategories(data.categories);
    } catch (e) {
      setError(e.response?.data?.message || "Unable to load categories.");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const add = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      setBusy(true);
      await api.post("/categories", { name, color });
      setName("");
      setColor("#64748b");
      setMessage("Category created successfully.");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create category.");
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (category) => {
    setEditingId(category._id);
    setEditName(category.name);
    setEditColor(category.color || "#64748b");
    setError("");
    setMessage("");
  };

  const saveEdit = async (id) => {
    setError("");
    setMessage("");

    try {
      setBusy(true);

      await api.patch(`/categories/${id}`, {
        name: editName,
        color: editColor,
      });

      setEditingId(null);
      setMessage("Category updated successfully.");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update category.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this category?")) return;

    setError("");
    setMessage("");

    try {
      await api.delete(`/categories/${id}`);
      setMessage("Category deleted successfully.");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete category.");
    }
  };

  return (
    <div className="content-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">MAKE IT YOUR OWN</div>
          <h1>Categories</h1>
          <p className="muted">
            Organize your tasks in a way that makes sense to you.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="category-layout">
        <section className="white-panel">
          <div className="panel-heading compact">
            <div>
              <h3>Your categories</h3>
              <p>{categories.length} categories</p>
            </div>
          </div>

          {categories.map((c) => (
            <div className="category-row" key={c._id}>
              {editingId === c._id ? (
                <div className="w-100 py-2">
                  <label className="form-label">Category name</label>
                  <input
                    className="form-control mb-2"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    maxLength={40}
                  />

                  <label className="form-label">Category color</label>
                  <input
                    type="color"
                    className="form-control form-control-color d-block mb-3"
                    value={editColor}
                    onChange={(e) => setEditColor(e.target.value)}
                  />

                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-primary-custom"
                      disabled={busy}
                      onClick={() => saveEdit(c._id)}
                    >
                      <Save size={16} /> Save
                    </button>

                    <button
                      className="btn btn-light"
                      onClick={() => setEditingId(null)}
                    >
                      <X size={16} /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <span
                    className="category-dot large"
                    style={{ background: c.color }}
                  />

                  <strong>{c.name}</strong>

                  {DEFAULT_CATEGORIES.includes(c.name) && (
                    <span className="default-tag">Default</span>
                  )}

                  <div className="d-flex gap-2 ms-auto">
                    <button
                      className="task-edit"
                      onClick={() => startEdit(c)}
                      title="Edit category"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      className="task-delete"
                      onClick={() => remove(c._id)}
                      title="Delete category"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </section>

        <section className="white-panel category-add-panel">
          <div className="category-add-icon">
            <Tags size={21} />
          </div>

          <h3>Create a category</h3>
          <p className="muted">Add a category that fits your routine.</p>

          <form onSubmit={add}>
            <label className="form-label">Category name</label>

            <input
              className="form-control mb-3"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Health"
              maxLength={40}
              required
            />

            <label className="form-label">Color</label>

            <input
              type="color"
              className="form-control form-control-color d-block mb-3"
              value={color}
              onChange={(e) => setColor(e.target.value)}
            />

            <button className="btn btn-primary-custom w-100" disabled={busy}>
              <Plus size={17} />
              {busy ? "Please wait..." : "Create category"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
