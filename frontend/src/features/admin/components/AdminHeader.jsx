import { Menu, ShieldCheck } from "lucide-react";
import { useLocation } from "react-router-dom";

const pageTitles = {
  "/admin": "Overview",
  "/admin/matches": "Match Management",
  "/admin/live": "Live Monitor",
  "/admin/ai": "AI Activity",
};

export default function AdminHeader({ onMenuClick, user }) {
  const location = useLocation();
  const title = pageTitles[location.pathname] || "Admin";

  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-white/10 bg-[#0B1220]/90 px-5 backdrop-blur-xl md:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <div>
          <h2 className="text-lg font-bold text-white">{title}</h2>
          <p className="hidden text-xs text-slate-400 sm:block">
            Krikbuzz Live / Admin
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-white">
            {user?.name || "Administrator"}
          </p>
          <p className="text-xs text-slate-400">Admin</p>
        </div>

        <div className="rounded-full border border-[#B7F34A]/30 bg-[#B7F34A]/10 p-2 text-[#B7F34A]">
          <ShieldCheck size={20} />
        </div>
      </div>
    </header>
  );
}