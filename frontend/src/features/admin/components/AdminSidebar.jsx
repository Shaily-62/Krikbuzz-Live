import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Radio,
  Activity,
  BrainCircuit,
  ShieldCheck,
} from "lucide-react";

const navigation = [
  { name: "Overview", path: "/admin", icon: LayoutDashboard, end: true },
  { name: "Matches", path: "/admin/matches", icon: Radio },
  { name: "Live Monitor", path: "/admin/live", icon: Activity },
  { name: "AI Activity", path: "/admin/ai", icon: BrainCircuit },
];

export default function AdminSidebar({ onNavigate }) {
  return (
    <aside className="flex h-full w-64 flex-col border-r border-white/10 bg-[#111B2B] p-5">
      <div className="mb-10 flex items-center gap-3">
        <div className="rounded-xl bg-[#B7F34A] p-2 text-[#0B1220]">
          <ShieldCheck size={22} />
        </div>

        <div>
          <h1 className="text-lg font-bold text-white">Krikbuzz</h1>
          <p className="text-xs text-slate-400">Admin Control Room</p>
        </div>
      </div>

      <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
        Workspace
      </p>

      <nav className="flex flex-col gap-2">
        {navigation.map(({ name, path, icon: Icon, end }) => (
          <NavLink
            key={path}
            to={path}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-[#B7F34A] text-[#0B1220]"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`
            }
          >
            <Icon size={18} />
            {name}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto rounded-xl border border-white/10 bg-white/5 p-4">
        <p className="text-sm font-semibold text-white">Administrator</p>
        <p className="mt-1 text-xs text-slate-400">
          Manage your cricket platform
        </p>
      </div>
    </aside>
  );
}
