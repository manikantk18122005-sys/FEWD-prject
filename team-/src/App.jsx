import { Routes, Route, Navigate } from "react-router-dom";
import { useContext } from "react";
import { TeamContext } from "./context/TeamContext";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import AdminPage from "./pages/AdminPage";
import UserDashboard from "./pages/UserDashboard";
import TeamsPage from "./pages/TeamsPage";
import TasksPage from "./pages/TasksPage";
import KanbanBoard from "./components/KanbanBoard";
import { motion } from "framer-motion";

function LoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: "var(--bg)" }}>
      <motion.div
        className="w-14 h-14 rounded-2xl flex items-center justify-center font-display font-bold text-white text-xl mb-4"
        style={{ background: "var(--accent)" }}
        animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
        transition={{ repeat: Infinity, duration: 1.5 }}
      >
        TF
      </motion.div>
      <p className="text-sm" style={{ color: "var(--muted)" }}>Loading TeamFlow...</p>
    </div>
  );
}

function RootRedirect() {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/login" replace />;
  return <Navigate to={currentUser.role === "admin" ? "/admin" : "/dashboard"} replace />;
}

export default function App() {
  const { loading } = useContext(TeamContext);
  const { authLoading } = useAuth();

  if (loading || authLoading) return <LoadingScreen />;

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      {/* Root redirect */}
      <Route path="/" element={
        <ProtectedRoute>
          <Layout><TeamsPage /></Layout>
        </ProtectedRoute>
      } />

      {/* Admin-only */}
      <Route path="/admin" element={
        <ProtectedRoute role="admin">
          <Layout><AdminPage /></Layout>
        </ProtectedRoute>
      } />

      {/* User dashboard */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Layout><UserDashboard /></Layout>
        </ProtectedRoute>
      } />

      {/* Shared routes (both roles) */}
      <Route path="/tasks" element={
        <ProtectedRoute>
          <Layout><TasksPage /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/kanban" element={
        <ProtectedRoute>
          <Layout><KanbanBoard /></Layout>
        </ProtectedRoute>
      } />

      {/* Catch-all */}
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
}
