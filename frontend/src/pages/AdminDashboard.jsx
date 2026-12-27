import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  LogOut,
  Play,
  Pause,
  RotateCcw,
  RefreshCw,
  Radio,
} from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import { getMatches } from "../services/match.api";
import { controlMatch } from "../services/live.api";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [matches, setMatches] = useState([]);
  const [busy, setBusy] = useState("");
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await getMatches();
      setMatches(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Unable to load matches");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/", { replace: true });
  };

  const handleAction = async (id, action) => {
    if (
      action === "reset" &&
      !window.confirm(
        "Reset this match? This may complete the current match and create a new one. Continue?",
      )
    ) {
      return;
    }

    setBusy(`${id}-${action}`);

    try {
      await controlMatch(id, action);

      toast.success(
        action === "reset"
          ? "Match reset successfully"
          : `Match ${action} successful`,
      );

      await refresh();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to perform this action",
      );
    } finally {
      setBusy("");
    }
  };

  const liveCount = matches.filter((match) => match.status === "live").length;

  const scheduledCount = matches.filter(
    (match) => match.status === "scheduled",
  ).length;

  const completedCount = matches.filter(
    (match) => match.status === "completed",
  ).length;

  return (
    <main className="min-h-screen bg-[#0B1220] px-4 py-6 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#B7F34A]">
              KRIKBUZZ LIVE / ADMIN
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Control Room
            </h1>

            <p className="mt-1 text-sm text-slate-400">
              Welcome, {user?.name || "Admin"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="rounded-xl border border-white/10 px-3 py-2 text-sm hover:bg-white/5"
            >
              Public site
            </Link>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm hover:bg-white/5"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </header>

        {/* Summary */}
        <section className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { label: "Live matches", value: liveCount },
            { label: "Scheduled", value: scheduledCount },
            { label: "Completed", value: completedCount },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/10 bg-[#151F30]/80 p-5"
            >
              <p className="text-sm text-slate-400">{item.label}</p>
              <p className="mt-2 text-3xl font-bold">{item.value}</p>
            </div>
          ))}
        </section>

        {/* Match management */}
        <section>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Match management</h2>
              <p className="mt-1 text-sm text-slate-400">
                Manage simulator operations and match status.
              </p>
            </div>

            <button
              onClick={refresh}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm hover:bg-white/5 disabled:opacity-50"
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="py-16 text-center text-slate-400">
              Loading matches...
            </div>
          ) : matches.length === 0 ? (
            <div className="rounded-2xl border border-white/10 p-10 text-center text-slate-400">
              <Activity className="mx-auto mb-3" />
              No matches found.
            </div>
          ) : (
            <div className="space-y-4">
              {matches.map((match) => {
                const teams = (match.teams || []).map((team) =>
                  typeof team === "string" ? team : team?.name,
                );

                return (
                  <article
                    key={match._id}
                    className="rounded-2xl border border-white/10 bg-[#151F30]/80 p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">
                          {teams.filter(Boolean).join(" vs ") ||
                            "Unnamed match"}
                        </h3>

                        <p className="mt-1 text-xs text-slate-400">
                          {match.venue || "Venue TBA"} · {match.overs || 20}{" "}
                          overs
                        </p>
                      </div>

                      <span className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-wide">
                        {match.status}
                      </span>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      <button
                        disabled={!!busy}
                        onClick={() => handleAction(match._id, "start")}
                        className="flex items-center gap-2 rounded-lg bg-[#B7F34A] px-4 py-2 text-sm font-semibold text-[#0B1220] disabled:opacity-40"
                      >
                        <Play size={15} />
                        {busy === `${match._id}-start`
                          ? "Starting..."
                          : "Start"}
                      </button>

                      <button
                        disabled={!!busy}
                        onClick={() => handleAction(match._id, "stop")}
                        className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm disabled:opacity-40"
                      >
                        <Pause size={15} />
                        {busy === `${match._id}-stop` ? "Pausing..." : "Pause"}
                      </button>

                      <button
                        disabled={!!busy}
                        onClick={() => handleAction(match._id, "reset")}
                        className="flex items-center gap-2 rounded-lg border border-red-400/30 px-4 py-2 text-sm text-red-300 disabled:opacity-40"
                      >
                        <RotateCcw size={15} />
                        {busy === `${match._id}-reset`
                          ? "Resetting..."
                          : "Reset"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="mt-10 border-t border-white/10 pt-5 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Radio size={14} />
            Krikbuzz Live Admin Control Room
          </div>
        </footer>
      </div>
    </main>
  );
}
