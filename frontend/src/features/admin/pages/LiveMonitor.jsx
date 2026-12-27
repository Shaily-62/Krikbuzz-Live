import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Radio,
  Users,
  RefreshCw,
  Wifi,
  WifiOff,
  CircleDot,
} from "lucide-react";
import toast from "react-hot-toast";

import { getMatches, getMatchById } from "../../../services/match.api";
import useLiveMatch from "../../../features/match/hooks/useLiveMatch";

const getTeamName = (team) => {
  if (typeof team === "string") return team;
  return team?.name || team?.shortName || "Unknown";
};

const getScore = (match) => {
  const index = Math.max(0, (match?.innings || 1) - 1);
  const innings = match?.cards?.[index] || match?.cards?.[0];

  if (!innings) return "Score unavailable";

  return `${innings.runs ?? 0}/${innings.wickets ?? 0}`;
};

const getBallDescription = (ball) => {
  if (typeof ball === "string") return ball;

  const over = ball.over ?? ball.overNumber ?? "";
  const ballNumber = ball.ball ?? ball.ballNumber ?? "";
  const runs = ball.runs ?? ball.batsmanRuns ?? 0;
  const wicket = ball.isWicket || ball.wicket;

  return (
    [
      over !== "" ? `Over ${over}` : null,
      ballNumber !== "" ? `Ball ${ballNumber}` : null,
      wicket ? "WICKET" : `${runs} runs`,
      ball.extras ? `Extras: ${ball.extras}` : null,
    ]
      .filter(Boolean)
      .join(" · ") || "Delivery received"
  );
};

const Stat = ({ label, value, icon: Icon }) => (
  <div className="rounded-2xl border border-white/10 bg-[#151F30] p-5">
    <div className="flex items-center justify-between">
      <p className="text-sm text-slate-400">{label}</p>
      <Icon size={19} className="text-[#B7F34A]" />
    </div>
    <p className="mt-3 text-3xl font-bold text-white">{value}</p>
  </div>
);

