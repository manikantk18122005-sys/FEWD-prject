import { useContext, useState } from "react";
import { TeamContext } from "../context/TeamContext";
import { motion, AnimatePresence } from "framer-motion";

const STATUS_CONFIG = {
  "To Do":       { color: "#eab308", bg: "rgba(234,179,8,0.12)",  bar: 15 },
  "In Progress": { color: "#3b82f6", bg: "rgba(59,130,246,0.12)", bar: 55 },
  "Completed":   { color: "#22c55e", bg: "rgba(34,197,94,0.12)",  bar: 100 },
};

const PRIORITY_CONFIG = {
  High:   { color: "#f43f5e" },
  Medium: { color: "#eab308" },
  Low:    { color: "#22c55e" },
};

export default function TaskTable() {
  const { selectedTeam, addTask, deleteTask, updateTaskStatus } = useContext(TeamContext);
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [creating, setCreating] = useState(false);

  if (!selectedTeam) return null;

  const handleCreate = async () => {
    if (!title.trim() || !dueDate) return;
    setCreating(true);
    try {
      await addTask(selectedTeam.id, { title: title.trim(), description, dueDate, priority });
      setTitle(""); setDescription(""); setDueDate(""); setPriority("Medium");
      setIsOpen(false);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (taskId) => {
    await deleteTask(selectedTeam.id, taskId);
  };

  const handleStatus = async (taskId, status) => {
    await updateTaskStatus(selectedTeam.id, taskId, status);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-display text-2xl font-bold" style={{ color: "var(--text)" }}>
          Task Management
        </h3>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(true)}
          className="px-5 py-2.5 rounded-xl font-semibold text-sm glow-orange"
          style={{ background: "var(--accent)", color: "#fff" }}
        >
          + New Task
        </motion.button>
      </div>

      <div className="space-y-3">
        <AnimatePresence>
          {selectedTeam.tasks.map((task) => {
            const sc = STATUS_CONFIG[task.status] || STATUS_CONFIG["To Do"];
            const pc = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.Medium;
            return (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="card p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold" style={{ color: "var(--text)" }}>
                        {task.title}
                      </h4>
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{ color: pc.color, background: `${pc.color}22` }}
                      >
                        {task.priority || "Medium"}
                      </span>
                    </div>
                    {task.description && (
                      <p className="text-sm mb-1 truncate" style={{ color: "var(--muted)" }}>
                        {task.description}
                      </p>
                    )}
                    <p className="text-xs" style={{ color: "var(--muted)" }}>
                      Due: {task.dueDate}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <select
                      className="status-select"
                      value={task.status}
                      onChange={(e) => handleStatus(task.id, e.target.value)}
                      style={{
                        background: sc.bg,
                        color: sc.color,
                        border: `1px solid ${sc.color}44`,
                      }}
                    >
                      <option>To Do</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                    </select>

                    <motion.button
                      whileHover={{ scale: 1.2 }}
                      onClick={() => handleDelete(task.id)}
                      className="opacity-40 hover:opacity-100 text-red-500 text-sm"
                    >
                      ✕
                    </motion.button>
                  </div>
                </div>

                {/* Progress bar */}
                <div
                  className="mt-4 h-1 rounded-full overflow-hidden"
                  style={{ background: "var(--surface2)" }}
                >
                  <motion.div
                    className="h-1 rounded-full"
                    style={{ background: sc.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${sc.bar}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  />
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {selectedTeam.tasks.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
            style={{ color: "var(--muted)" }}
          >
            <p className="text-4xl mb-3">🚀</p>
            <p>No tasks yet. Create your first task!</p>
          </motion.div>
        )}
      </div>

      {/* Create Task Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => e.target === e.currentTarget && setIsOpen(false)}
          >
            <motion.div
              className="w-full max-w-md p-8 rounded-2xl"
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
              }}
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
            >
              <h3 className="font-display text-xl font-bold mb-6" style={{ color: "var(--text)" }}>
                Create New Task
              </h3>

              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Task title *"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  autoFocus
                />
                <textarea
                  placeholder="Description (optional)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  style={{ resize: "none" }}
                />
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs mb-1" style={{ color: "var(--muted)" }}>Due Date *</label>
                    <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs mb-1" style={{ color: "var(--muted)" }}>Priority</label>
                    <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                      <option>High</option>
                      <option>Medium</option>
                      <option>Low</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setIsOpen(false)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
                  style={{ background: "var(--surface2)", color: "var(--muted)" }}
                >
                  Cancel
                </button>
                <motion.button
                  onClick={handleCreate}
                  disabled={creating}
                  whileTap={{ scale: 0.97 }}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
                  style={{ background: "var(--accent)", color: "#fff" }}
                >
                  {creating ? "Creating..." : "Create Task"}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
