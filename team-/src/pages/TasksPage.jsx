import { useContext } from "react";
import { TeamContext } from "../context/TeamContext";
import TaskTable from "../components/TaskTable";
import { motion } from "framer-motion";

export default function TasksPage() {
  const { selectedTeam } = useContext(TeamContext);

  if (!selectedTeam) {
    return (
      <div className="flex flex-col items-center justify-center py-20" style={{ color: "var(--muted)" }}>
        <p className="text-5xl mb-4">✅</p>
        <p>Select a team from the Teams page first</p>
      </div>
    );
  }

  const total = selectedTeam.tasks.length;
  const completed = selectedTeam.tasks.filter((t) => t.status === "Completed").length;
  const inProgress = selectedTeam.tasks.filter((t) => t.status === "In Progress").length;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  const stats = [
    { label: "Total Tasks", value: total, color: "var(--accent)", icon: "📊" },
    { label: "In Progress", value: inProgress, color: "#3b82f6", icon: "⚡" },
    { label: "Completed", value: completed, color: "#22c55e", icon: "✅" },
    { label: "Progress", value: `${progress}%`, color: "#a855f7", icon: "📈" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h2 className="font-display text-3xl font-bold" style={{ color: "var(--text)" }}>
          {selectedTeam.name}
        </h2>
        <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
          Task Dashboard
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="card p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-lg">{s.icon}</span>
              <div
                className="w-2 h-2 rounded-full"
                style={{ background: s.color }}
              />
            </div>
            <p className="text-2xl font-display font-bold" style={{ color: s.color }}>
              {s.value}
            </p>
            <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
              {s.label}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Overall progress bar */}
      {total > 0 && (
        <div className="card p-5 mb-8">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>
              Overall Progress
            </span>
            <span className="text-sm font-bold" style={{ color: "#a855f7" }}>
              {progress}%
            </span>
          </div>
          <div
            className="h-2 rounded-full overflow-hidden"
            style={{ background: "var(--surface2)" }}
          >
            <motion.div
              className="h-2 rounded-full"
              style={{ background: "linear-gradient(90deg, var(--accent), #a855f7)" }}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
        </div>
      )}

      <TaskTable />
    </div>
  );
}
