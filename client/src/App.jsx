import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AppShell from "./components/AppShell";
import Welcome from "./pages/Welcome";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import History from "./pages/History";
import Categories from "./pages/Categories";
import Statistics from "./pages/Statistics";
import Settings from "./pages/Settings";
import CalendarPage from "./pages/CalendarPage";
import ExerciseTracker from "./pages/ExerciseTracker";
import Planner from "./pages/Planner";
import Routines from "./pages/Routines";
import Feedback from "./pages/Feedback";
import FeedbackAdmin from "./pages/FeedbackAdmin";

function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="screen-loader"><div className="spinner-border text-success" /></div>;
  return user ? <Navigate to="/" replace /> : children;
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="screen-loader"><div className="spinner-border text-success" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  return user.isAdmin ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/feedback" element={<Feedback />} />
        <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
        <Route path="/register" element={<PublicOnly><Register /></PublicOnly>} />
        <Route path="/forgot-password" element={<PublicOnly><ForgotPassword /></PublicOnly>} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route index element={<Dashboard />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/exercises" element={<ExerciseTracker />} />
            <Route path="/schedule" element={<Planner />} />
            <Route path="/upcoming" element={<Planner mode="upcoming" />} />
            <Route path="/routines" element={<Routines />} />
            <Route path="/history" element={<History />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/statistics" element={<Statistics />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/admin/feedback" element={<AdminRoute><FeedbackAdmin /></AdminRoute>} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/welcome" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
