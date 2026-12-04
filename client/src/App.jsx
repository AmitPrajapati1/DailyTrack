import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AppShell from "./components/AppShell";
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

function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <div className="screen-loader">
        <div className="spinner-border text-success" />
      </div>
    );
  return user ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicOnly>
              <Login />
            </PublicOnly>
          }
        />
        <Route
          path="/register"
          element={
            <PublicOnly>
              <Register />
            </PublicOnly>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <PublicOnly>
              <ForgotPassword />
            </PublicOnly>
          }
        />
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
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
