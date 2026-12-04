import { useState } from "react";
import { Plus, X, Clock, Dumbbell, FileText, Calendar } from "lucide-react";

export default function TaskForm({ categories, onAdd, onClose, defaultDate }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(categories[0]?._id || "");
  const [recurring, setRecurring] = useState(true);
  const [repeatType, setRepeatType] = useState("daily");
  const [selectedDays, setSelectedDays] = useState([1, 2, 3, 4, 5]);
  const [recurrenceEndDate, setRecurrenceEndDate] = useState("");
  const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const [scheduledDate, setScheduledDate] = useState(defaultDate || "");
  const [selectedDates, setSelectedDates] = useState(defaultDate ? [defaultDate] : []);
  const [scheduledTime, setScheduledTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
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
        endTime: endTime || null,
        location,
        description,
        priority,
        ...(!recurring ? { taskDates: selectedDates.length ? selectedDates : [scheduledDate || defaultDate] } : {}),
        taskType,
        notes: notes.trim(),
      };
      if (recurring) payload.recurrenceRule = { type: repeatType === "biweekly" ? "weekly" : repeatType, interval: repeatType === "biweekly" ? 2 : 1, endDate: recurrenceEndDate || null, startDate: scheduledDate || defaultDate, selectedDays: ["custom", "weekly", "biweekly"].includes(repeatType) ? selectedDays : [] };
      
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
      setEndTime("");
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
            onChange={(e) => { setScheduledDate(e.target.value); if (selectedDates.length <= 1) setSelectedDates(e.target.value ? [e.target.value] : []); }}
            className="form-control form-control-sm"
          />
          <small>Date</small>
        </div>
        {!recurring && <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => { if (scheduledDate && !selectedDates.includes(scheduledDate)) setSelectedDates([...selectedDates, scheduledDate].sort()); }}>Add date</button>}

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
            <option value="meeting">Meeting / appointment</option>
            <option value="exercise">Exercise</option>
          </select>
        </div>
      </div>
      {!recurring && selectedDates.length > 0 && <div className="selected-date-chips">{selectedDates.map((date) => <button type="button" key={date} onClick={() => setSelectedDates(selectedDates.length > 1 ? selectedDates.filter((d) => d !== date) : selectedDates)}>{date} ×</button>)}</div>}

      <div className="task-form-options">
        <select className="form-select form-select-sm" value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Priority"><option value="low">Low priority</option><option value="medium">Medium priority</option><option value="high">High priority</option></select>
        <input className="form-control form-control-sm" placeholder="Description (optional)" value={description} onChange={(e)=>setDescription(e.target.value)} maxLength={1000}/>
        {taskType === "meeting" && <><input className="form-control form-control-sm" type="time" value={endTime} onChange={(e)=>setEndTime(e.target.value)} aria-label="End time"/><input className="form-control form-control-sm" placeholder="Location or meeting link" value={location} onChange={(e)=>setLocation(e.target.value)} maxLength={500}/></>}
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
        <span>Repeat task</span>
        <small>On by default — this task will appear on future dates.</small>
      </label>
      {recurring && <div className="recurrence-options">
        <label className="form-label">Repeat</label>
        <select className="form-select form-select-sm" value={repeatType} onChange={(e) => setRepeatType(e.target.value)}>
          <option value="daily">Every day</option><option value="alternate">Alternate days</option><option value="weekdays">Weekdays</option><option value="weekends">Weekends</option><option value="weekly">Every week</option><option value="biweekly">Every two weeks</option><option value="monthly">Monthly</option><option value="custom">Custom days</option>
        </select>
        {["custom", "weekly", "biweekly"].includes(repeatType) && <div className="weekday-picker">{dayLabels.map((label, day) => <button key={day} type="button" className={selectedDays.includes(day) ? "selected" : ""} onClick={() => setSelectedDays((old) => old.includes(day) ? old.filter((d) => d !== day) : [...old, day])}>{label}</button>)}</div>}
        <label className="form-label mt-2">Repeat until (optional)<input className="form-control form-control-sm" type="date" min={scheduledDate} value={recurrenceEndDate} onChange={(e)=>setRecurrenceEndDate(e.target.value)}/></label>
      </div>}
    </form>
  );
}
