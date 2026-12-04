import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";
import api from "../services/api";

const dateString = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export default function Planner({ mode = "schedule" }) {
  const [date, setDate] = useState(dateString(new Date())); const [tasks, setTasks] = useState([]); const [categories, setCategories] = useState([]); const [category, setCategory] = useState("all"); const [priority, setPriority] = useState("all"); const [error, setError] = useState("");
  const start = mode === "upcoming" ? date : date; const endDate = new Date(`${start}T12:00:00`); endDate.setDate(endDate.getDate() + (mode === "upcoming" ? 6 : 0)); const end = dateString(endDate);
  useEffect(() => { Promise.all([api.get(`/tasks/range?start=${start}&end=${end}`), api.get("/categories")]).then(([t,c]) => { setTasks(t.data.tasks); setCategories(c.data.categories); }).catch((e) => setError(e.response?.data?.message || "Unable to load schedule.")); }, [start,end]);
  const visible = tasks.filter((t) => (category === "all" || t.category?._id === category) && (priority === "all" || t.priority === priority)).sort((a,b) => a.date.localeCompare(b.date) || (a.scheduledTime || "99:99").localeCompare(b.scheduledTime || "99:99"));
  const timed = visible.filter((t) => t.scheduledTime); const untimed = visible.filter((t) => !t.scheduledTime);
  const row = (task) => <div className="calendar-task" key={task._id}><i style={{background:task.category?.color || "#64748b"}}/><div><strong>{task.title}</strong><small>{mode === "upcoming" ? `${task.date} · ` : ""}{task.scheduledTime || "Any time"}{task.endTime ? `–${task.endTime}` : ""} · {task.category?.name || "Other"} · {task.priority || "medium"}</small></div><span className={`status-pill ${task.status || (task.completed ? "completed" : "pending")}`}>{task.status || (task.completed ? "completed" : "pending")}</span></div>;
  return <div className="content-page"><div className="page-heading"><div><div className="eyebrow">{mode === "upcoming" ? "WHAT'S NEXT" : "PLAN THE DAY"}</div><h1>{mode === "upcoming" ? "Upcoming" : "Daily schedule"}</h1><p className="muted">{mode === "upcoming" ? "Your scheduled items for the next seven days." : "A time ordered view of the selected day."}</p></div></div>
    <div className="filter-toolbar"><input type="date" className="form-control date-control" value={date} onChange={(e)=>setDate(e.target.value)}/><select className="form-select date-control" value={category} onChange={(e)=>setCategory(e.target.value)}><option value="all">All categories</option>{categories.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select><select className="form-select date-control" value={priority} onChange={(e)=>setPriority(e.target.value)}><option value="all">All priorities</option>{["high","medium","low"].map(p=><option key={p}>{p}</option>)}</select></div>
    {error && <div className="alert alert-danger">{error}</div>}
    <div className="white-panel"><div className="panel-heading compact"><div><h3>{mode === "upcoming" ? "Next 7 days" : `Schedule · ${date}`}</h3><p>{visible.length} item{visible.length===1?"":"s"}</p></div></div>{timed.length ? timed.map(row) : <div className="empty-state"><Clock3/><strong>No timed items</strong><p>Items with a start time will appear here.</p></div>}{untimed.length > 0 && <><h4 className="untimed-heading">Without a time</h4>{untimed.map(row)}</>}</div>
  </div>;
}
