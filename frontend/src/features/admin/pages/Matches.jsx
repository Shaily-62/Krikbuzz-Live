import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  MapPin,
  Radio,
} from "lucide-react";
import toast from "react-hot-toast";

import { getMatches } from "../../../services/match.api";
import { controlMatch } from "../../../services/live.api";

const getTeamName = (team) => {
  if (typeof team === "string") return team;
  return team?.name || team?.shortName || "Unknown Team";
};

const getScore = (match) => {
  const index = Math.max(0, (match.innings || 1) - 1);
  const innings = match.cards?.[index] || match.cards?.[0];

  if (!innings) return "Score unavailable";

  const runs = innings.runs ?? 0;
  const wickets = innings.wickets ?? 0;
  const balls = innings.legalBalls ?? 0;

  return `${runs}/${wickets} (${Math.floor(balls / 6)}.${balls % 6} overs)`;
};

const statusStyle = {
  live: "bg-green-400/10 text-green-400",
  paused: "bg-yellow-400/10 text-yellow-400",
  scheduled: "bg-sky-400/10 text-sky-400",
  completed: "bg-slate-400/10 text-slate-300",
};

export default function Matches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(null);

  const loadMatches = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      else setRefreshing(true);

      const response = await getMatches();
      setMatches(Array.isArray(response) ? response : []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load matches");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  const handleAction = async (match, action) => {
    const matchId = match._id || match.id;

    if (!matchId) {
      toast.error("Match ID is missing");
      return;
    }

    if (action === "reset") {
      const confirmed = window.confirm(
        `Are you sure you want to reset ${getTeamName(match.teams?.[0])} vs ${getTeamName(match.teams?.[1])}?`,
      );

      if (!confirmed) return;
    }

    try {
      setBusy({ matchId, action });

      await controlMatch(matchId, action);

      toast.success(
        action === "start"
          ? "Match started"
          : action === "stop"
            ? "Match paused"
            : "Match reset successfully",
      );

      await loadMatches(false);
    } catch (error) {
      toast.error(error.response?.data?.message || `Unable to ${action} match`);
    } finally {
      setBusy(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-slate-400">
        Loading matches...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-[#B7F34A]">Admin workspace</p>
          <h1 className="mt-1 text-2xl font-bold text-white md:text-3xl">
            Match Management
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Control the match simulator and monitor match status.
          </p>
        </div>

        <button
          onClick={() => loadMatches(false)}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white hover:bg-white/10 disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#151F30] p-5">
          <p className="text-sm text-slate-400">Total matches</p>
          <p className="mt-2 text-3xl font-bold text-white">{matches.length}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#151F30] p-5">
          <p className="text-sm text-slate-400">Live matches</p>
          <p className="mt-2 text-3xl font-bold text-green-400">
            {matches.filter((m) => m.status === "live").length}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#151F30] p-5">
          <p className="text-sm text-slate-400">Paused matches</p>
          <p className="mt-2 text-3xl font-bold text-yellow-400">
            {matches.filter((m) => m.status === "paused").length}
          </p>
        </div>
      </div>

      <section>
        <div className="mb-4 flex items-center gap-2">
          <Radio size={18} className="text-[#B7F34A]" />
          <h2 className="font-semibold text-white">All matches</h2>
        </div>

        {matches.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#151F30] p-10 text-center">
            <Activity className="mx-auto text-slate-500" size={32} />
            <p className="mt-3 font-medium text-white">No matches available</p>
            <p className="mt-1 text-sm text-slate-400">
              The backend has not returned any matches.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {matches.map((match) => {
              const matchId = match._id || match.id;
              const status = (match.status || "unknown").toLowerCase();
              const isBusy = busy?.matchId === matchId;

              return (
                <article
                  key={matchId}
                  className="rounded-2xl border border-white/10 bg-[#151F30]/80 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                      Match
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                        statusStyle[status] || "bg-white/10 text-slate-300"
                      }`}
                    >
                      {status}
                    </span>
                  </div>

                  <div className="mt-5">
                    <h3 className="text-lg font-bold text-white">
                      {getTeamName(match.teams?.[0])}
                    </h3>
                    <p className="my-1 text-xs font-semibold text-slate-500">
                      VS
                    </p>
                    <h3 className="text-lg font-bold text-white">
                      {getTeamName(match.teams?.[1])}
                    </h3>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-4 border-t border-white/10 pt-4 text-sm text-slate-400">
                    <span className="font-semibold text-white">
                      {getScore(match)}
                    </span>

                    {match.venue && (
                      <span className="flex items-center gap-1">
                        <MapPin size={14} />
                        {match.venue}
                      </span>
                    )}

                    <span>{match.overs || 20} overs</span>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {(status === "scheduled" || status === "paused") && (
                      <button
                        onClick={() => handleAction(match, "start")}
                        disabled={Boolean(busy)}
                        className="flex items-center gap-2 rounded-lg bg-[#B7F34A] px-4 py-2.5 text-sm font-semibold text-[#0B1220] hover:bg-[#c9ff60] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Play size={15} />
                        {isBusy && busy.action === "start"
                          ? "Starting..."
                          : "Start Match"}
                      </button>
                    )}

                    {status === "live" && (
                      <button
                        onClick={() => handleAction(match, "stop")}
                        disabled={Boolean(busy)}
                        className="flex items-center gap-2 rounded-lg bg-yellow-400/10 px-4 py-2.5 text-sm font-semibold text-yellow-400 hover:bg-yellow-400/20 disabled:opacity-50"
                      >
                        <Pause size={15} />
                        {isBusy && busy.action === "stop"
                          ? "Pausing..."
                          : "Pause Match"}
                      </button>
                    )}

                    {status !== "completed" && (
                      <button
                        onClick={() => handleAction(match, "reset")}
                        disabled={Boolean(busy)}
                        className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/5 disabled:opacity-50"
                      >
                        <RotateCcw size={15} />
                        {isBusy && busy.action === "reset"
                          ? "Resetting..."
                          : "Reset Match"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
