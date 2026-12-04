import { useEffect, useState } from "react";
import { Calendar, CheckCircle2, CircleDashed } from "lucide-react";
import api from "../services/api";

const readable = (date) =>
  new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const todayString = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("30");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  useEffect(() => {
    const end = new Date(); const from = new Date(end);
    if (period === "today") from.setDate(end.getDate());
    else if (period === "yesterday") { from.setDate(end.getDate() - 1); end.setDate(end.getDate() - 1); }
    else if (period === "7") from.setDate(end.getDate() - 6);
    else if (period === "30") from.setDate(end.getDate() - 29);
    const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
    const range = period === "custom" ? `?from=${customFrom}&to=${customTo}` : `?from=${fmt(from)}&to=${fmt(end)}`;
    api
      .get(`/tasks/history${range}`)
      .then(({ data }) => setHistory(data.history))
      .catch((e) =>
        setError(e.response?.data?.message || "Unable to load history."),
      )
      .finally(() => setLoading(false));
  }, [period, customFrom, customTo]);
  return (
    <div className="content-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">LOOK HOW FAR YOU'VE COME</div>
          <h1>Daily history</h1>
          <p className="muted">
            Your past checklists and completed work, date by date.
          </p>
        </div>
      </div>
      <div className="filter-toolbar history-filters"><select className="form-select date-control" value={period} onChange={(e) => setPeriod(e.target.value)}><option value="today">Today</option><option value="yesterday">Yesterday</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="custom">Custom range</option></select>{period === "custom" && <><input className="form-control date-control" type="date" value={customFrom} onChange={(e)=>setCustomFrom(e.target.value)}/><input className="form-control date-control" type="date" value={customTo} onChange={(e)=>setCustomTo(e.target.value)}/></>}</div>
      {error && <div className="alert alert-danger">{error}</div>}
      {loading ? (
        <div className="loading-line">
          <div className="spinner-border spinner-border-sm text-success" />{" "}
          Loading history...
        </div>
      ) : history.length === 0 ? (
        <div className="white-panel">
          <div className="empty-state">
            <div className="empty-icon">
              <Calendar />
            </div>
            <strong>Your history starts today</strong>
            <p>Tasks will appear here once you start adding them.</p>
          </div>
        </div>
      ) : (
        <div className="history-list">
          {history.map((day) => (
            <article className="history-card" key={day.date}>
              <div className="history-date">
                <div className="history-date-icon">
                  <Calendar size={19} />
                </div>
                <div>
                  <strong>{readable(day.date)}</strong>
                  <small>
                    {day.completed} of {day.total} completed
                  </small>
                </div>
                <span className="history-percent">
                  {day.total
                    ? Math.round((day.completed / day.total) * 100)
                    : 0}
                  %
                </span>
              </div>
              <div className="history-progress">
                <div
                  style={{
                    width: `${day.total ? (day.completed / day.total) * 100 : 0}%`,
                  }}
                />
              </div>
              <div className="history-task-chips">
                {day.tasks.map((task) => (
                  <span
                    key={task._id}
                    className={task.status === "skipped" ? "chip-skipped" : task.completed || task.status === "completed" ? "chip-done" : "chip-pending"}
                  >
                    {task.completed || task.status === "completed" ? (
                      <CheckCircle2 size={13} />
                    ) : (
                      <CircleDashed size={13} />
                    )}{" "}
                    {task.title}{task.status === "skipped" ? " · skipped" : !task.completed && task.date < todayString() ? " · missed" : ""}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
