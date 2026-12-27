import { useLocation } from "react-router-dom";
import { Construction } from "lucide-react";

const pageInfo = {
  "/admin/matches": {
    title: "Match Management",
    description: "Manage and control available cricket matches.",
  },
  "/admin/live": {
    title: "Live Monitor",
    description: "Monitor live match activity and connected viewers.",
  },
  "/admin/ai": {
    title: "AI Activity",
    description: "Monitor AI commentary and match insight activity.",
  },
};

export default function AdminPlaceholder() {
  const location = useLocation();
  const page = pageInfo[location.pathname];

  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#151F30]/70 p-8 text-center">
      <div className="mb-4 rounded-2xl bg-[#B7F34A]/10 p-4 text-[#B7F34A]">
        <Construction size={30} />
      </div>

      <h2 className="text-xl font-bold text-white">{page?.title}</h2>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        {page?.description}
      </p>
      <p className="mt-4 text-xs text-slate-500">
        This section will be implemented in the next phase.
      </p>
    </div>
  );
}