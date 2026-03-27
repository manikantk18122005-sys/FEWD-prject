import { useContext, useState } from "react";
import { TeamContext } from "../context/TeamContext";
import { motion, AnimatePresence } from "framer-motion";

export default function TeamList() {
  const { teams, selectedTeamId, setSelectedTeamId, addTeam, deleteTeam } =
    useContext(TeamContext);
  const [newTeamName, setNewTeamName] = useState("");
  const [adding, setAdding] = useState(false);

  const handleAddTeam = async () => {
    if (!newTeamName.trim()) return;
    setAdding(true);
    try {
      await addTeam(newTeamName.trim());
      setNewTeamName("");
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    await deleteTeam(id);
  };

  return (
    <div className="card p-6">
      <h2 className="font-display text-xl font-bold mb-6" style={{ color: "var(--text)" }}>
        Your Teams
      </h2>

      {/* Add team input */}
      <div className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="New team name..."
          value={newTeamName}
          onChange={(e) => setNewTeamName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAddTeam()}
        />
        <motion.button
          onClick={handleAddTeam}
          disabled={adding}
          whileTap={{ scale: 0.95 }}
          className="px-4 py-2 rounded-xl font-semibold text-sm whitespace-nowrap"
          style={{ background: "var(--accent)", color: "#fff", minWidth: 72 }}
        >
          {adding ? "..." : "Add"}
        </motion.button>
      </div>

      {/* Team list */}
      <div className="space-y-2">
        <AnimatePresence>
          {teams.map((team) => (
            <motion.div
              key={team.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              onClick={() => setSelectedTeamId(team.id)}
              className="flex items-center gap-3 p-4 rounded-xl cursor-pointer transition-all"
              style={{
                background:
                  selectedTeamId === team.id
                    ? "rgba(249,115,22,0.1)"
                    : "var(--surface2)",
                border:
                  selectedTeamId === team.id
                    ? "1px solid rgba(249,115,22,0.4)"
                    : "1px solid transparent",
              }}
              whileHover={{ x: 3 }}
            >
              {/* Color dot */}
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                style={{ background: team.color || "var(--accent)" }}
              >
                {team.name.slice(0, 2).toUpperCase()}
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate" style={{ color: "var(--text)" }}>
                  {team.name}
                </p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>
                  {team.members.length} members · {team.tasks.length} tasks
                </p>
              </div>

              <motion.button
                onClick={(e) => handleDelete(e, team.id)}
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
                className="text-red-500 opacity-40 hover:opacity-100 transition-opacity text-sm"
              >
                ✕
              </motion.button>
            </motion.div>
          ))}
        </AnimatePresence>

        {teams.length === 0 && (
          <div className="text-center py-10" style={{ color: "var(--muted)" }}>
            <p className="text-3xl mb-2">🏗️</p>
            <p className="text-sm">No teams yet. Create one above!</p>
          </div>
        )}
      </div>
    </div>
  );
}
