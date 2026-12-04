import { useState } from "react";
import { Check, Trash2, Repeat2, Calendar, Pencil, Clock, Dumbbell, FileText, Calendar as CalendarIcon, SkipForward } from "lucide-react";

const getDayName = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
};

export default function TaskList({
  tasks,
  onToggle,
  onDelete,
  onSkip,
  onEdit,
  emptyText = "No tasks for this day yet.",
}) {
  const [busyId, setBusyId] = useState("");

  const toggle = async (task) => {
    setBusyId(task._id);
    try {
      await onToggle(task);
    } finally {
      setBusyId("");
    }
  };

  if (!tasks.length) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <Calendar size={25} />
        </div>
        <strong>Nothing on your list yet</strong>
        <p>{emptyText}</p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <div
          className={`task-row ${task.completed ? "task-done" : ""} ${task.status === "skipped" ? "task-skipped" : ""}`}
          key={task._id}
        >
          <button
            className={`task-check ${task.completed ? "checked" : ""}`}
            onClick={() => toggle(task)}
            disabled={busyId === task._id}
            aria-label="Toggle task"
          >
            {task.completed && <Check size={15} />}
          </button>

          <div className="task-main">
            <div className="task-title">{task.title}</div>

            <div className="task-meta">
              <span
                className="category-dot"
                style={{
                  background: task.category?.color || "#64748b",
                }}
              />

              {task.category?.name || "Other"}

              {task.date && task.date !== new Date().toISOString().split('T')[0] && (
                <span className="date-label">
                  <CalendarIcon size={12} /> {task.date}
                </span>
              )}

              {(task.recurring || task.template) && !task.scheduledTime && (
                <span className="repeat-label">
                  <Repeat2 size={12} /> Daily
                </span>
              )}

              {task.scheduledTime && (
                <span className="time-label">
                  <Clock size={12} /> {task.scheduledTime}
                </span>
              )}

              {task.taskType === "exercise" && (
                <span className="exercise-label">
                  <Dumbbell size={12} /> Exercise
                </span>
              )}
            </div>

            {(task.exerciseMetrics?.duration || task.exerciseMetrics?.repetitions || task.notes) && (
              <div className="task-details">
                {task.exerciseMetrics?.duration && (
                  <span className="detail-item">
                    <Clock size={12} /> {task.exerciseMetrics.duration} min
                  </span>
                )}
                {task.exerciseMetrics?.repetitions && (
                  <span className="detail-item">
                    <Dumbbell size={12} /> {task.exerciseMetrics.repetitions} reps
                  </span>
                )}
                {task.notes && (
                  <span className="detail-item">
                    <FileText size={12} /> {task.notes}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="d-flex gap-2">
            {onSkip && !task.completed && task.status !== "skipped" && <button className="task-edit" onClick={() => onSkip(task)} title="Skip task" aria-label="Skip task"><SkipForward size={16}/></button>}
            <button
              className="task-edit"
              onClick={() => onEdit(task)}
              title="Edit task"
              aria-label="Edit task"
            >
              <Pencil size={16} />
            </button>

            <button
              className="task-delete"
              onClick={() => onDelete(task)}
              title="Delete task"
              aria-label="Delete task"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
