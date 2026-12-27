import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Radio,
  CheckCircle2,
  Clock3,
  RefreshCw,
  ArrowRight,
  MapPin,
} from "lucide-react";
import toast from "react-hot-toast";
import { getMatches } from "../../../services/match.api";

const getStatus = (status = "") => status.toLowerCase();

const getTeamName = (team) => {
  if (typeof team === "string") return team;
  return team?.name || team?.shortName || "Unknown";
};

const getScore = (match) => {
  const inningsIndex = Math.max(0, (match.innings || 1) - 1);
  const innings = match.cards?.[inningsIndex] || match.cards?.[0];

  if (!innings) return "Score unavailable";

  const runs = innings.runs ?? 0;
  const wickets = innings.wickets ?? 0;
  const legalBalls = innings.legalBalls ?? 0;

  return `${runs}/${wickets} (${Math.floor(legalBalls / 6)}.${legalBalls % 6})`;
};

const StatCard = ({ title, value, icon: Icon, description }) => (
  <div className="rounded-2xl border border-white/10 bg-[#151F30]/80 p-5">
    <div className="flex items-center justify-between">
      <p className="text-sm text-slate-400">{title}</p>
      <div className="rounded-xl bg-white/5 p-2 text-[#B7F34A]">
        <Icon size={19} />
      </div>
    </div>

    <p className="mt-4 text-3xl font-bold text-white">{value}</p>
    <p className="mt-1 text-xs text-slate-500">{description}</p>
  </div>
);

export default function Overview() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadMatches = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      else setRefreshing(true);

      const response = await getMatches();
      setMatches(Array.isArray(response) ? response : []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load dashboard data",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  const liveCount = matches.filter(
    (match) => getStatus(match.status) === "live",
  ).length;

  const pausedCount = matches.filter(
    (match) => getStatus(match.status) === "paused",
  ).length;

  const completedCount = matches.filter(
    (match) => getStatus(match.status) === "completed",
  ).length;

  const scheduledCount = matches.filter(
    (match) => getStatus(match.status) === "scheduled",
  ).length;

  const recentMatches = [...matches].slice(0, 5);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-slate-400">
        Loading admin overview...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-[#B7F34A]">Platform overview</p>
          <h1 className="mt-1 text-2xl font-bold text-white md:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Monitor matches and manage your live cricket platform.
          </p>
        </div>

        <button
          onClick={() => loadMatches(false)}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white transition hover:bg-white/10 disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-400">
          Match statistics
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total matches"
            value={matches.length}
            icon={Radio}
            description="Matches returned by the backend"
          />

          <StatCard
            title="Live matches"
            value={liveCount}
            icon={Activity}
            description="Currently marked as live"
          />

          <StatCard
            title="Scheduled matches"
            value={scheduledCount}
            icon={Clock3}
            description="Waiting to start"
          />

          <StatCard
            title="Completed matches"
            value={completedCount}
            icon={CheckCircle2}
            description="Finished matches"
          />
        </div>
      </section>

      {/* Match status */}
      <section className="rounded-2xl border border-white/10 bg-[#151F30]/70 p-5">
        <h2 className="font-semibold text-white">Current match status</h2>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Live", value: liveCount, color: "text-green-400" },
            { label: "Paused", value: pausedCount, color: "text-yellow-400" },
            {
              label: "Scheduled",
              value: scheduledCount,
              color: "text-sky-400",
            },
            {
              label: "Completed",
              value: completedCount,
              color: "text-slate-300",
            },
          ].map((item) => (
            <div key={item.label} className="rounded-xl bg-white/[0.03] p-4">
              <p className="text-sm text-slate-400">{item.label}</p>
              <p className={`mt-2 text-2xl font-bold ${item.color}`}>
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent matches */}
      <section className="rounded-2xl border border-white/10 bg-[#151F30]/70 p-5">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-white">Recent matches</h2>
            <p className="mt-1 text-xs text-slate-400">
              Latest matches returned by the backend
            </p>
          </div>

          <Link
            to="/admin/matches"
            className="flex items-center gap-2 text-sm font-medium text-[#B7F34A] hover:underline"
          >
            Manage matches <ArrowRight size={16} />
          </Link>
        </div>

        {recentMatches.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-400">
            No matches found.
          </div>
        ) : (
          <div className="space-y-3">
            {recentMatches.map((match) => (
              <div
                key={match._id || match.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/5 bg-white/[0.03] p-4"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-white">
                    {getTeamName(match.teams?.[0])}{" "}
                    <span className="text-slate-500">vs</span>{" "}
                    {getTeamName(match.teams?.[1])}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                    {match.venue && (
                      <span className="flex items-center gap-1">
                        <MapPin size={13} />
                        {match.venue}
                      </span>
                    )}
                    <span>{getScore(match)}</span>
                  </div>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    getStatus(match.status) === "live"
                      ? "bg-green-400/10 text-green-400"
                      : getStatus(match.status) === "paused"
                        ? "bg-yellow-400/10 text-yellow-400"
                        : getStatus(match.status) === "completed"
                          ? "bg-slate-400/10 text-slate-300"
                          : "bg-sky-400/10 text-sky-400"
                  }`}
                >
                  {match.status || "Unknown"}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