export default function LiveMonitor() {
  const [matches, setMatches] = useState([]);
  const [matchId, setMatchId] = useState("");
  const [initialMatch, setInitialMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const live = useLiveMatch(matchId, initialMatch);

  const loadMatches = useCallback(async () => {
    try {
      setRefreshing(true);

      const response = await getMatches();
      const rows = Array.isArray(response) ? response : [];

      setMatches(rows);

      const availableMatches = rows.filter(
        (match) => match.status === "live" || match.status === "paused",
      );

      if (
        !matchId ||
        !availableMatches.some((match) => (match._id || match.id) === matchId)
      ) {
        const firstMatch = availableMatches[0];
        setMatchId(firstMatch?._id || firstMatch?.id || "");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load live matches",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [matchId]);

  useEffect(() => {
    loadMatches();
  }, []);

  useEffect(() => {
    let active = true;

    const loadDetails = async () => {
      if (!matchId) {
        setInitialMatch(null);
        return;
      }

      try {
        setDetailLoading(true);
        setInitialMatch(null);

        const response = await getMatchById(matchId);

        if (active) {
          setInitialMatch(response);
        }
      } catch (error) {
        if (active) {
          toast.error("Unable to load selected match details");
          setInitialMatch(null);
        }
      } finally {
        if (active) setDetailLoading(false);
      }
    };

    loadDetails();

    return () => {
      active = false;
    };
  }, [matchId]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-slate-400">
        Loading live monitor...
      </div>
    );
  }

  const selectedMatch = live.match || initialMatch;
  const viewerCount =
    typeof live.viewers === "number"
      ? live.viewers
      : (live.viewers?.current ?? 0);

  const peakViewers =
    typeof live.viewers === "object" ? (live.viewers?.peak ?? 0) : 0;

  const balls = Array.isArray(live.balls) ? live.balls : [];
  const commentary = Array.isArray(live.commentary) ? live.commentary : [];

  const isConnected = live.connection === "connected";

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-[#B7F34A]">Real-time operations</p>
          <h1 className="mt-1 text-2xl font-bold text-white md:text-3xl">
            Live Monitor
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Monitor live match activity and WebSocket delivery.
          </p>
        </div>

        <button
          onClick={loadMatches}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white hover:bg-white/10 disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Match selector */}
      <section className="rounded-2xl border border-white/10 bg-[#151F30] p-5">
        <label className="mb-2 block text-sm font-medium text-slate-300">
          Select match to monitor
        </label>

        <select
          value={matchId}
          onChange={(event) => setMatchId(event.target.value)}
          className="w-full rounded-xl border border-white/10 bg-[#0B1220] px-4 py-3 text-sm text-white outline-none focus:border-[#B7F34A] sm:max-w-lg"
        >
          <option value="">Select a match</option>

          {matches
            .filter(
              (match) => match.status === "live" || match.status === "paused",
            )
            .map((match) => (
              <option key={match._id || match.id} value={match._id || match.id}>
                {getTeamName(match.teams?.[0])} vs{" "}
                {getTeamName(match.teams?.[1])} — {match.status}
              </option>
            ))}
        </select>
      </section>

      {!matchId ? (
        <div className="rounded-2xl border border-white/10 bg-[#151F30] p-10 text-center">
          <Radio className="mx-auto text-slate-500" size={34} />
          <h2 className="mt-4 font-semibold text-white">No active matches</h2>
          <p className="mt-2 text-sm text-slate-400">
            Start a match from Match Management to monitor it here.
          </p>
        </div>
      ) : detailLoading || !selectedMatch ? (
        <div className="py-12 text-center text-slate-400">
          Loading selected match...
        </div>
      ) : (
        <>
          {/* Match score */}
          <section className="rounded-2xl border border-white/10 bg-[#151F30]/80 p-5 md:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Match overview
              </span>

              <span className="rounded-full bg-green-400/10 px-3 py-1 text-xs font-semibold capitalize text-green-400">
                {selectedMatch.status}
              </span>
            </div>

            <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
              <h2 className="text-lg font-bold text-white md:text-2xl">
                {getTeamName(selectedMatch.teams?.[0])}
              </h2>

              <span className="text-sm font-semibold text-slate-500">VS</span>

              <h2 className="text-right text-lg font-bold text-white md:text-2xl">
                {getTeamName(selectedMatch.teams?.[1])}
              </h2>
            </div>

            <p className="mt-5 text-center text-4xl font-bold text-[#B7F34A] md:text-5xl">
              {getScore(selectedMatch)}
            </p>

            <p className="mt-2 text-center text-sm text-slate-400">
              Innings {selectedMatch.innings || 1} ·{" "}
              {selectedMatch.venue || "Venue unavailable"}
            </p>
          </section>

          {/* Monitoring statistics */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Current viewers" value={viewerCount} icon={Users} />

            <Stat label="Peak viewers" value={peakViewers} icon={Activity} />

            <Stat
              label="Balls received"
              value={balls.length}
              icon={CircleDot}
            />

            <Stat
              label="Sequence number"
              value={live.lastSeq ?? selectedMatch.currentSequence ?? 0}
              icon={Radio}
            />
          </section>

          {/* Connection status */}
          <section className="rounded-2xl border border-white/10 bg-[#151F30]/70 p-5">
            <h2 className="font-semibold text-white">WebSocket connection</h2>

            <div className="mt-4 flex items-center gap-3">
              {isConnected ? (
                <Wifi className="text-green-400" size={21} />
              ) : (
                <WifiOff className="text-yellow-400" size={21} />
              )}

              <div>
                <p className="text-sm font-semibold capitalize text-white">
                  {live.connection || "Waiting for connection"}
                </p>
                <p className="text-xs text-slate-400">
                  {isConnected
                    ? "Receiving real-time match events"
                    : "Waiting for WebSocket connection or reconnection"}
                </p>
              </div>
            </div>
          </section>

          {/* Activity panels */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <section className="rounded-2xl border border-white/10 bg-[#151F30]/70 p-5">
              <h2 className="font-semibold text-white">Recent ball activity</h2>

              <div className="mt-4 space-y-3">
                {balls.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-400">
                    No new ball events received in this session.
                  </p>
                ) : (
                  balls.slice(0, 10).map((ball, index) => (
                    <div
                      key={ball._id || ball.id || ball.seq || index}
                      className="rounded-xl border border-white/5 bg-white/[0.03] p-3"
                    >
                      <p className="text-sm text-slate-200">
                        {getBallDescription(ball)}
                      </p>
                      {ball.seq != null && (
                        <p className="mt-1 text-xs text-slate-500">
                          Sequence #{ball.seq}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#151F30]/70 p-5">
              <h2 className="font-semibold text-white">
                AI commentary activity
              </h2>

              <div className="mt-4 space-y-3">
                {commentary.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-400">
                    No commentary events received in this session.
                  </p>
                ) : (
                  commentary.slice(0, 10).map((item, index) => (
                    <div
                      key={item._id || item.id || index}
                      className="rounded-xl border border-white/5 bg-white/[0.03] p-3"
                    >
                      <p className="text-sm leading-6 text-slate-300">
                        {typeof item === "string"
                          ? item
                          : item.text ||
                            item.commentary ||
                            item.content ||
                            "Commentary event received"}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
