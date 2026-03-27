import { useContext, useState } from "react";
import { TeamContext } from "../context/TeamContext";
import { motion, AnimatePresence } from "framer-motion";

export default function TeamMembers() {
  const { selectedTeam, addMember, deleteMember } = useContext(TeamContext);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [adding, setAdding] = useState(false);

  if (!selectedTeam) {
    return (
      <div className="card p-6 flex flex-col items-center justify-center" style={{ minHeight: 300 }}>
        <p className="text-4xl mb-3">👈</p>
        <p style={{ color: "var(--muted)" }} className="text-sm">
          Select a team to view members
        </p>
      </div>
    );
  }

  const handleAdd = async () => {
    if (!name.trim() || !email.trim()) return;
    setAdding(true);
    try {
      await addMember(selectedTeam.id, { name: name.trim(), email: email.trim() });
      setName("");
      setEmail("");
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (memberId) => {
    await deleteMember(selectedTeam.id, memberId);
  };

  const avatarColors = ["#f97316","#8b5cf6","#06b6d4","#10b981","#f43f5e","#eab308"];

  return (
    <div className="card p-6">
      <div className="flex items-center gap-3 mb-6">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
          style={{ background: selectedTeam.color || "var(--accent)" }}
        >
          {selectedTeam.name.slice(0, 2).toUpperCase()}
        </div>
        <h2 className="font-display text-xl font-bold" style={{ color: "var(--text)" }}>
          {selectedTeam.name}
        </h2>
      </div>

      {/* Add member */}
      <div className="space-y-2 mb-4">
        <input type="text" placeholder="Member name" value={name} onChange={(e) => setName(e.target.value)} />
        <input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()} />
      </div>
      <motion.button
        onClick={handleAdd}
        disabled={adding}
        whileTap={{ scale: 0.95 }}
        className="w-full py-2 rounded-xl text-sm font-semibold mb-6"
        style={{ background: "var(--accent)", color: "#fff" }}
      >
        {adding ? "Adding..." : "+ Add Member"}
      </motion.button>

      {/* Members */}
      <div className="space-y-2">
        <AnimatePresence>
          {selectedTeam.members.map((m, i) => (
            <motion.div
              key={m.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex items-center gap-3 p-3 rounded-xl"
              style={{ background: "var(--surface2)" }}
            >
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                style={{ background: avatarColors[i % avatarColors.length] }}
              >
                {m.avatar || m.name.slice(0,2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate" style={{ color: "var(--text)" }}>
                  {m.name}
                </p>
                <p className="text-xs truncate" style={{ color: "var(--muted)" }}>
                  {m.email}
                </p>
              </div>
              <motion.button
                onClick={() => handleDelete(m.id)}
                whileHover={{ scale: 1.2 }}
                className="text-red-500 opacity-40 hover:opacity-100 text-sm"
              >
                ✕
              </motion.button>
            </motion.div>
          ))}
        </AnimatePresence>

        {selectedTeam.members.length === 0 && (
          <div className="text-center py-8" style={{ color: "var(--muted)" }}>
            <p className="text-2xl mb-2">👤</p>
            <p className="text-xs">No members yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
