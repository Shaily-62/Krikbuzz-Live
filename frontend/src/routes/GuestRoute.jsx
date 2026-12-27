import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function GuestRoute() {
  const { user, loading, getRoleHome } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1220]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-[#B7F34A]" />
      </div>
    );
  }

  if (user) {
    return <Navigate to={getRoleHome(user)} replace />;
  }

  return <Outlet />;
}
