import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  LayoutDashboard,
  ListChecks,
  Calendar,
  Dumbbell,
  Clock3,
  ArrowUpRight,
  Repeat2,
  Tags,
  LogOut,
  UserRound,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  MessageSquareText,
  ShieldCheck,
  // BarChart2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const links = [
    { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/tasks", label: "My tasks", icon: ListChecks },
    { to: "/calendar", label: "Calendar", icon: Calendar },
    { to: "/exercises", label: "Exercise tracker", icon: Dumbbell },
    { to: "/routines", label: "Routines", icon: Repeat2 },
    { to: "/schedule", label: "Daily schedule", icon: Clock3 },
    { to: "/upcoming", label: "Upcoming", icon: ArrowUpRight },
    { to: "/history", label: "History", icon: Calendar },
    { to: "/categories", label: "Categories", icon: Tags },
    { to: "/statistics", label: "Statistics", icon: UserRound },
    { to: "/feedback", label: "Share feedback", icon: MessageSquareText },
  ];
  if (user?.isAdmin) links.push({ to: "/admin/feedback", label: "Feedback inbox", icon: ShieldCheck });
  const signOut = () => {
    logout();
    navigate("/login");
  };
  return (
    <div className={`app-shell ${collapsed ? "sidebar-collapsed" : ""}`}>
      {open && (
        <button
          className="mobile-overlay"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
        />
      )}
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand">
          <span className="brand-mark">
            <CheckCircle2 size={21} />
          </span>{" "}
          <span className="brand-name">DailyTrack</span>
        </div>
        <button className="sidebar-collapse" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
        <div className="side-label">WORKSPACE</div>
        <nav className="side-nav">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} title={collapsed ? label : undefined} onClick={() => setOpen(false)}>
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="profile-mini">
            <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div className="profile-copy">
              <strong>{user?.name}</strong>
              <small>Personal workspace</small>
            </div>
          </div>
          <button className="logout-link" onClick={signOut} title={collapsed ? "Log out" : undefined}>
            <LogOut size={18} /> <span>Log out</span>
          </button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X /> : <Menu />}
          </button>
          <button className="desktop-menu" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
          </button>
          <div className="topbar-title">Personal workspace</div>
          <div className="topbar-user">
            <span>{user?.name}</span>
            <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
          </div>
        </header>
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
