import { useEffect, useState } from "react";
import { CalendarDays, CheckCircle2, CircleDashed } from "lucide-react";
import api from "../services/api";

const readable = (date) =>
  new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    api
      .get("/tasks/history")
      .then(({ data }) => setHistory(data.history))
      .catch((e) =>
        setError(e.response?.data?.message || "Unable to load history."),
      )
      .finally(() => setLoading(false));
  }, []);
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
              <CalendarDays />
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
                  <CalendarDays size={19} />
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
                    className={task.completed ? "chip-done" : "chip-pending"}
                  >
                    {task.completed ? (
                      <CheckCircle2 size={13} />
                    ) : (
                      <CircleDashed size={13} />
                    )}{" "}
                    {task.title}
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
