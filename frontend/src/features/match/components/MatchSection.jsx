import MatchCard from "./MatchCard";

export default function MatchSection({ title, matches, onMatchClick }) {
  if (!matches.length) return null;

  return (
    <section className="mb-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">{title}</h2>
        <span className="rounded-full bg-white/[0.06] px-3 py-1 text-xs text-slate-400">
          {matches.length} matches
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {matches.map((match) => (
          <MatchCard
            key={match._id}
            match={match}
            onClick={() => onMatchClick(match)}
          />
        ))}
      </div>
    </section>
  );
}
