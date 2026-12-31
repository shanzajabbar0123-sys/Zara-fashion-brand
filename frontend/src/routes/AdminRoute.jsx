import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const AdminRoute = ({ children }) => {
  const { user, userRole, loading } = useAuth();
  if (loading) return <div className="p-20 text-center tracking-widest text-xs uppercase">Verifying Access...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return userRole === "admin" ? children : <Navigate to="/" replace />;
};

export default AdminRoute;