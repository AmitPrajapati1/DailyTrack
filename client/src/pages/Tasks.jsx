import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import api from "../services/api";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";
import EditTaskForm from "../components/EditTaskForm";

const todayString = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export default function Tasks() {
  const [date, setDate] = useState(todayString());
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [editingTask, setEditingTask] = useState(null);

  const load = async () => {
    try {
      const [t, c] = await Promise.all([
        api.get(`/tasks/day?date=${date}`),
        api.get("/categories"),
      ]);
      setTasks(t.data.tasks);
      setCategories(c.data.categories);
    } catch (e) {
      setError(e.response?.data?.message || "Unable to load tasks.");
    }
  };
  useEffect(() => {
    load();
  }, [date]);
  const add = async (payload) => {
    await api.post("/tasks", {
      ...payload,
      date: payload.date || date,
    });
    await load();
  };
  const toggle = async (task) => {
    const { data } = await api.patch(`/tasks/${task._id}`, {
      completed: !task.completed,
    });
    setTasks((old) => old.map((t) => (t._id === task._id ? data.task : t)));
  };
  const skip = async (task) => { try { const { data } = await api.patch(`/tasks/${task._id}`, { status: "skipped" }); setTasks((old) => old.map((t) => t._id === task._id ? data.task : t)); } catch (e) { setError(e.response?.data?.message || "Unable to skip task."); } };
  const remove = async (task) => {
    if (window.confirm(`Delete "${task.title}"?`)) {
      await api.delete(`/tasks/${task._id}`);
      await load();
    }
  };
  const visible = tasks.filter(
    (t) =>
      (filter === "all" || (filter === "done" ? t.completed : !t.completed)) &&
      t.title.toLowerCase().includes(query.toLowerCase()),
  );
  const updateTask = async (payload) => {
    await api.patch(`/tasks/${editingTask._id}`, payload);
    setEditingTask(null);
    await load();
  };

  return (
    <div className="content-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">STAY ON TOP OF IT</div>
          <h1>My tasks</h1>
          <p className="muted">Your daily checklist, one task at a time.</p>
        </div>
        <button
          className="btn btn-primary-custom"
          onClick={() => setShowForm((v) => !v)}
        >
          <Plus size={17} /> Add task
        </button>
      </div>
      <div className="filter-toolbar">
        <input
          type="date"
          className="form-control date-control"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <div className="search-box">
          <Search size={17} />
          <input
            placeholder="Search tasks..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="filter-tabs">
          {[
            ["all", "All"],
            ["pending", "To do"],
            ["done", "Completed"],
          ].map(([v, l]) => (
            <button
              key={v}
              className={filter === v ? "active" : ""}
              onClick={() => setFilter(v)}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      {showForm && (
        <div className="white-panel mb-3">
          <TaskForm
            categories={categories}
            onAdd={add}
            onClose={() => setShowForm(false)}
            defaultDate={date}
          />
        </div>
      )}
      {error && <div className="alert alert-danger">{error}</div>}
      {editingTask && (
        <div className="mb-3">
          <EditTaskForm
            task={editingTask}
            categories={categories}
            onSave={updateTask}
            onClose={() => setEditingTask(null)}
          />
        </div>
      )}
      <div className="white-panel">
        <div className="panel-heading compact">
          <div>
            <h3>Checklist</h3>
            <p>
              {visible.length} task{visible.length === 1 ? "" : "s"} shown
            </p>
          </div>
        </div>
        <TaskList
          tasks={visible}
          onToggle={toggle}
          onSkip={skip}
          onEdit={setEditingTask}
          onDelete={remove}
          emptyText="Try changing your filters or add a new task."
        />
      </div>
    </div>
  );
}
