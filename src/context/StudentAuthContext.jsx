import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { loginStudent } from "../services/authService";

const StudentAuthContext = createContext(null);
const STORAGE_KEY = "careerai:student-session";

function readSession() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.email || parsed.role !== "student") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function StudentAuthProvider({ children }) {
  const [student, setStudent] = useState(readSession);

  const login = useCallback(async (credentials) => {
    const session = await loginStudent(credentials);
    const safeSession = { ...session, role: "student" };
    setStudent(safeSession);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safeSession));
    } catch {
      /* storage may be unavailable */
    }
    return safeSession;
  }, []);

  const logout = useCallback(() => {
    setStudent(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage may be unavailable */
    }
  }, []);

  const value = useMemo(
    () => ({
      student,
      isAuthenticated: Boolean(student),
      isStudent: student?.role === "student",
      login,
      logout,
    }),
    [student, login, logout]
  );

  return <StudentAuthContext.Provider value={value}>{children}</StudentAuthContext.Provider>;
}

export function useStudentAuth() {
  const context = useContext(StudentAuthContext);
  if (!context) throw new Error("useStudentAuth must be used inside StudentAuthProvider");
  return context;
}
