import { NavLink, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { TeamContext } from "../context/TeamContext";
import { useAuth } from "../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";

export default function Layout({ children }) {
  const { saving, notification } = useContext(TeamContext);
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const isAdmin = currentUser?.role === "admin";

  const adminLinks = [
    { to: "/admin", label: "Dashboard", icon: "📊" },
    { to: "/", label: "Teams", icon: "👥" },
    { to: "/tasks", label: "Tasks", icon: "✅" },
    { to: "/kanban", label: "Kanban", icon: "📋" },
  ];

  const userLinks = [
    { to: "/dashboard", label: "My Dashboard", icon: "🏠" },
    { to: "/", label: "Teams", icon: "👥" },
    { to: "/tasks", label: "Tasks", icon: "✅" },
    { to: "/kanban", label: "Kanban", icon: "📋" },
  ];

  const navLinks = isAdmin ? adminLinks : userLinks;

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen" style={{ background: "var(--bg)" }}>
      {/* Sidebar */}
      <div className="w-64 flex flex-col p-6"
        style={{ background: "var(--surface)", borderRight: "1px solid var(--border)", position: "sticky", top: 0, height: "100vh" }}>

        {/* Logo */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-display font-bold text-sm"
              style={{ background: "var(--accent)" }}>TF</div>
            <h1 className="font-display text-xl font-bold" style={{ color: "var(--text)" }}>TeamFlow</h1>
          </div>
          <div className="flex items-center gap-2 ml-12">
            <span className="text-xs" style={{ color: "var(--muted)" }}>
              {saving ? "Saving..." : "All saved"}
            </span>
            {saving && (
              <motion.div className="w-2 h-2 rounded-full" style={{ background: "var(--accent)" }}
                animate={{ opacity: [1, 0.3, 1] }} transition={{ repeat: Infinity, duration: 1 }} />
            )}
          </div>
        </div>

        {/* User badge */}
        <div className="mb-6 p-3 rounded-xl" style={{ background: "var(--surface2)" }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
              style={{ background: currentUser?.avatarColor || "var(--accent)" }}>
              {currentUser?.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate" style={{ color: "var(--text)" }}>{currentUser?.name}</p>
              <p className="text-xs" style={{ color: isAdmin ? "var(--accent)" : "#a78bfa" }}>
                {isAdmin ? "👑 Admin" : "👤 User"}
              </p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="space-y-1 flex-1">
          {navLinks.map(({ to, label, icon }) => (
            <NavLink key={to + label} to={to} end={to === "/" || to === "/admin" || to === "/dashboard"}>
              {({ isActive }) => (
                <motion.div
                  className="flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer"
                  style={{
                    background: isActive ? "rgba(249,115,22,0.12)" : "transparent",
                    color: isActive ? "var(--accent)" : "var(--muted)",
                    fontWeight: isActive ? 600 : 400,
                  }}
                  whileHover={{ x: 4 }}
                  transition={{ duration: 0.15 }}
                >
                  <span>{icon}</span>
                  <span>{label}</span>
                  {isActive && (
                    <motion.div className="ml-auto w-1.5 h-1.5 rounded-full"
                      style={{ background: "var(--accent)" }} layoutId="nav-dot" />
                  )}
                </motion.div>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <motion.button
          onClick={handleLogout}
          whileHover={{ x: 4 }}
          whileTap={{ scale: 0.97 }}
          className="flex items-center gap-3 px-4 py-3 rounded-xl mt-4 w-full text-left"
          style={{ color: "#f43f5e", background: "transparent" }}
        >
          <span>🚪</span>
          <span className="text-sm font-medium">Logout</span>
        </motion.button>
      </div>

      {/* Main */}
      <div className="flex-1 overflow-auto">
        <motion.div className="p-8 min-h-full"
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          {children}
        </motion.div>
      </div>

      {/* Toast */}
      <AnimatePresence>
        {notification && (
          <motion.div key={notification.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="fixed bottom-6 right-6 px-5 py-3 rounded-xl text-sm font-medium z-50"
            style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)", boxShadow: "0 8px 32px rgba(0,0,0,0.4)" }}>
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
