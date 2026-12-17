import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { user, loading } = useAuth();

//   const byPass =
//     import.meta.env.DEV && import.meta.env.VITE_BYPASS_AUTH === "true";

//   if (byPass) return <>{children}</>;

  if (loading) return null; // or a spinner
  if (!user) return <Navigate to="/login" replace />;

  return <>{children}</>;
};

export default ProtectedRoute;
