import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, CalendarDays } from "lucide-react";
import api from "../services/api";
import TaskForm from "../components/TaskForm";

const iso = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const parse = (value) => new Date(`${value}T12:00:00`);

export default function CalendarPage() {
  const [anchor, setAnchor] = useState(new Date());
  const [view, setView] = useState("month");
  const [selected, setSelected] = useState(iso(new Date()));
  const [tasks, setTasks] = useState([]);
  const [exerciseRows, setExerciseRows] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const range = useMemo(() => {
    const start = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
    if (view === "month") start.setDate(start.getDate() - start.getDay());
    else if (view === "week") start.setDate(anchor.getDate() - anchor.getDay());
    else start.setTime(parse(selected).getTime());
    const count = view === "month" ? 42 : view === "week" ? 7 : 1;
    const end = new Date(start); end.setDate(start.getDate() + count - 1);
    return { start: iso(start), end: iso(end), startDate: start, count };
  }, [anchor, selected, view]);
  const load = async () => {
    try {
      const [tasksRes, catsRes, exerciseRes] = await Promise.all([api.get(`/tasks/range?start=${range.start}&end=${range.end}`), api.get("/categories"), api.get(`/exercises/occurrences?start=${range.start}&end=${range.end}`)]);
      setTasks(tasksRes.data.tasks); setCategories(catsRes.data.categories); setExerciseRows(exerciseRes.data.occurrences); setError("");
    } catch (e) { setError(e.response?.data?.message || "Unable to load calendar."); }
  };
  useEffect(() => { load(); }, [range.start, range.end]);
  const dates = Array.from({ length: range.count }, (_, i) => { const d = new Date(range.startDate); d.setDate(d.getDate() + i); return iso(d); });
  const calendarItems = [...tasks, ...exerciseRows.map((row) => ({ _id: `exercise-${row._id}`, date: row.date, title: row.exercisePlanId.name, status: row.status, scheduledTime: null, category: { name: "Exercise", color: "#16a34a" }, priority: "medium", exercise: true, plannedTarget: row.plannedTarget, unit: row.exercisePlanId.measurementType }))];
  const byDate = calendarItems.reduce((all, task) => { (all[task.date] ||= []).push(task); return all; }, {});
  const shift = (amount) => { const next = new Date(anchor); if (view === "month") { next.setDate(1); next.setMonth(next.getMonth() + amount); } else next.setDate(next.getDate() + (view === "week" ? amount * 7 : amount)); setAnchor(next); if (view === "day") setSelected(iso(next)); };
  const save = async (payload) => { await api.post("/tasks", { ...payload, date: payload.date || selected }); setShowForm(false); await load(); };
  const title = view === "month" ? anchor.toLocaleDateString(undefined, { month: "long", year: "numeric" }) : view === "week" ? `${parse(range.start).toLocaleDateString()} – ${parse(range.end).toLocaleDateString()}` : parse(selected).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  return <div className="content-page">
    <div className="page-heading"><div><div className="eyebrow">PLAN YOUR TIME</div><h1>Calendar</h1><p className="muted">Tasks, meetings and routines by date.</p></div><button className="btn btn-primary-custom" onClick={() => setShowForm(!showForm)}><Plus size={17}/> Add task</button></div>
    {error && <div className="alert alert-danger">{error}</div>}
    {showForm && <div className="white-panel mb-3"><TaskForm categories={categories} onAdd={save} onClose={() => setShowForm(false)} defaultDate={selected}/></div>}
    <div className="white-panel calendar-panel">
      <div className="calendar-toolbar"><div className="d-flex align-items-center gap-2"><button className="icon-button" onClick={() => shift(-1)} aria-label="Previous"><ChevronLeft/></button><button className="icon-button" onClick={() => shift(1)} aria-label="Next"><ChevronRight/></button><strong>{title}</strong></div><div className="calendar-views">{["month", "week", "day"].map((option) => <button className={view === option ? "active" : ""} key={option} onClick={() => setView(option)}>{option}</button>)}</div></div>
      {view === "month" && <div className="calendar-grid calendar-month">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <strong className="calendar-weekday" key={day}>{day}</strong>)}{dates.map((date) => <button key={date} className={`calendar-cell ${selected === date ? "selected" : ""} ${parse(date).getMonth() !== anchor.getMonth() ? "out-month" : ""}`} onClick={() => { setSelected(date); setView("day"); }}><span>{parse(date).getDate()}</span><small>{(byDate[date] || []).length ? `${(byDate[date] || []).length} item${byDate[date].length === 1 ? "" : "s"}` : ""}</small></button>)}</div>}
      {view === "week" && <div className="calendar-grid calendar-week">{dates.map((date) => <button key={date} className={`calendar-cell ${selected === date ? "selected" : ""}`} onClick={() => setSelected(date)}><span>{parse(date).toLocaleDateString(undefined, { weekday: "short", day: "numeric" })}</span><small>{(byDate[date] || []).length} items</small></button>)}</div>}
      {view === "day" && <div className="calendar-day-list"><input type="date" className="form-control date-control" value={selected} onChange={(e) => { setSelected(e.target.value); setAnchor(parse(e.target.value)); }}/>{(byDate[selected] || []).map((task) => <div className="calendar-task" key={task._id}><i style={{ background: task.category?.color || "#64748b" }}/><div><strong>{task.title}</strong><small>{task.exercise ? `Target ${task.plannedTarget} ${task.unit}` : task.scheduledTime || "Any time"} · {task.category?.name || "Other"} · {task.status}</small></div></div>)}{!byDate[selected]?.length && <div className="empty-state"><CalendarDays/><strong>No scheduled items</strong><p>Add a task to this date.</p></div>}</div>}
    </div>
  </div>;
}
