import { createContext, useState, useEffect, useCallback } from "react";

export const TeamContext = createContext();

const storage = {
  async load(key) {
    await new Promise((r) => setTimeout(r, 600));
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : null;
  },
  async save(key, data) {
    await new Promise((r) => setTimeout(r, 150));
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  },
};

const DEFAULT_TEAMS = [
  {
    id: 1,
    name: "Cricket Team",
    color: "#f97316",
    members: [{ id: 1, name: "Mohith", email: "mohith@gmail.com", avatar: "MO" }],
    tasks: [
      {
        id: 1,
        title: "Practice at 5 p.m",
        description: "Prepare for upcoming cricket tournament",
        status: "To Do",
        assignee: "",
        dueDate: "2026-02-13",
        priority: "High",
      },
    ],
  },
];

export const TeamProvider = ({ children }) => {
  const [teams, setTeamsState] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const initTeams = async () => {
      try {
        setLoading(true);
        const saved = await storage.load("teams");
        const initialTeams = saved ?? DEFAULT_TEAMS;
        setTeamsState(initialTeams);
        setSelectedTeamId(initialTeams[0]?.id ?? null);
      } catch (err) {
        console.error("Failed to load teams:", err);
        setTeamsState(DEFAULT_TEAMS);
        setSelectedTeamId(DEFAULT_TEAMS[0]?.id);
      } finally {
        setLoading(false);
      }
    };
    initTeams();
  }, []);

  const persistTeams = useCallback(async (next) => {
    setSaving(true);
    try {
      await storage.save("teams", next);
    } catch (err) {
      console.error("Save failed:", err);
    } finally {
      setSaving(false);
    }
  }, []);

  const setTeams = useCallback((updater) => {
    setTeamsState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      persistTeams(next);
      return next;
    });
  }, [persistTeams]);

  const notify = (message, type = "success") => {
    setNotification({ message, type, id: Date.now() });
    setTimeout(() => setNotification(null), 3000);
  };

  const addTask = async (teamId, taskData) => {
    const newTask = { id: Date.now(), status: "To Do", priority: "Medium", assignee: "", ...taskData };
    setTeams((prev) =>
      prev.map((t) =>
        t.id === teamId ? { ...t, tasks: [...t.tasks, newTask] } : t
      )
    );
    notify("Task created successfully");
    return newTask;
  };

  const deleteTask = async (teamId, taskId) => {
    setTeams((prev) =>
      prev.map((t) =>
        t.id === teamId ? { ...t, tasks: t.tasks.filter((tk) => tk.id !== taskId) } : t
      )
    );
    notify("Task deleted");
  };

  const updateTaskStatus = async (teamId, taskId, status) => {
    setTeams((prev) =>
      prev.map((t) =>
        t.id === teamId
          ? { ...t, tasks: t.tasks.map((tk) => (tk.id === taskId ? { ...tk, status } : tk)) }
          : t
      )
    );
  };

  const addTeam = async (name) => {
    const colors = ["#f97316", "#8b5cf6", "#06b6d4", "#10b981", "#f43f5e", "#eab308"];
    const newTeam = {
      id: Date.now(),
      name,
      color: colors[Math.floor(Math.random() * colors.length)],
      members: [],
      tasks: [],
    };
    setTeams((prev) => [...prev, newTeam]);
    notify("Team created!");
    return newTeam;
  };

  const deleteTeam = async (id) => {
    setTeams((prev) => prev.filter((t) => t.id !== id));
    if (selectedTeamId === id) {
      setSelectedTeamId(teams.find((t) => t.id !== id)?.id ?? null);
    }
    notify("Team removed");
  };

  const addMember = async (teamId, memberData) => {
    const newMember = {
      id: Date.now(),
      avatar: memberData.name.slice(0, 2).toUpperCase(),
      ...memberData,
    };
    setTeams((prev) =>
      prev.map((t) =>
        t.id === teamId ? { ...t, members: [...t.members, newMember] } : t
      )
    );
    notify("Member added");
    return newMember;
  };

  const deleteMember = async (teamId, memberId) => {
    setTeams((prev) =>
      prev.map((t) =>
        t.id === teamId ? { ...t, members: t.members.filter((m) => m.id !== memberId) } : t
      )
    );
    notify("Member removed");
  };

  const selectedTeam = teams.find((t) => t.id === selectedTeamId);

  return (
    <TeamContext.Provider
      value={{
        teams, setTeams,
        selectedTeam, selectedTeamId, setSelectedTeamId,
        loading, saving,
        notification,
        addTask, deleteTask, updateTaskStatus,
        addTeam, deleteTeam,
        addMember, deleteMember,
      }}
    >
      {children}
    </TeamContext.Provider>
  );
};
