import { useEffect, useState } from "react";
import { BarChart3, TrendingUp, Calendar, Target } from "lucide-react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import api from "../services/api";

const COLORS = ["#6366f1", "#16a34a", "#f59e0b", "#ec4899", "#64748b"];

export default function Statistics() {
  const [weeklyData, setWeeklyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [exerciseData, setExerciseData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    setError("");
    try {
      const [weekRes, historyRes] = await Promise.all([
        api.get("/tasks/weekly"),
        api.get("/tasks/history"),
      ]);

      setWeeklyData(weekRes.data.weeklyData || []);

      // Process category data
      const categoryStats = {};
      const exerciseStats = { totalDuration: 0, totalReps: 0, count: 0 };

      historyRes.data.history.forEach(day => {
        day.tasks.forEach(task => {
          const catName = task.category?.name || "Other";
          categoryStats[catName] = (categoryStats[catName] || 0) + 1;

          if (task.taskType === "exercise" && task.completed) {
            if (task.exerciseMetrics?.duration) {
              exerciseStats.totalDuration += task.exerciseMetrics.duration;
            }
            if (task.exerciseMetrics?.repetitions) {
              exerciseStats.totalReps += task.exerciseMetrics.repetitions;
            }
            exerciseStats.count += 1;
          }
        });
      });

      setCategoryData(
        Object.entries(categoryStats).map(([name, value]) => ({ name, value }))
      );

      setExerciseData([{
        name: "Exercise Sessions",
        value: exerciseStats.count > 0 ? exerciseStats.count : 0,
        duration: exerciseStats.totalDuration,
        reps: exerciseStats.totalReps,
      }]);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load statistics.");
    } finally {
      setLoading(false);
    }
  };

  const totalTasks = weeklyData.reduce((sum, day) => sum + day.total, 0);
  const totalCompleted = weeklyData.reduce((sum, day) => sum + day.completed, 0);
  const completionRate = totalTasks > 0 ? Math.round((totalCompleted / totalTasks) * 100) : 0;

  if (loading) {
    return (
      <div className="content-page">
        <div className="page-heading">
          <div>
            <div className="eyebrow">INSIGHTS</div>
            <h1>Statistics</h1>
            <p className="muted">Track your progress over time.</p>
          </div>
        </div>
        <div className="loading-line">
          <div className="spinner-border spinner-border-sm text-success" />
          Loading statistics...
        </div>
      </div>
    );
  }

  return (
    <div className="content-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">INSIGHTS</div>
          <h1>Statistics</h1>
          <p className="muted">Track your progress over time.</p>
        </div>
      </div>

      {error && <div className="alert alert-danger mb-3">{error}</div>}

      {/* Overview Stats */}
      <section className="stats-grid mb-3">
        <div className="stat-card">
          <div className="stat-icon stat-purple">
            <BarChart3 size={20} />
          </div>
          <div>
            <span>Total tasks</span>
            <strong>{totalTasks}</strong>
            <small>Past 7 days</small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-green">
            <TrendingUp size={20} />
          </div>
          <div>
            <span>Completion rate</span>
            <strong>{completionRate}%</strong>
            <small>Past 7 days</small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-orange">
            <Calendar size={20} />
          </div>
          <div>
            <span>Exercise sessions</span>
            <strong>{exerciseData[0]?.value || 0}</strong>
            <small>Completed</small>
          </div>
        </div>
      </section>

      {/* Weekly Progress Chart */}
      <div className="white-panel mb-3">
        <div className="panel-heading">
          <div>
            <h3>Weekly Progress</h3>
            <p className="muted">Tasks completed per day</p>
          </div>
        </div>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e293b",
                  border: "none",
                  borderRadius: "8px",
                  color: "#fff",
                }}
              />
              <Bar dataKey="completed" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Distribution */}
      <div className="white-panel mb-3">
        <div className="panel-heading">
          <div>
            <h3>Category Distribution</h3>
            <p className="muted">Tasks by category</p>
          </div>
        </div>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e293b",
                  border: "none",
                  borderRadius: "8px",
                  color: "#fff",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Exercise Stats */}
      {exerciseData[0]?.value > 0 && (
        <div className="white-panel mb-3">
          <div className="panel-heading">
            <div>
              <h3><Target size={18} className="me-2" />Exercise Summary</h3>
              <p className="muted">Your workout statistics</p>
            </div>
          </div>
          <div className="p-3">
            <div className="d-flex justify-content-around text-center">
              <div>
                <strong style={{ fontSize: "24px", color: "#6366f1" }}>
                  {exerciseData[0].duration}
                </strong>
                <p className="muted mb-0">Total minutes</p>
              </div>
              <div>
                <strong style={{ fontSize: "24px", color: "#16a34a" }}>
                  {exerciseData[0].reps}
                </strong>
                <p className="muted mb-0">Total repetitions</p>
              </div>
              <div>
                <strong style={{ fontSize: "24px", color: "#f59e0b" }}>
                  {exerciseData[0].value}
                </strong>
                <p className="muted mb-0">Sessions</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
