import { useState, useContext } from "react";
import { useAuth } from "../context/AuthContext";
import { TeamContext } from "../context/TeamContext";
import { motion, AnimatePresence } from "framer-motion";

const TABS = ["Overview", "Users", "Teams", "Audit Log"];

const avatarColors = ["#f97316","#8b5cf6","#06b6d4","#10b981","#f43f5e","#eab308"];

function StatCard({ icon, label, value, color }) {
  return (
    <motion.div
      className="card p-5"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xl">{icon}</span>
        <div className="w-2 h-2 rounded-full" style={{ background: color }} />
      </div>
      <p className="font-display text-2xl font-bold" style={{ color }}>{value}</p>
      <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>{label}</p>
    </motion.div>
  );
}

export default function AdminPage() {
  const { users, createUser, updateUserRole, toggleUserActive, deleteUser, auditLogs, currentUser } = useAuth();
  const { teams } = useContext(TeamContext);
  const [activeTab, setActiveTab] = useState("Overview");
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "", role: "user" });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);

  const totalTasks = teams.reduce((s, t) => s + t.tasks.length, 0);
  const completedTasks = teams.reduce((s, t) => s + t.tasks.filter(tk => tk.status === "Completed").length, 0);
  const totalMembers = teams.reduce((s, t) => s + t.members.length, 0);

  const handleCreateUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password) { setCreateError("All fields required"); return; }
    if (users.find(u => u.email.toLowerCase() === newUser.email.toLowerCase())) { setCreateError("Email already exists"); return; }
    setCreating(true); setCreateError("");
    try {
      await createUser(newUser);
      setNewUser({ name: "", email: "", password: "", role: "user" });
      setShowCreateUser(false);
    } catch (e) { setCreateError(e.message); }
    finally { setCreating(false); }
  };

  const handleRoleChange = async (userId, role) => {
    setActionLoading(userId + "_role");
    await updateUserRole(userId, role);
    setActionLoading(null);
  };

  const handleToggle = async (userId) => {
    setActionLoading(userId + "_toggle");
    await toggleUserActive(userId);
    setActionLoading(null);
  };

  const handleDelete = async (userId) => {
    if (!confirm("Delete this user permanently?")) return;
    setActionLoading(userId + "_delete");
    await deleteUser(userId);
    setActionLoading(null);
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ background: "rgba(249,115,22,0.15)", color: "var(--accent)" }}>
              👑 ADMIN
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold" style={{ color: "var(--text)" }}>Admin Dashboard</h1>
          <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>Welcome back, {currentUser?.name}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-8 p-1 rounded-xl" style={{ background: "var(--surface)", border: "1px solid var(--border)", width: "fit-content" }}>
        {TABS.map((tab) => (
          <motion.button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
            style={{
              background: activeTab === tab ? "var(--accent)" : "transparent",
              color: activeTab === tab ? "#fff" : "var(--muted)",
            }}
            whileTap={{ scale: 0.97 }}
          >
            {tab}
          </motion.button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === "Overview" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="grid grid-cols-4 gap-4 mb-8">
            <StatCard icon="👥" label="Total Users" value={users.length} color="#f97316" />
            <StatCard icon="🏆" label="Active Teams" value={teams.length} color="#8b5cf6" />
            <StatCard icon="✅" label="Tasks Done" value={completedTasks} color="#22c55e" />
            <StatCard icon="📋" label="Total Tasks" value={totalTasks} color="#3b82f6" />
          </div>

          {/* Teams overview */}
          <div className="card p-6 mb-6">
            <h3 className="font-display text-lg font-bold mb-5" style={{ color: "var(--text)" }}>All Teams Progress</h3>
            <div className="space-y-4">
              {teams.map((team) => {
                const total = team.tasks.length;
                const done = team.tasks.filter(t => t.status === "Completed").length;
                const pct = total === 0 ? 0 : Math.round((done / total) * 100);
                return (
                  <div key={team.id}>
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                          style={{ background: team.color || "var(--accent)" }}>
                          {team.name.slice(0,2).toUpperCase()}
                        </div>
                        <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>{team.name}</span>
                        <span className="text-xs" style={{ color: "var(--muted)" }}>{team.members.length} members · {total} tasks</span>
                      </div>
                      <span className="text-sm font-bold" style={{ color: team.color || "var(--accent)" }}>{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--surface2)" }}>
                      <motion.div className="h-1.5 rounded-full"
                        style={{ background: team.color || "var(--accent)" }}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                );
              })}
              {teams.length === 0 && <p className="text-sm text-center py-6" style={{ color: "var(--muted)" }}>No teams yet</p>}
            </div>
          </div>

          {/* Recent audit */}
          <div className="card p-6">
            <h3 className="font-display text-lg font-bold mb-4" style={{ color: "var(--text)" }}>Recent Activity</h3>
            <div className="space-y-2">
              {auditLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="flex items-center justify-between py-2" style={{ borderBottom: "1px solid var(--border)" }}>
                  <div>
                    <p className="text-sm" style={{ color: "var(--text)" }}>{log.detail}</p>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>by {log.userName}</p>
                  </div>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              ))}
              {auditLogs.length === 0 && <p className="text-sm" style={{ color: "var(--muted)" }}>No activity yet</p>}
            </div>
          </div>
        </motion.div>
      )}

      {/* USERS TAB */}
      {activeTab === "Users" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="flex justify-between items-center mb-5">
            <p className="text-sm" style={{ color: "var(--muted)" }}>{users.length} users registered</p>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowCreateUser(true)}
              className="px-4 py-2 rounded-xl text-sm font-semibold"
              style={{ background: "var(--accent)", color: "#fff" }}
            >
              + New User
            </motion.button>
          </div>

          <div className="space-y-3">
            {users.map((user, i) => (
              <motion.div
                key={user.id}
                layout
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card p-4 flex items-center gap-4"
                style={{ opacity: user.active ? 1 : 0.5 }}
              >
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                  style={{ background: user.avatarColor || avatarColors[i % avatarColors.length] }}>
                  {user.avatar}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-sm" style={{ color: "var(--text)" }}>{user.name}</p>
                    {user.id === currentUser?.id && (
                      <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: "rgba(249,115,22,0.15)", color: "var(--accent)" }}>You</span>
                    )}
                    {!user.active && (
                      <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: "rgba(244,63,94,0.12)", color: "#f43f5e" }}>Inactive</span>
                    )}
                  </div>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>{user.email} · Since {user.createdAt}</p>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  <select
                    className="status-select"
                    value={user.role}
                    disabled={user.id === currentUser?.id || actionLoading === user.id + "_role"}
                    onChange={(e) => handleRoleChange(user.id, e.target.value)}
                    style={{
                      background: user.role === "admin" ? "rgba(249,115,22,0.15)" : "rgba(139,92,246,0.15)",
                      color: user.role === "admin" ? "var(--accent)" : "#a78bfa",
                      border: "none", padding: "4px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
                    }}
                  >
                    <option value="admin">👑 Admin</option>
                    <option value="user">👤 User</option>
                  </select>

                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    disabled={user.id === currentUser?.id || actionLoading === user.id + "_toggle"}
                    onClick={() => handleToggle(user.id)}
                    className="text-xs px-3 py-1.5 rounded-lg font-medium"
                    style={{
                      background: user.active ? "rgba(34,197,94,0.12)" : "rgba(107,114,128,0.12)",
                      color: user.active ? "#22c55e" : "var(--muted)",
                    }}
                  >
                    {actionLoading === user.id + "_toggle" ? "..." : user.active ? "Active" : "Inactive"}
                  </motion.button>

                  {user.id !== currentUser?.id && (
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleDelete(user.id)}
                      disabled={actionLoading === user.id + "_delete"}
                      className="text-red-500 opacity-40 hover:opacity-100 text-sm"
                    >
                      ✕
                    </motion.button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Create User Modal */}
          <AnimatePresence>
            {showCreateUser && (
              <motion.div
                className="fixed inset-0 flex items-center justify-center z-50 p-4"
                style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)" }}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={(e) => e.target === e.currentTarget && setShowCreateUser(false)}
              >
                <motion.div
                  className="w-full max-w-md p-8 rounded-2xl"
                  style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "0 24px 80px rgba(0,0,0,0.6)" }}
                  initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                >
                  <h3 className="font-display text-xl font-bold mb-6" style={{ color: "var(--text)" }}>Create New User</h3>
                  <div className="space-y-3">
                    <input type="text" placeholder="Full name *" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} />
                    <input type="email" placeholder="Email address *" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} />
                    <input type="password" placeholder="Password *" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} />
                    <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
                      <option value="user">👤 User</option>
                      <option value="admin">👑 Admin</option>
                    </select>
                    <AnimatePresence>
                      {createError && (
                        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm px-3 py-2 rounded-lg"
                          style={{ background: "rgba(244,63,94,0.12)", color: "#f43f5e" }}>
                          ⚠️ {createError}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button onClick={() => setShowCreateUser(false)} className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
                      style={{ background: "var(--surface2)", color: "var(--muted)" }}>Cancel</button>
                    <motion.button onClick={handleCreateUser} disabled={creating} whileTap={{ scale: 0.97 }}
                      className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
                      style={{ background: "var(--accent)", color: "#fff" }}>
                      {creating ? "Creating..." : "Create User"}
                    </motion.button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* TEAMS TAB */}
      {activeTab === "Teams" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="grid grid-cols-2 gap-4">
            {teams.map((team, i) => {
              const done = team.tasks.filter(t => t.status === "Completed").length;
              const inProg = team.tasks.filter(t => t.status === "In Progress").length;
              const todo = team.tasks.filter(t => t.status === "To Do").length;
              return (
                <motion.div key={team.id} className="card p-5"
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                      style={{ background: team.color || "var(--accent)" }}>
                      {team.name.slice(0,2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold" style={{ color: "var(--text)" }}>{team.name}</p>
                      <p className="text-xs" style={{ color: "var(--muted)" }}>{team.members.length} members</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {[["To Do", todo, "#eab308"], ["In Progress", inProg, "#3b82f6"], ["Done", done, "#22c55e"]].map(([label, val, color]) => (
                      <div key={label} className="text-center p-2 rounded-lg" style={{ background: "var(--surface2)" }}>
                        <p className="font-bold text-lg" style={{ color }}>{val}</p>
                        <p className="text-xs" style={{ color: "var(--muted)" }}>{label}</p>
                      </div>
                    ))}
                  </div>
                  <div>
                    <p className="text-xs font-semibold mb-2" style={{ color: "var(--muted)" }}>Members</p>
                    <div className="flex flex-wrap gap-1">
                      {team.members.map((m, mi) => (
                        <span key={m.id} className="text-xs px-2 py-1 rounded-full" style={{ background: `${avatarColors[mi % avatarColors.length]}22`, color: avatarColors[mi % avatarColors.length] }}>
                          {m.name}
                        </span>
                      ))}
                      {team.members.length === 0 && <span className="text-xs" style={{ color: "var(--muted)" }}>No members</span>}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* AUDIT LOG TAB */}
      {activeTab === "Audit Log" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="card p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-lg font-bold" style={{ color: "var(--text)" }}>Audit Log</h3>
              <span className="text-xs px-2 py-1 rounded-full" style={{ background: "var(--surface2)", color: "var(--muted)" }}>
                {auditLogs.length} entries
              </span>
            </div>
            <div className="space-y-2">
              {auditLogs.map((log) => {
                const actionColors = {
                  logout: "#6b7280", login: "#22c55e", create_user: "#3b82f6",
                  role_change: "#f97316", activate_user: "#22c55e", deactivate_user: "#f43f5e",
                  delete_user: "#f43f5e",
                };
                const color = actionColors[log.action] || "var(--muted)";
                return (
                  <motion.div
                    key={log.id}
                    layout
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-start gap-3 py-3 px-4 rounded-xl"
                    style={{ background: "var(--surface2)" }}
                  >
                    <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: color }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm" style={{ color: "var(--text)" }}>{log.detail}</p>
                      <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>by {log.userName}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs" style={{ color: "var(--muted)" }}>{new Date(log.timestamp).toLocaleDateString()}</p>
                      <p className="text-xs" style={{ color: "var(--muted)" }}>{new Date(log.timestamp).toLocaleTimeString()}</p>
                    </div>
                  </motion.div>
                );
              })}
              {auditLogs.length === 0 && (
                <div className="text-center py-12" style={{ color: "var(--muted)" }}>
                  <p className="text-3xl mb-2">📋</p>
                  <p className="text-sm">No audit logs yet</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
