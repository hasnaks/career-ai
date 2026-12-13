import { Navigate, useLocation } from "react-router-dom";
import { useStudentAuth } from "../context/StudentAuthContext";

/**
 * Frontend navigation guard only. The Express API must also check the student
 * session before it returns any private data.
 */
export default function RequireStudent({ children }) {
  const { isAuthenticated, isStudent } = useStudentAuth();
  const location = useLocation();

  if (!isAuthenticated || !isStudent) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
