import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import LoadingSkeleton from "./LoadingSkeleton";

export default function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // A user who signs in before the first check answers does not have to wait for it
  if (user) return <Outlet />;
  if (isLoading) return <LoadingSkeleton variant="list" />;
  return <Navigate to="/signin" state={{ from: location }} replace />;
}
