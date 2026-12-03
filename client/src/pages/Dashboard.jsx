import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  CircleDashed,
  ListTodo,
  Plus,
  CalendarDays,
  Sparkles,
  TrendingUp,
  BarChart3,
} from "lucide-react";
import { Link } from "react-router-dom";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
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

  const [summary, setSummary] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    percentage: 0,
  });

  const [weeklyData, setWeeklyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load tasks and categories
  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const [dayRes, catRes, weekRes] = await Promise.all([
        api.get(`/tasks/day?date=${date}`),
        api.get("/categories"),
        api.get("/tasks/weekly"),
      ]);

      setTasks(dayRes.data.tasks);
      setSummary(dayRes.data.summary);
      setCategories(catRes.data.categories);
      setWeeklyData(weekRes.data.weeklyData || []);
      
      // Calculate category distribution
      const categoryStats = {};
      tasks.forEach(task => {
        const catName = task.category?.name || "Other";
        categoryStats[catName] = (categoryStats[catName] || 0) + 1;
      });
      setCategoryData(
        Object.entries(categoryStats).map(([name, value]) => ({ name, value }))
      );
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
        date,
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
          <CalendarDays size={17} />

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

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
      </section>

      {/* Weekly Progress Chart */}
      <section className="charts-section">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">YOUR PROGRESS</div>
            <h3>Weekly Overview</h3>
            <p className="muted">Track your completion over the past 7 days</p>
          </div>
        </div>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis 
                dataKey="day" 
                stroke="#64748b"
                fontSize={12}
              />
              <YAxis 
                stroke="#64748b"
                fontSize={12}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e293b',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="completed" 
                stroke="#6366f1" 
                strokeWidth={2}
                dot={{ fill: '#6366f1', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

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
