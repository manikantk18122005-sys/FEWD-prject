import { useContext, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { TeamContext } from "../context/TeamContext";
import { motion, AnimatePresence } from "framer-motion";

const STATUS_CONFIG = {
  "To Do":       { color: "#eab308", bg: "rgba(234,179,8,0.12)",  bar: 15 },
  "In Progress": { color: "#3b82f6", bg: "rgba(59,130,246,0.12)", bar: 55 },
  "Completed":   { color: "#22c55e", bg: "rgba(34,197,94,0.12)",  bar: 100 },
};

const TABS = ["My Tasks", "My Teams", "Profile"];

export default function UserDashboard() {
  const { currentUser, updateProfile, addAuditLog } = useAuth();
  const { teams, updateTaskStatus } = useContext(TeamContext);
  const [activeTab, setActiveTab] = useState("My Tasks");
  const [filterStatus, setFilterStatus] = useState("All");
  const [profile, setProfile] = useState({ name: currentUser?.name || "", email: currentUser?.email || "" });
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  // My tasks = all tasks assigned to me OR all tasks across my teams (by membership)
  const myTeams = teams.filter(t => t.members.some(m => m.email === currentUser?.email || m.name === currentUser?.name));
  const allMyTasks = myTeams.flatMap(team =>
    team.tasks.map(task => ({ ...task, teamName: team.name, teamColor: team.color, teamId: team.id }))
  );
  const filteredTasks = filterStatus === "All" ? allMyTasks : allMyTasks.filter(t => t.status === filterStatus);

  const totalTasks = allMyTasks.length;
  const completedTasks = allMyTasks.filter(t => t.status === "Completed").length;
  const inProgressTasks = allMyTasks.filter(t => t.status === "In Progress").length;
  const progress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const handleStatusChange = async (teamId, taskId, status) => {
    await updateTaskStatus(teamId, taskId, status);
    await addAuditLog("task_update", `Updated task status to "${status}"`);
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await updateProfile({ name: profile.name, email: profile.email });
      await addAuditLog("profile_update", `${profile.name} updated their profile`);
      setSaveMsg("Profile saved!");
      setTimeout(() => setSaveMsg(""), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
              style={{ background: currentUser?.avatarColor || "#8b5cf6" }}>
              {currentUser?.avatar}
            </div>
            <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ background: "rgba(139,92,246,0.15)", color: "#a78bfa" }}>
              👤 USER
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold" style={{ color: "var(--text)" }}>My Dashboard</h1>
          <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>Welcome back, {currentUser?.name}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-8 p-1 rounded-xl" style={{ background: "var(--surface)", border: "1px solid var(--border)", width: "fit-content" }}>
        {TABS.map((tab) => (
          <motion.button key={tab} onClick={() => setActiveTab(tab)}
            className="px-4 py-2 rounded-lg text-sm font-medium"
            style={{ background: activeTab === tab ? "#8b5cf6" : "transparent", color: activeTab === tab ? "#fff" : "var(--muted)" }}
            whileTap={{ scale: 0.97 }}>
            {tab}
          </motion.button>
        ))}
      </div>

      {/* MY TASKS TAB */}
      {activeTab === "My Tasks" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {/* Stats row */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[
              { icon: "📋", label: "Total Tasks", value: totalTasks, color: "#f97316" },
              { icon: "⚡", label: "In Progress", value: inProgressTasks, color: "#3b82f6" },
              { icon: "✅", label: "Completed", value: completedTasks, color: "#22c55e" },
              { icon: "📈", label: "Progress", value: `${progress}%`, color: "#8b5cf6" },
            ].map((s, i) => (
              <motion.div key={s.label} className="card p-4"
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-lg">{s.icon}</span>
                  <div className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                </div>
                <p className="font-display text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
                <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>{s.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Progress bar */}
          {totalTasks > 0 && (
            <div className="card p-4 mb-6">
              <div className="flex justify-between mb-2">
                <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>Overall Progress</span>
                <span className="text-sm font-bold" style={{ color: "#8b5cf6" }}>{progress}%</span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--surface2)" }}>
                <motion.div className="h-2 rounded-full"
                  style={{ background: "linear-gradient(90deg, #8b5cf6, #f97316)" }}
                  initial={{ width: 0 }} animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }} />
              </div>
            </div>
          )}

          {/* Filter */}
          <div className="flex gap-2 mb-4">
            {["All", "To Do", "In Progress", "Completed"].map((s) => (
              <button key={s} onClick={() => setFilterStatus(s)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold"
                style={{
                  background: filterStatus === s ? "var(--accent)" : "var(--surface2)",
                  color: filterStatus === s ? "#fff" : "var(--muted)",
                }}>
                {s}
              </button>
            ))}
          </div>

          {/* Task list */}
          <div className="space-y-3">
            <AnimatePresence>
              {filteredTasks.map((task) => {
                const sc = STATUS_CONFIG[task.status] || STATUS_CONFIG["To Do"];
                return (
                  <motion.div key={task.id + task.teamId} layout
                    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -16 }}
                    className="card p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                            style={{ background: `${task.teamColor || "var(--accent)"}22`, color: task.teamColor || "var(--accent)" }}>
                            {task.teamName}
                          </span>
                        </div>
                        <h4 className="font-semibold" style={{ color: "var(--text)" }}>{task.title}</h4>
                        {task.description && <p className="text-sm mt-0.5 truncate" style={{ color: "var(--muted)" }}>{task.description}</p>}
                        {task.dueDate && <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>📅 Due: {task.dueDate}</p>}
                      </div>
                      <select className="status-select" value={task.status}
                        onChange={(e) => handleStatusChange(task.teamId, task.id, e.target.value)}
                        style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.color}44`, padding: "4px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                        <option>To Do</option>
                        <option>In Progress</option>
                        <option>Completed</option>
                      </select>
                    </div>
                    <div className="mt-3 h-1 rounded-full overflow-hidden" style={{ background: "var(--surface2)" }}>
                      <motion.div className="h-1 rounded-full" style={{ background: sc.color }}
                        initial={{ width: 0 }} animate={{ width: `${sc.bar}%` }}
                        transition={{ duration: 0.5, ease: "easeOut" }} />
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {filteredTasks.length === 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="text-center py-16" style={{ color: "var(--muted)" }}>
                <p className="text-4xl mb-3">🎉</p>
                <p>{filterStatus === "All" ? "No tasks assigned to you yet." : `No ${filterStatus} tasks.`}</p>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}

      {/* MY TEAMS TAB */}
      {activeTab === "My Teams" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {myTeams.length === 0 ? (
            <div className="text-center py-16" style={{ color: "var(--muted)" }}>
              <p className="text-4xl mb-3">🏗️</p>
              <p>You haven't been added to any team yet.</p>
              <p className="text-xs mt-1">Ask an admin to add you as a member.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {myTeams.map((team, i) => {
                const done = team.tasks.filter(t => t.status === "Completed").length;
                const pct = team.tasks.length === 0 ? 0 : Math.round((done / team.tasks.length) * 100);
                return (
                  <motion.div key={team.id} className="card p-5"
                    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                        style={{ background: team.color || "var(--accent)" }}>
                        {team.name.slice(0,2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold" style={{ color: "var(--text)" }}>{team.name}</p>
                        <p className="text-xs" style={{ color: "var(--muted)" }}>{team.members.length} members · {team.tasks.length} tasks</p>
                      </div>
                    </div>
                    <div className="flex justify-between mb-1">
                      <span className="text-xs" style={{ color: "var(--muted)" }}>Team progress</span>
                      <span className="text-xs font-bold" style={{ color: team.color || "var(--accent)" }}>{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--surface2)" }}>
                      <motion.div className="h-1.5 rounded-full" style={{ background: team.color || "var(--accent)" }}
                        initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }} />
                    </div>
                    <div className="mt-4 flex flex-wrap gap-1">
                      {team.members.map((m, mi) => (
                        <span key={m.id} className="text-xs px-2 py-0.5 rounded-full"
                          style={{ background: "var(--surface2)", color: "var(--muted)" }}>
                          {m.name === currentUser?.name ? <strong>{m.name} (you)</strong> : m.name}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      )}

      {/* PROFILE TAB */}
      {activeTab === "Profile" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="card p-8 max-w-md">
            <div className="flex flex-col items-center mb-8">
              <div className="w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-3"
                style={{ background: currentUser?.avatarColor || "#8b5cf6" }}>
                {currentUser?.avatar}
              </div>
              <h3 className="font-display text-xl font-bold" style={{ color: "var(--text)" }}>{currentUser?.name}</h3>
              <span className="text-xs px-3 py-1 rounded-full mt-2"
                style={{ background: "rgba(139,92,246,0.15)", color: "#a78bfa" }}>
                👤 User
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--muted)" }}>Display Name</label>
                <input type="text" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--muted)" }}>Email Address</label>
                <input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--muted)" }}>Member Since</label>
                <input type="text" value={currentUser?.createdAt || "—"} readOnly style={{ opacity: 0.5, cursor: "not-allowed" }} />
              </div>
            </div>

            <AnimatePresence>
              {saveMsg && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="text-sm px-3 py-2 rounded-lg mt-4"
                  style={{ background: "rgba(34,197,94,0.12)", color: "#22c55e" }}>
                  ✅ {saveMsg}
                </motion.p>
              )}
            </AnimatePresence>

            <motion.button onClick={handleSaveProfile} disabled={saving} whileTap={{ scale: 0.97 }}
              className="w-full py-3 rounded-xl font-semibold text-sm mt-6"
              style={{ background: "#8b5cf6", color: "#fff" }}>
              {saving ? "Saving..." : "Save Changes"}
            </motion.button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
