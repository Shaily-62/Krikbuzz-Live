import { useCallback, useEffect, useState } from "react";
import {
  BrainCircuit,
  RefreshCw,
  Sparkles,
  MessageSquareText,
  Radio,
} from "lucide-react";
import toast from "react-hot-toast";

import { getMatches } from "../../../services/match.api";
import { getCommentary } from "../../../services/live.api";

const getTeamName = (team) => {
  if (typeof team === "string") return team;
  return team?.name || team?.shortName || "Unknown";
};

const getCommentaryText = (item) => {
  if (typeof item === "string") return item;

  return (
    item?.text ||
    item?.commentary ||
    item?.content ||
    item?.message ||
    "Commentary text unavailable"
  );
};

const getCommentaryTime = (item) => {
  const date = item?.createdAt || item?.timestamp;

  if (!date) return null;

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return null;

  return parsed.toLocaleString();
};

export default function AIActivity() {
  const [matches, setMatches] = useState([]);
  const [selectedMatchId, setSelectedMatchId] = useState("");
  const [commentary, setCommentary] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [loadingCommentary, setLoadingCommentary] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadMatches = useCallback(async () => {
    try {
      setLoadingMatches(true);

      const response = await getMatches();
      const rows = Array.isArray(response) ? response : [];

      setMatches(rows);

      if (!selectedMatchId && rows.length > 0) {
        setSelectedMatchId(rows[0]._id || rows[0].id || "");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load matches");
    } finally {
      setLoadingMatches(false);
    }
  }, [selectedMatchId]);

  const loadCommentary = useCallback(async () => {
    if (!selectedMatchId) {
      setCommentary([]);
      return;
    }

    try {
      setLoadingCommentary(true);

      const response = await getCommentary(selectedMatchId);
      setCommentary(Array.isArray(response) ? response : []);
    } catch (error) {
      setCommentary([]);
      toast.error(
        error.response?.data?.message || "Unable to load AI commentary",
      );
    } finally {
      setLoadingCommentary(false);
      setRefreshing(false);
    }
  }, [selectedMatchId]);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  useEffect(() => {
    loadCommentary();
  }, [loadCommentary]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadCommentary();
  };

  const selectedMatch = matches.find(
    (match) => (match._id || match.id) === selectedMatchId,
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-[#B7F34A]">AI operations</p>
          <h1 className="mt-1 text-2xl font-bold text-white md:text-3xl">
            AI Activity
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Inspect AI-generated commentary for your matches.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={!selectedMatchId || loadingCommentary}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white transition hover:bg-white/10 disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* AI service information */}
      <section className="rounded-2xl border border-[#B7F34A]/20 bg-[#151F30]/80 p-5">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-[#B7F34A]/10 p-3 text-[#B7F34A]">
            <BrainCircuit size={25} />
          </div>

          <div>
            <h2 className="font-semibold text-white">
              AI commentary monitoring
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-400">
              Review commentary generated for match events. Commentary
              availability depends on the backend AI processing pipeline.
            </p>
          </div>
        </div>
      </section>

      {/* Match selector */}
      <section className="rounded-2xl border border-white/10 bg-[#151F30]/70 p-5">
        <label className="mb-2 block text-sm font-medium text-slate-300">
          Select match
        </label>

        {loadingMatches ? (
          <p className="text-sm text-slate-400">Loading matches...</p>
        ) : (
          <select
            value={selectedMatchId}
            onChange={(event) => setSelectedMatchId(event.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#0B1220] px-4 py-3 text-sm text-white outline-none focus:border-[#B7F34A] sm:max-w-lg"
          >
            <option value="">Select a match</option>

            {matches.map((match) => (
              <option key={match._id || match.id} value={match._id || match.id}>
                {getTeamName(match.teams?.[0])} vs{" "}
                {getTeamName(match.teams?.[1])} — {match.status}
              </option>
            ))}
          </select>
        )}

        {selectedMatch && (
          <p className="mt-3 text-xs text-slate-400">
            Selected: {getTeamName(selectedMatch.teams?.[0])} vs{" "}
            {getTeamName(selectedMatch.teams?.[1])}
          </p>
        )}
      </section>

      {/* Commentary summary */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#151F30] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Commentary records</p>
            <MessageSquareText size={19} className="text-[#B7F34A]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            {commentary.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Records returned by the commentary API
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#151F30] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Selected match status</p>
            <Radio size={19} className="text-[#B7F34A]" />
          </div>
          <p className="mt-3 text-2xl font-bold capitalize text-white">
            {selectedMatch?.status || "Not selected"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Current status from the match API
          </p>
        </div>
      </section>

      {/* Commentary records */}
      <section className="rounded-2xl border border-white/10 bg-[#151F30]/70 p-5">
        <div className="mb-5 flex items-center gap-2">
          <Sparkles size={19} className="text-[#B7F34A]" />
          <div>
            <h2 className="font-semibold text-white">Generated commentary</h2>
            <p className="mt-1 text-xs text-slate-400">
              Commentary records retrieved from the backend
            </p>
          </div>
        </div>

        {loadingCommentary ? (
          <div className="py-12 text-center text-sm text-slate-400">
            Loading commentary...
          </div>
        ) : !selectedMatchId ? (
          <div className="py-12 text-center text-sm text-slate-400">
            Select a match to inspect its commentary.
          </div>
        ) : commentary.length === 0 ? (
          <div className="py-12 text-center">
            <BrainCircuit size={32} className="mx-auto text-slate-500" />
            <p className="mt-3 font-medium text-white">
              No commentary records found
            </p>
            <p className="mt-1 text-sm text-slate-400">
              The backend has not returned any commentary for this match.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {commentary.map((item, index) => (
              <article
                key={item._id || item.id || index}
                className="rounded-xl border border-white/5 bg-white/[0.03] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#B7F34A]">
                    Commentary {commentary.length - index}
                  </span>

                  {getCommentaryTime(item) && (
                    <span className="text-xs text-slate-500">
                      {getCommentaryTime(item)}
                    </span>
                  )}
                </div>

                <p className="mt-3 text-sm leading-7 text-slate-200">
                  {getCommentaryText(item)}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
