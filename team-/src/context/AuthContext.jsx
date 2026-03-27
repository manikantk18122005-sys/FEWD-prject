import { createContext, useState, useEffect, useContext } from "react";

/* ✅ FIX: define first, export later */
const AuthContext = createContext();

/* Local storage helper */
const storage = {
  async load(key) {
    await new Promise((r) => setTimeout(r, 300));
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : null;
  },
  async save(key, data) {
    await new Promise((r) => setTimeout(r, 100));
    
  },
};

/* ✅ YOUR CUSTOM USERS */
const DEFAULT_USERS = [
  {
    id: 1,
    name: "Manikant",
    email: "manikant@gmail.com",
    password: "admin123",
    role: "admin",
    avatar: "M",
    avatarColor: "#f97316",
    createdAt: "2026-01-01",
    active: true,
  },
  {
    id: 2,
    name: "Srivatsh",
    email: "srivatsh@gmail.com",
    password: "user1",
    role: "user",
    avatar: "S",
    avatarColor: "#8b5cf6",
    createdAt: "2026-01-05",
    active: true,
  },
  {
    id: 3,
    name: "Shivam",
    email: "shivam@gmail.com",
    password: "user2",
    role: "user",
    avatar: "S",
    avatarColor: "#06b6d4",
    createdAt: "2026-01-10",
    active: true,
  },
];

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsersState] = useState([]);
  const [authLoading, setAuthLoading] = useState(true);
  const [auditLogs, setAuditLogsState] = useState([]);

  useEffect(() => {
    const init = async () => {
      try {
        setAuthLoading(true);

        const [savedUsers, savedSession, savedLogs] = await Promise.all([
          storage.load("tf_users"),
          storage.load("tf_session"),
          storage.load("tf_audit"),
        ]);

        const initialUsers = savedUsers ?? DEFAULT_USERS;

        setUsersState(initialUsers);
        setAuditLogsState(savedLogs ?? []);

        if (savedSession) {
          const user = initialUsers.find(
            (u) => u.id === savedSession.id && u.active
          );
          if (user) setCurrentUser(user);
        }
      } catch (err) {
        console.error("Auth init failed:", err);
        setUsersState(DEFAULT_USERS);
      } finally {
        setAuthLoading(false);
      }
    };

    init();
  }, []);

  const addAuditLog = async (action, detail) => {
    const log = {
      id: Date.now(),
      action,
      detail,
      timestamp: new Date().toISOString(),
      userId: currentUser?.id,
      userName: currentUser?.name,
    };

    setAuditLogsState((prev) => {
      const next = [log, ...prev].slice(0, 100);
      storage.save("tf_audit", next);
      return next;
    });
  };

  /* 🔐 LOGIN */
  const login = async (email, password) => {
    await new Promise((r) => setTimeout(r, 600));

    const user = users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.password === password &&
        u.active
    );

    if (!user) throw new Error("Invalid email or password");

    setCurrentUser(user);
    await storage.save("tf_session", { id: user.id });

    return user;
  };

  /* 🚪 LOGOUT */
  const logout = async () => {
    await addAuditLog("logout", `${currentUser?.name} logged out`);
    setCurrentUser(null);
    localStorage.removeItem("tf_session");
  };

  /* 🔄 UPDATE USERS */
  const setUsers = (updater) => {
    setUsersState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      storage.save("tf_users", next);
      return next;
    });
  };

  /* ➕ CREATE USER */
  const createUser = async (userData) => {
    const newUser = {
      id: Date.now(),
      avatar: userData.name.slice(0, 2).toUpperCase(),
      avatarColor: [
        "#f97316",
        "#8b5cf6",
        "#06b6d4",
        "#10b981",
        "#f43f5e",
        "#eab308",
      ][Math.floor(Math.random() * 6)],
      createdAt: new Date().toISOString().split("T")[0],
      active: true,
      role: "user",
      ...userData,
    };

    setUsers((prev) => [...prev, newUser]);

    await addAuditLog(
      "create_user",
      `Created user: ${newUser.name} (${newUser.role})`
    );

    return newUser;
  };

  /* 👑 CHANGE ROLE */
  const updateUserRole = async (userId, role) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role } : u))
    );

    const target = users.find((u) => u.id === userId);

    await addAuditLog(
      "role_change",
      `Changed ${target?.name}'s role to ${role}`
    );
  };

  /* 🔁 ACTIVATE / DEACTIVATE */
  const toggleUserActive = async (userId) => {
    let targetName = "";
    let newState = false;

    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          targetName = u.name;
          newState = !u.active;
          return { ...u, active: !u.active };
        }
        return u;
      })
    );

    await addAuditLog(
      newState ? "activate_user" : "deactivate_user",
      `${newState ? "Activated" : "Deactivated"} user: ${targetName}`
    );
  };

  /* ❌ DELETE USER */
  const deleteUser = async (userId) => {
    const target = users.find((u) => u.id === userId);

    setUsers((prev) => prev.filter((u) => u.id !== userId));

    await addAuditLog("delete_user", `Deleted user: ${target?.name}`);
  };

  /* 🧑 UPDATE PROFILE */
  const updateProfile = async (updates) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id ? { ...u, ...updates } : u
      )
    );

    setCurrentUser((prev) => ({ ...prev, ...updates }));

    await storage.save("tf_session", { id: currentUser.id });
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        users,
        authLoading,
        auditLogs,
        login,
        logout,
        createUser,
        updateUserRole,
        toggleUserActive,
        deleteUser,
        updateProfile,
        addAuditLog,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

/* ✅ EXPORTS (fixed for Vite Fast Refresh) */
export { AuthContext };
export const useAuth = () => useContext(AuthContext);