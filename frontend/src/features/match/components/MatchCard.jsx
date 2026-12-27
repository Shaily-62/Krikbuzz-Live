import { MapPin, ChevronRight } from "lucide-react";
import {
  getTeamName,
  getTeamShortName,
  getMatchStatus,
} from "../../../utils/match.utils";

export default function MatchCard({ match, onClick }) {
  const status = getMatchStatus(match.status);
  const teams = match.teams || [];

  return (
    <button
      onClick={onClick}
      className="glass-card w-full rounded-2xl p-4 text-left transition duration-300 hover:border-lime-400/30 hover:bg-white/[0.07]"
    >
      <div className="mb-5 flex items-center justify-between">
        <span
          className={`flex items-center gap-2 text-xs font-semibold ${status.color}`}
        >
          <span className={`h-2 w-2 rounded-full ${status.dot}`} />
          {status.label}
        </span>

        <span className="text-xs text-slate-500">
          {match.overs ? `${match.overs} Overs` : "T20 Match"}
        </span>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        {teams.slice(0, 2).map((team, index) => (
          <div
            key={`${getTeamName(team)}-${index}`}
            className={`min-w-0 ${index === 1 ? "text-right" : ""}`}
          >
            <div className={`mb-2 flex ${index === 1 ? "justify-end" : ""}`}>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-sm font-bold text-lime-300">
                {getTeamShortName(team)}
              </div>
            </div>

            <p className="truncate text-sm font-semibold text-white">
              {getTeamName(team)}
            </p>

            <p className="mt-1 text-xs text-slate-500">Score updating</p>
          </div>
        ))}

        <span className="text-xs font-bold text-slate-500">VS</span>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3">
        <span className="flex min-w-0 items-center gap-2 text-xs text-slate-400">
          <MapPin size={14} />
          <span className="truncate">{match.venue || "Venue TBA"}</span>
        </span>

        <ChevronRight size={18} className="shrink-0 text-slate-500" />
      </div>
    </button>
  );
}
