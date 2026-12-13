import { Navigate, useLocation } from "react-router-dom";
import { useAdminAuth } from "../context/AdminAuthContext";

/**
 * Frontend navigation guard only. Real authorization must also be enforced by
 * the Express API, because a browser check can always be bypassed.
 */
export default function RequireAdmin({ children }) {
  const { isAuthenticated, isAdmin } = useAdminAuth();
  const location = useLocation();

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
}
