import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { loginAdmin } from "../services/adminService";

const AdminAuthContext = createContext(null);
const STORAGE_KEY = "careerai:admin-session";

function readSession() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.email || parsed.role !== "admin") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(readSession);

  const login = useCallback(async (credentials) => {
    const session = await loginAdmin(credentials);
    const safeSession = { ...session, role: "admin" };
    setAdmin(safeSession);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safeSession));
    } catch {
      /* storage may be unavailable */
    }
    return safeSession;
  }, []);

  const logout = useCallback(() => {
    setAdmin(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage may be unavailable */
    }
  }, []);

  const value = useMemo(
    () => ({
      admin,
      isAuthenticated: Boolean(admin),
      isAdmin: admin?.role === "admin",
      login,
      logout,
    }),
    [admin, login, logout]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  return context;
}
