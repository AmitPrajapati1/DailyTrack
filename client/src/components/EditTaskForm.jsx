import { useState } from "react";
import { Save, X, Clock, Dumbbell, FileText, Calendar } from "lucide-react";

export default function EditTaskForm({ task, categories, onSave, onClose }) {
  const [title, setTitle] = useState(task.title);
  const [category, setCategory] = useState(
    task.category?._id || task.category || "",
  );
  const [recurring, setRecurring] = useState(Boolean(task.template || task.recurring));
  const [editScope, setEditScope] = useState("future");
  const [scheduledDate, setScheduledDate] = useState(task.date || "");
  const [scheduledTime, setScheduledTime] = useState(task.scheduledTime || "");
  const [endTime, setEndTime] = useState(task.endTime || "");
  const [taskType, setTaskType] = useState(task.taskType || "general");
  const [priority, setPriority] = useState(task.priority || "medium");
  const [description, setDescription] = useState(task.description || "");
  const [location, setLocation] = useState(task.location || "");
  const [exerciseDuration, setExerciseDuration] = useState(
    task.exerciseMetrics?.duration?.toString() || "",
  );
  const [exerciseReps, setExerciseReps] = useState(
    task.exerciseMetrics?.repetitions?.toString() || "",
  );
  const [notes, setNotes] = useState(task.notes || "");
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
      const payload = {
        title: title.trim(),
        category,
        recurring,
        editScope,
        date: scheduledDate,
        scheduledTime: scheduledTime || null,
        endTime: endTime || null,
        taskType,
        priority,
        description,
        location,
        notes: notes.trim(),
      };

      if (taskType === "exercise") {
        payload.exerciseMetrics = {
          duration: exerciseDuration ? parseInt(exerciseDuration) : null,
          repetitions: exerciseReps ? parseInt(exerciseReps) : null,
        };
      }

      await onSave(payload);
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

        <label className="form-label">Priority</label>
        <select className="form-select mb-3" value={priority} onChange={(e)=>setPriority(e.target.value)}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select>

        <label className="form-label">Description</label><textarea className="form-control mb-3" rows="2" maxLength="1000" value={description} onChange={(e)=>setDescription(e.target.value)}/>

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

        <label className="form-label">Scheduled date</label>
        <div className="input-group mb-3">
          <span className="input-group-text"><Calendar size={16} /></span>
          <input
            type="date"
            className="form-control"
            value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
          />
        </div>

        <label className="form-label">Scheduled time</label>
        <div className="input-group mb-3">
          <span className="input-group-text"><Clock size={16} /></span>
          <input
            type="time"
            className="form-control"
            value={scheduledTime}
            onChange={(e) => setScheduledTime(e.target.value)}
          />
        </div>

        {taskType === "meeting" && <><label className="form-label">End time</label><input type="time" className="form-control mb-3" value={endTime} onChange={(e)=>setEndTime(e.target.value)}/><label className="form-label">Location or meeting link</label><input className="form-control mb-3" maxLength="500" value={location} onChange={(e)=>setLocation(e.target.value)}/></>}

        <label className="form-label">Task type</label>
        <select
          className="form-select mb-3"
          value={taskType}
          onChange={(e) => setTaskType(e.target.value)}
        >
          <option value="general">General Task</option>
          <option value="meeting">Meeting / appointment</option>
          <option value="exercise">Exercise</option>
        </select>

        {taskType === "exercise" && (
          <div className="exercise-metrics mb-3">
            <label className="form-label">Exercise metrics</label>
            <div className="d-flex gap-2">
              <div className="flex-grow-1">
                <input
                  type="number"
                  className="form-control"
                  placeholder="Duration (min)"
                  value={exerciseDuration}
                  onChange={(e) => setExerciseDuration(e.target.value)}
                  min="1"
                />
              </div>
              <div className="flex-grow-1">
                <input
                  type="number"
                  className="form-control"
                  placeholder="Repetitions"
                  value={exerciseReps}
                  onChange={(e) => setExerciseReps(e.target.value)}
                  min="1"
                />
              </div>
            </div>
          </div>
        )}

        <label className="form-label">Notes</label>
        <div className="input-group mb-3">
          <span className="input-group-text"><FileText size={16} /></span>
          <input
            type="text"
            className="form-control"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={500}
          />
        </div>

        <div className="form-check mb-3">
          <input
            type="checkbox"
            className="form-check-input"
            id="recurringToggle"
            checked={recurring}
            onChange={(e) => setRecurring(e.target.checked)}
          />
          <label className="form-check-label" htmlFor="recurringToggle">
            Repeat every day
          </label>
          <small className="form-text text-muted d-block">
            When enabled, this task will appear on future dates automatically.
          </small>
        </div>
        {recurring && task.template && <div className="mb-3"><label className="form-label">Apply changes to</label><select className="form-select" value={editScope} onChange={(e)=>setEditScope(e.target.value)}><option value="occurrence">Only this occurrence</option><option value="future">This and future occurrences</option><option value="series">Entire series (future schedule)</option></select><small className="text-muted">Completed history remains unchanged.</small></div>}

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
