import {
  formatOvers,
  calculateRunRate,
  getCurrentInnings,
  getBattingTeam,
} from "../utils/score.utils";

export default function LiveScoreboard({ match }) {
  const innings = getCurrentInnings(match);

  if (!innings) {
    return <div className="text-slate-400">Scorecard unavailable.</div>;
  }

  const battingTeam = getBattingTeam(match);
  const runRate = calculateRunRate(innings.runs, innings.legalBalls);

  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#151F30]/80 p-5 shadow-xl">
      <div className="mb-5 flex items-center justify-between">
        <span className="text-sm text-slate-400">
          {match.venue || "Venue unavailable"}
        </span>

        <span className="flex items-center gap-2 rounded-full bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-400">
          <span className="h-2 w-2 animate-pulse rounded-full bg-red-400" />
          {match.status?.toUpperCase()}
        </span>
      </div>

      <p className="text-sm font-medium text-slate-300">{battingTeam}</p>

      <div className="my-3 flex items-baseline gap-2">
        <h1 className="text-5xl font-bold tracking-tight text-white">
          {innings.runs}/{innings.wickets}
        </h1>
        <span className="text-sm text-slate-400">
          ({formatOvers(innings.legalBalls)} overs)
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
        <div>
          <p className="text-xs text-slate-400">Run Rate</p>
          <p className="mt-1 text-lg font-semibold text-[#B7F34A]">{runRate}</p>
        </div>

        <div>
          <p className="text-xs text-slate-400">Extras</p>
          <p className="mt-1 text-lg font-semibold text-white">
            {innings.extras ?? 0}
          </p>
        </div>
      </div>

      {match.target != null && (
        <p className="mt-4 text-sm text-slate-300">Target: {match.target}</p>
      )}
    </section>
  );
}
