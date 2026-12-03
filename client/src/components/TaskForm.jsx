import { useState } from "react";
import { Plus, X, Clock, Dumbbell, FileText, Calendar } from "lucide-react";

export default function TaskForm({ categories, onAdd, onClose, defaultDate }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(categories[0]?._id || "");
  const [recurring, setRecurring] = useState(true);
  const [scheduledDate, setScheduledDate] = useState(defaultDate || "");
  const [scheduledTime, setScheduledTime] = useState("");
  const [taskType, setTaskType] = useState("general");
  const [exerciseDuration, setExerciseDuration] = useState("");
  const [exerciseReps, setExerciseReps] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !category) return;
    setBusy(true);
    try {
      const payload = {
        title: title.trim(),
        category,
        recurring,
        date: scheduledDate || defaultDate,
        scheduledTime: scheduledTime || null,
        taskType,
        notes: notes.trim(),
      };
      
      if (taskType === "exercise") {
        payload.exerciseMetrics = {
          duration: exerciseDuration ? parseInt(exerciseDuration) : null,
          repetitions: exerciseReps ? parseInt(exerciseReps) : null,
        };
      }
      
      await onAdd(payload);
      setTitle("");
      setScheduledDate(defaultDate || new Date().toISOString().split('T')[0]);
      setScheduledTime("");
      setTaskType("general");
      setExerciseDuration("");
      setExerciseReps("");
      setNotes("");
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
      
      <div className="task-form-options">
        <div className="task-form-option">
          <Calendar size={16} />
          <input
            type="date"
            value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
            className="form-control form-control-sm"
          />
          <small>Date</small>
        </div>

        <div className="task-form-option">
          <Clock size={16} />
          <input
            type="time"
            value={scheduledTime}
            onChange={(e) => setScheduledTime(e.target.value)}
            className="form-control form-control-sm"
          />
          <small>Time</small>
        </div>

        <div className="task-form-option">
          <select
            value={taskType}
            onChange={(e) => setTaskType(e.target.value)}
            className="form-select form-select-sm"
          >
            <option value="general">General Task</option>
            <option value="exercise">Exercise</option>
          </select>
        </div>
      </div>

      {taskType === "exercise" && (
        <div className="exercise-metrics">
          <div className="exercise-metric">
            <Dumbbell size={16} />
            <input
              type="number"
              placeholder="Duration (min)"
              value={exerciseDuration}
              onChange={(e) => setExerciseDuration(e.target.value)}
              min="1"
              className="form-control form-control-sm"
            />
          </div>
          <div className="exercise-metric">
            <span>×</span>
            <input
              type="number"
              placeholder="Repetitions"
              value={exerciseReps}
              onChange={(e) => setExerciseReps(e.target.value)}
              min="1"
              className="form-control form-control-sm"
            />
          </div>
        </div>
      )}

      <div className="task-notes">
        <FileText size={16} />
        <input
          type="text"
          placeholder="Add notes (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          maxLength="500"
          className="form-control form-control-sm"
        />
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
