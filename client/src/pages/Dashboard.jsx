import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  CircleDashed,
  ListTodo,
  Plus,
  Calendar,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";
import EditTaskForm from "../components/EditTaskForm";

const todayString = () => {
  const d = new Date();

  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
};

const prettyDate = (value) =>
  new Date(`${value}T12:00:00`).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export default function Dashboard() {
  const { user } = useAuth();

  const [date, setDate] = useState(todayString());
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [upcomingExercises, setUpcomingExercises] = useState([]);
  const [exerciseToday, setExerciseToday] = useState([]);
  const [overdueCount, setOverdueCount] = useState(0);

  const [summary, setSummary] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    percentage: 0,
  });

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(() => localStorage.getItem("dailytrack_show_onboarding") === "1");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load tasks and categories
  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const nextDate = new Date(`${date}T12:00:00`); nextDate.setDate(nextDate.getDate() + 6);
      const rangeEnd = `${nextDate.getFullYear()}-${String(nextDate.getMonth()+1).padStart(2,"0")}-${String(nextDate.getDate()).padStart(2,"0")}`;
      const previous = new Date(`${date}T12:00:00`); previous.setDate(previous.getDate()-1);
      const overdueFrom = new Date(previous); overdueFrom.setDate(overdueFrom.getDate()-29);
      const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
      const [dayRes, catRes, rangeRes, exerciseRes, upcomingExerciseRes, overdueRes] = await Promise.all([
        api.get(`/tasks/day?date=${date}`),
        api.get("/categories"),
        api.get(`/tasks/range?start=${date}&end=${rangeEnd}`),
        api.get(`/exercises/occurrences?date=${date}`),
        api.get(`/exercises/occurrences?start=${date}&end=${rangeEnd}`),
        api.get(`/tasks/history?from=${fmt(overdueFrom)}&to=${fmt(previous)}`),
      ]);

      setTasks(dayRes.data.tasks);
      setSummary(dayRes.data.summary);
      setCategories(catRes.data.categories);
      setUpcoming(rangeRes.data.tasks);
      setUpcomingExercises(upcomingExerciseRes.data.occurrences || []);
      setExerciseToday(exerciseRes.data.occurrences);
      setOverdueCount((overdueRes.data.history || []).reduce((sum, day) => sum + day.tasks.filter((task) => !task.completed && task.status !== "skipped").length, 0));
    } catch (err) {
      setError(err.response?.data?.message || "Could not load your tasks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [date]);

  // Add new task
  const addTask = async (payload) => {
    try {
      await api.post("/tasks", {
        ...payload,
        date: payload.date || date,
      });

      setShowForm(false);
      await load();
    } catch (err) {
      throw err;
    }
  };

  // Complete / uncomplete task
  const toggleTask = async (task) => {
    try {
      const { data } = await api.patch(`/tasks/${task._id}`, {
        completed: !task.completed,
      });

      setTasks((oldTasks) =>
        oldTasks.map((t) => (t._id === task._id ? data.task : t)),
      );

      setSummary((old) => {
        const completed = old.completed + (data.task.completed ? 1 : -1);

        return {
          ...old,
          completed,
          pending: old.total - completed,
          percentage: old.total ? Math.round((completed / old.total) * 100) : 0,
        };
      });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update task status.");
    }
  };
  const skipTask = async (task) => { try { await api.patch(`/tasks/${task._id}`, { status: "skipped" }); await load(); } catch (err) { setError(err.response?.data?.message || "Unable to skip task."); } };

  // Delete task
  const deleteTask = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;

    try {
      await api.delete(`/tasks/${task._id}`);
      await load();

      if (editingTask?._id === task._id) {
        setEditingTask(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete task.");
    }
  };

  // Edit task
  const updateTask = async (payload) => {
    if (!editingTask) return;

    try {
      await api.patch(`/tasks/${editingTask._id}`, payload);

      setEditingTask(null);
      await load();
    } catch (err) {
      throw err;
    }
  };

  // Greeting
  const greeting = useMemo(() => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";

    return "Good evening";
  }, []);

  const upcomingItems = useMemo(() => {
    const tasksInRange = upcoming.map((task) => ({
      id: task._id,
      date: task.date,
      time: task.scheduledTime,
      title: task.title,
      category: task.category?.name || task.taskType || "Other",
      color: task.category?.color || "#64748b",
      status: task.completed ? "completed" : (task.status || "pending"),
      detail: [
        task.exerciseMetrics?.duration && `${task.exerciseMetrics.duration} min`,
        task.exerciseMetrics?.repetitions && `${task.exerciseMetrics.repetitions} reps`,
        task.notes,
      ].filter(Boolean).join(" · "),
    }));
    const exercisesInRange = upcomingExercises.filter((row) => row.exercisePlanId).map((row) => ({
      id: `exercise-${row._id}`,
      date: row.date,
      time: null,
      title: row.exercisePlanId.name,
      category: "Exercise",
      color: "#16a34a",
      status: row.status || "pending",
      detail: `Target ${row.exercisePlanId.sets} × ${row.plannedTarget} ${row.exercisePlanId.measurementType}`,
    }));
    return [...tasksInRange, ...exercisesInRange].sort((a, b) =>
      a.date.localeCompare(b.date) || (a.time || "99:99").localeCompare(b.time || "99:99") || a.title.localeCompare(b.title),
    );
  }, [upcoming, upcomingExercises]);

  const upcomingDateLabel = (value) => {
    if (value === date) return "Today";
    const tomorrow = new Date(`${date}T12:00:00`);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowString = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;
    return value === tomorrowString ? "Tomorrow" : prettyDate(value);
  };

  return (
    <div className="dashboard-page">
      {/* Welcome Section */}
      <div className="welcome-row">
        <div>
          <div className="eyebrow">YOUR PERSONAL SPACE</div>

          <h1>
            {greeting}, {user?.name?.split(" ")[0]}
            <span className="wave"> ✦</span>
          </h1>

          <p className="muted">
            A little progress each day adds up to big results.
          </p>
        </div>

        <div className="date-picker-wrap">
          <Calendar size={17} />

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      {showOnboarding && (
        <section className="onboarding-banner" role="dialog" aria-label="Quick start guide">
          <div>
            <div className="eyebrow">WELCOME TO DAILYTRACK</div>
            <h2>Your private dashboard is ready</h2>
            <p>Add your first activity, choose a schedule, mark it complete, and find future plans in Upcoming.</p>
          </div>
          <div className="onboarding-actions">
            <button className="btn btn-primary-custom" onClick={() => { setShowForm(true); setShowOnboarding(false); localStorage.removeItem("dailytrack_show_onboarding"); }}>Add first activity</button>
            <button className="btn btn-light" onClick={() => { setShowOnboarding(false); localStorage.removeItem("dailytrack_show_onboarding"); }}>Skip</button>
          </div>
        </section>
      )}

      {/* Progress Banner */}
      <section className="progress-banner">
        <div className="progress-banner-copy">
          <div className="banner-kicker">
            <Sparkles size={15} />
            DAILY MOMENTUM
          </div>

          <h2>
            {summary.percentage === 100 && summary.total
              ? "You did it. Brilliant work!"
              : "Make today count."}
          </h2>

          <p>
            {summary.total
              ? `${summary.completed} of ${summary.total} tasks completed. Keep your momentum going.`
              : "Add a task to get your day moving."}
          </p>

          <div className="progress-track">
            <div
              style={{
                width: `${summary.percentage}%`,
              }}
            />
          </div>

          <small>{summary.percentage}% completed</small>
        </div>

        <div
          className="progress-ring"
          style={{
            "--progress": `${summary.percentage * 3.6}deg`,
          }}
        >
          <div>
            <strong>{summary.percentage}%</strong>
            <span>complete</span>
          </div>
        </div>

        <div className="banner-orb orb-one" />
        <div className="banner-orb orb-two" />
      </section>

      {/* Statistics */}
      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon stat-purple">
            <ListTodo size={20} />
          </div>

          <div>
            <span>Total tasks</span>
            <strong>{summary.total}</strong>
            <small>On your list today</small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-green">
            <CheckCircle2 size={20} />
          </div>

          <div>
            <span>Completed</span>
            <strong>{summary.completed}</strong>
            <small>Great progress</small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-orange">
            <CircleDashed size={20} />
          </div>

          <div>
            <span>Remaining</span>
            <strong>{summary.pending}</strong>
            <small>One step at a time</small>
          </div>
        </div>

        <div className="stat-card"><div className="stat-icon stat-orange"><Calendar size={20}/></div><div><span>Overdue (30 days)</span><strong>{overdueCount}</strong><small>Unfinished past tasks</small></div></div>
        <div className="stat-card"><div className="stat-icon stat-purple"><TrendingUp size={20}/></div><div><span>Exercise plans today</span><strong>{exerciseToday.length}</strong><small>{exerciseToday.filter((row)=>row.status === "completed").length} completed</small></div></div>
      </section>

      <section className="white-panel dashboard-upcoming">
        <div className="panel-heading compact"><div><div className="eyebrow">COMING UP</div><h3>Next 7 days</h3></div><Link to="/upcoming">See all <ArrowUpRight size={15}/></Link></div>
        {upcomingItems.length ? <div className="upcoming-list">{upcomingItems.map((item, index) => {
          const isNewDate = index === 0 || upcomingItems[index - 1].date !== item.date;
          return <div className="upcoming-item" key={item.id}><div className="upcoming-date">{isNewDate ? upcomingDateLabel(item.date) : ""}{isNewDate && <small>{item.date}</small>}</div><div className="calendar-task"><i style={{ background: item.color }} /><div><strong>{item.title}</strong><small>{item.category} · {item.time || "Any time"}{item.detail ? ` · ${item.detail}` : ""}</small></div><span className={`status-pill ${item.status}`}>{item.status}</span></div></div>;
        })}</div> : <p className="muted">Nothing is scheduled in the next seven days.</p>}
      </section>
      <section className="white-panel dashboard-upcoming"><div className="panel-heading compact"><div><div className="eyebrow">TODAY'S MOVEMENT</div><h3>Exercise targets</h3></div><Link to="/exercises">Open tracker <ArrowUpRight size={15}/></Link></div>{exerciseToday.length ? exerciseToday.slice(0,4).map((row)=><div className="calendar-task" key={row._id}><i style={{background:"#16a34a"}}/><div><strong>{row.exercisePlanId.name}</strong><small>Target {row.exercisePlanId.sets} × {row.plannedTarget} {row.exercisePlanId.measurementType}</small></div><span className={`status-pill ${row.status}`}>{row.status}</span></div>) : <p className="muted">No exercise targets are scheduled for this date.</p>}</section>

      {/* Tasks Section */}
      <section className="tasks-panel">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">YOUR CHECKLIST</div>

            <h3>
              {date === todayString() ? "Today's tasks" : "Tasks for this date"}
            </h3>

            <p>{prettyDate(date)}</p>
          </div>

          <button
            className="btn btn-primary-custom"
            onClick={() => {
              setShowForm((value) => !value);
              setEditingTask(null);
            }}
          >
            <Plus size={17} />
            Add task
          </button>
        </div>

        {/* Add Task Form */}
        {showForm && (
          <TaskForm
            categories={categories}
            onAdd={addTask}
            onClose={() => setShowForm(false)}
            defaultDate={date}
          />
        )}

        {/* Edit Task Form */}
        {editingTask && (
          <EditTaskForm
            task={editingTask}
            categories={categories}
            onSave={updateTask}
            onClose={() => setEditingTask(null)}
          />
        )}

        {/* Error Message */}
        {error && <div className="alert alert-danger">{error}</div>}

        {/* Task List */}
        {loading ? (
          <div className="loading-line">
            <div className="spinner-border spinner-border-sm text-success" />
            Loading your checklist...
          </div>
        ) : (
          <TaskList
            tasks={tasks}
            onToggle={toggleTask}
            onSkip={skipTask}
            onEdit={(task) => {
              setShowForm(false);
              setEditingTask(task);
            }}
            onDelete={deleteTask}
          />
        )}

        {/* Footer */}
        <div className="panel-footer">
          <span>
            {summary.completed} completed · {summary.pending} remaining
          </span>

          <Link to="/tasks">
            Manage all tasks <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
