import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { X, LogOut } from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

export default function AdminLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#0B1220] text-white">
      <div className="flex min-h-screen">
        {/* Desktop sidebar */}
        <div className="hidden lg:block">
          <AdminSidebar />
        </div>

        {/* Mobile sidebar */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              className="absolute inset-0 bg-black/70"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation"
            />

            <div className="relative h-full w-72">
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="absolute right-3 top-4 z-10 rounded-lg p-2 text-white hover:bg-white/10"
                aria-label="Close menu"
              >
                <X size={20} />
              </button>

              <AdminSidebar onNavigate={() => setMobileMenuOpen(false)} />
            </div>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <AdminHeader
            onMenuClick={() => setMobileMenuOpen(true)}
            user={user}
          />

          <main className="flex-1 p-5 pb-24 md:p-8">
            <Outlet />
          </main>

          <div className="fixed bottom-4 right-4 z-30">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#151F30] px-4 py-3 text-sm font-medium text-slate-300 shadow-xl transition hover:border-red-400/40 hover:text-red-400"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}