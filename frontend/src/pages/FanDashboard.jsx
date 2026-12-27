
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  CalendarDays,
  LogOut,
  RefreshCw,
  Trophy,
  Radio,
  UserCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import { getMatches } from "../services/match.api";

function getTeamName(team) {
  if (typeof team === "string") return team;
  return team?.name || team?.shortName || "Team";
}

function getMatchStatus(status) {
  if (status === "live" || status === "paused") return "live";
  if (status === "scheduled" || status === "upcoming") return "upcoming";
  if (status === "completed") return "completed";
  return status || "unknown";
}

function getScore(match) {
  const inningsIndex = Math.max(0, (match.innings || 1) - 1);
  const innings = match.cards?.[inningsIndex] || match.cards?.[0];

  if (!innings) return null;

  const legalBalls = innings.legalBalls || 0;

  return {
    runs: innings.runs ?? 0,
    wickets: innings.wickets ?? 0,
    overs: `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`,
  };
}

function MatchCard({ match, onOpen }) {
  const status = getMatchStatus(match.status);
  const teams = match.teams || [];
  const score = getScore(match);

  return (
    <article className="overflow-hidden rounded-2xl border border-white/10 bg-[#151F30]">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              status === "live" ? "animate-pulse bg-red-400" : "bg-slate-500"
            }`}
          />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            {status === "live"
              ? "Live"
              : status === "upcoming"
                ? "Upcoming"
                : status === "completed"
                  ? "Completed"
                  : status}
          </span>
        </div>

        <span className="text-xs text-slate-500">
          {match.overs || 20} overs
        </span>
      </div>

      <div className="p-5">
        <div className="grid grid-cols-[1fr_auto] items-center gap-3">
          <div className="space-y-3">
            {teams.map((team, index) => (
              <div key={`${getTeamName(team)}-${index}`}>
                <p className="font-semibold text-white">
                  {getTeamName(team)}
                </p>
              </div>
            ))}
          </div>

          <div className="text-right">
            {score && (
              <>
                <p className="text-2xl font-bold tabular-nums text-white">
                  {score.runs}/{score.wickets}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {score.overs} overs
                </p>
              </>
            )}

            {!score && (
              <p className="text-sm text-slate-500">
                {status === "upcoming" ? "Not started" : "Score unavailable"}
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            {match.venue || "Venue to be announced"}
          </p>

          <button
            onClick={() => onOpen(match._id)}
            className="flex items-center gap-2 rounded-lg bg-[#B7F34A] px-4 py-2 text-sm font-bold text-[#0B1220] transition hover:bg-[#c8ff60]"
          >
            {status === "live" ? "Watch match" : "View match"}
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function FanDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadMatches = useCallback(async () => {
    try {
      const data = await getMatches();
      setMatches(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load matches"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  const groupedMatches = useMemo(() => {
    return {
      live: matches.filter(
        (match) => getMatchStatus(match.status) === "live"
      ),
      upcoming: matches.filter(
        (match) => getMatchStatus(match.status) === "upcoming"
      ),
      completed: matches.filter(
        (match) => getMatchStatus(match.status) === "completed"
      ),
    };
  }, [matches]);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/", { replace: true });
  };

  const openMatch = (matchId) => {
    navigate(`/matches/${matchId}`);
  };

  return (
    <main className="min-h-screen bg-[#0B1220] text-white">
      {/* Navigation */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B1220]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" className="text-xl font-black tracking-tight">
            Krikbuzz<span className="text-[#B7F34A]">Live.</span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 text-sm text-slate-300 sm:flex">
              <UserCircle size={18} />
              {user?.name || "Fan"}
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-300 transition hover:border-red-400/40 hover:text-red-300"
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Welcome */}
        <section className="mb-8">
          <p className="text-sm font-semibold text-[#B7F34A]">
            FAN DASHBOARD
          </p>

          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Welcome back, {user?.name?.split(" ")[0] || "Fan"}.
              </h1>
              <p className="mt-2 text-sm text-slate-400 sm:text-base">
                Stay connected to every ball, score and match moment.
              </p>
            </div>

            <button
              onClick={() => {
                setLoading(true);
                loadMatches();
              }}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </section>

        {/* Summary */}
        <section className="mb-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-red-400/20 bg-[#151F30] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">Live matches</p>
              <Radio size={19} className="text-red-400" />
            </div>
            <p className="mt-3 text-3xl font-bold">
              {groupedMatches.live.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#151F30] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">Upcoming matches</p>
              <CalendarDays size={19} className="text-sky-400" />
            </div>
            <p className="mt-3 text-3xl font-bold">
              {groupedMatches.upcoming.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#151F30] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">Completed matches</p>
              <Trophy size={19} className="text-[#B7F34A]" />
            </div>
            <p className="mt-3 text-3xl font-bold">
              {groupedMatches.completed.length}
            </p>
          </div>
        </section>

        {/* Live matches */}
        <section className="mb-10">
          <div className="mb-5 flex items-center gap-2">
            <Activity size={19} className="text-[#B7F34A]" />
            <h2 className="text-xl font-bold">Live matches</h2>
          </div>

          {loading ? (
            <p className="py-8 text-sm text-slate-400">Loading matches...</p>
          ) : groupedMatches.live.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {groupedMatches.live.map((match) => (
                <MatchCard
                  key={match._id}
                  match={match}
                  onOpen={openMatch}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#151F30]/60 p-7">
              <p className="font-medium">No live matches right now.</p>
              <p className="mt-1 text-sm text-slate-400">
                Check the upcoming matches below.
              </p>
            </div>
          )}
        </section>

        {/* Upcoming matches */}
        <section className="mb-10">
          <h2 className="mb-5 text-xl font-bold">Upcoming matches</h2>

          {groupedMatches.upcoming.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {groupedMatches.upcoming.map((match) => (
                <MatchCard
                  key={match._id}
                  match={match}
                  onOpen={openMatch}
                />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-white/10 bg-[#151F30]/60 p-6 text-sm text-slate-400">
              No upcoming matches available.
            </p>
          )}
        </section>

        {/* Completed matches */}
        {groupedMatches.completed.length > 0 && (
          <section>
            <h2 className="mb-5 text-xl font-bold">Recent matches</h2>

            <div className="grid gap-4 md:grid-cols-2">
              {groupedMatches.completed.slice(0, 4).map((match) => (
                <MatchCard
                  key={match._id}
                  match={match}
                  onOpen={openMatch}
                />
              ))}
            </div>
          </section>
        )}

        <footer className="mt-12 border-t border-white/10 py-6 text-center text-xs text-slate-500">
          Krikbuzz Live · Every ball. Every moment.
        </footer>
      </div>
    </main>
  );
}
