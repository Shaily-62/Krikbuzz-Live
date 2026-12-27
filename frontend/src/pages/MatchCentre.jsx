import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Radio, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import { getMatchById } from "../services/match.api";
import {
  askMatch,
  getChat,
  getLeaderboard,
  sendChat,
  submitPrediction,
} from "../services/live.api";
import useLiveMatch from "../features/match/hooks/useLiveMatch";
import {
  calculateRunRate,
  formatOvers,
  getCurrentInnings,
  getBattingTeam,
} from "../features/match/utils/score.utils";

const tabs = ["Live", "Scorecard", "Predict", "Chat", "Ask", "Leaderboard"];

const panel = "rounded-2xl border border-white/10 bg-[#151F30]/80 p-4 sm:p-5";

const btn =
  "rounded-xl bg-[#B7F34A] px-4 py-2.5 text-sm font-bold text-slate-950 disabled:opacity-40";

export default function MatchCentre() {
  const { matchId } = useParams();

  const [initial, setInitial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("Live");
  const [chat, setChat] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [message, setMessage] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [bucket, setBucket] = useState("0-5");
  const [busy, setBusy] = useState(false);
  const [predictionDone, setPredictionDone] = useState(false);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setInitial(null);

    getMatchById(matchId)
      .then((data) => {
        if (active) setInitial(data);
      })
      .catch((e) => {
        if (active) {
          toast.error(e.response?.data?.message || "Unable to load match");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [matchId]);

  const live = useLiveMatch(matchId, initial);

  const match = live.match;
  const innings = getCurrentInnings(match);
  const activeInnings = match?.innings || 1;
  const openOver = match?.openOver || 1;

  // Fetch initial chat and leaderboard.
  useEffect(() => {
    if (!matchId) return;

    getChat(matchId)
      .then((rows) => setChat([...rows].reverse()))
      .catch(() => {});

    getLeaderboard(matchId)
      .then(setLeaderboard)
      .catch(() => {});
  }, [matchId]);

  // Refresh leaderboard when its tab is opened.
  useEffect(() => {
    if (tab === "Leaderboard" && matchId) {
      getLeaderboard(matchId)
        .then(setLeaderboard)
        .catch(() => {});
    }
  }, [tab, matchId]);

  // Receive live chat messages.
  useEffect(() => {
    if (!live.messages.length) return;

    const next = live.messages[live.messages.length - 1];

    setChat((old) => {
      const alreadyExists = old.some(
        (m) => (m.id || m._id) === (next.id || next._id),
      );

      return alreadyExists ? old : [...old, next];
    });
  }, [live.messages]);

  const send = async (fn) => {
    setBusy(true);

    try {
      await fn();
    } catch (e) {
      toast.error(e.response?.data?.message || e.message || "Request failed");
    } finally {
      setBusy(false);
    }
  };

  const handleChat = () =>
    send(async () => {
      const row = await sendChat(matchId, message.trim());

      setChat((old) => [...old, row]);
      setMessage("");
      toast.success("Message sent");
    });

  const handleAsk = () =>
    send(async () => {
      setAnswer(await askMatch(matchId, question.trim()));
    });

  const handlePredict = () =>
    send(async () => {
      await submitPrediction(matchId, {
        innings: activeInnings,
        over: openOver,
        bucket,
      });

      setPredictionDone(true);
      toast.success("Prediction submitted");
    });

  // All hooks are above these conditional returns.
  if (loading) {
    return (
      <main className="min-h-screen p-8 text-white">Loading match centre…</main>
    );
  }

  if (!match) {
    return (
      <main className="min-h-screen p-8 text-white">
        Match unavailable.{" "}
        <Link to="/" className="text-lime-300">
          Back home
        </Link>
      </main>
    );
  }

  const score = innings || {
    runs: 0,
    wickets: 0,
    legalBalls: 0,
    extras: 0,
    batters: [],
    bowlers: [],
  };

  const currentBatters = (score.batters || [])
    .map((b, i) => ({ ...b, index: i }))
    .filter(
      (b) =>
        b.balls ||
        (!b.out && [score.striker, score.nonStriker].includes(b.index)),
    );

  const recentBalls = live.balls.map(
    (b) =>
      `${b.batterRuns ?? 0}${b.isWicket ? "W" : ""}${
        b.extraType ? ` ${b.extraType}` : ""
      }`,
  );

  return (
    <main className="min-h-screen px-3 py-5 text-white sm:px-6">
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-sm text-slate-400 hover:text-white">
            ← All matches
          </Link>

          <span
            className={`flex items-center gap-2 text-xs ${
              live.connection === "connected"
                ? "text-lime-300"
                : "text-amber-300"
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-current" />
            {live.connection}
          </span>
        </div>

        <section className={panel}>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              {match.venue || "Venue TBA"} · {match.overs || 20} overs
            </span>
            <span className="uppercase text-red-400">{match.status}</span>
          </div>

          <p className="mt-4 text-sm text-slate-300">
            {getBattingTeam(match)} batting · Innings {activeInnings}
          </p>

          <div className="mt-1 flex flex-wrap items-baseline gap-3">
            <h1 className="text-5xl font-black tracking-tight">
              {score.runs}/{score.wickets}
            </h1>
            <span className="text-slate-400">
              ({formatOvers(score.legalBalls)} ov)
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">Run rate</p>
              <b className="text-lime-300">
                {calculateRunRate(score.runs, score.legalBalls)}
              </b>
            </div>
            <div>
              <p className="text-xs text-slate-500">Extras</p>
              <b>{score.extras || 0}</b>
            </div>
            <div>
              <p className="text-xs text-slate-500">Viewers</p>
              <b>
                {live.viewers.current}{" "}
                <span className="text-xs text-slate-500">
                  peak {live.viewers.peak}
                </span>
              </b>
            </div>
          </div>
        </section>

        <nav className="flex gap-2 overflow-x-auto pb-1">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm ${
                tab === t
                  ? "bg-lime-300 font-bold text-slate-950"
                  : "border border-white/10 bg-white/5 text-slate-300"
              }`}
            >
              {t}
            </button>
          ))}
        </nav>

        {tab === "Live" && (
          <div className="grid gap-4 md:grid-cols-[1.2fr_.8fr]">
            <section className={panel}>
              <div className="mb-3 flex items-center gap-2">
                <Radio size={17} className="text-lime-300" />
                <h2 className="font-bold">Ball-by-ball</h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {recentBalls.length ? (
                  recentBalls.map((b, i) => (
                    <span
                      key={i}
                      className="rounded-lg bg-white/10 px-3 py-2 text-sm"
                    >
                      {b}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">
                    Waiting for the next delivery…
                  </p>
                )}
              </div>

              <p className="mt-3 text-xs text-slate-500">
                Last sequence: {live.lastSeq}
              </p>
            </section>

            <section className={panel}>
              <h2 className="mb-3 font-bold">AI Commentary</h2>

              {live.commentary.length ? (
                live.commentary.map((c, i) => (
                  <p key={c.id || i} className="mb-3 text-sm text-slate-300">
                    {c.text}
                  </p>
                ))
              ) : (
                <p className="text-sm text-slate-500">
                  Commentary appears here when generated by the AI service.
                </p>
              )}
            </section>

            <section className={`${panel} md:col-span-2`}>
              <h2 className="mb-3 font-bold">Current batters</h2>

              {currentBatters.map((b) => (
                <div
                  key={b.index}
                  className="flex justify-between border-b border-white/5 py-2 text-sm"
                >
                  <span>
                    {b.index + 1}
                    {b.index === score.striker ? " *" : ""}
                  </span>
                  <span>
                    {b.runs} ({b.balls}) · {b.fours} fours · {b.sixes} sixes
                  </span>
                </div>
              ))}
            </section>
          </div>
        )}

        {tab === "Scorecard" && (
          <div className="grid gap-4 md:grid-cols-2">
            <section className={panel}>
              <h2 className="mb-3 font-bold">Batting</h2>
              {(score.batters || []).map((b, i) => (
                <div
                  key={i}
                  className="flex justify-between border-b border-white/5 py-2 text-sm"
                >
                  <span>
                    {i + 1}
                    {b.out ? " · out" : ""}
                  </span>
                  <span>
                    {b.runs} ({b.balls})
                  </span>
                </div>
              ))}
            </section>

            <section className={panel}>
              <h2 className="mb-3 font-bold">Bowling</h2>
              {(score.bowlers || []).map((b, i) => (
                <div
                  key={i}
                  className="flex justify-between border-b border-white/5 py-2 text-sm"
                >
                  <span>Bowler {i + 1}</span>
                  <span>
                    {formatOvers(b.legalBalls)} · {b.runs} runs · {b.wickets}{" "}
                    wkts
                  </span>
                </div>
              ))}
            </section>
          </div>
        )}

        {tab === "Predict" && (
          <section className={panel}>
            <h2 className="mb-2 font-bold">Predict over {openOver}</h2>
            <p className="mb-4 text-sm text-slate-400">
              Choose the total runs bucket for this over. One prediction per fan
              per over.
            </p>

            <div className="grid grid-cols-3 gap-2">
              {["0-5", "6-10", "11+"].map((v) => (
                <button
                  key={v}
                  onClick={() => setBucket(v)}
                  className={`rounded-xl border p-4 font-bold ${
                    bucket === v
                      ? "border-lime-300 bg-lime-300/10 text-lime-300"
                      : "border-white/10 bg-white/5"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>

            <button
              className={`${btn} mt-4 w-full`}
              disabled={busy || predictionDone || match.status !== "live"}
              onClick={handlePredict}
            >
              {predictionDone ? "Prediction submitted" : "Submit prediction"}
            </button>

            <p className="mt-2 text-xs text-slate-500">
              Predictions lock when the over starts. Backend enforces one
              prediction per over.
            </p>
          </section>
        )}

        {tab === "Chat" && (
          <section className={panel}>
            <h2 className="mb-3 font-bold">Fan chat</h2>

            <div className="mb-4 max-h-80 space-y-3 overflow-y-auto">
              {chat.map((m, i) => (
                <div
                  key={m.id || m._id || i}
                  className="rounded-xl bg-white/5 p-3"
                >
                  <b className="text-xs text-lime-300">{m.name}</b>
                  <p className="text-sm">{m.text}</p>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                value={message}
                maxLength={300}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your thoughts…"
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm outline-none"
              />
              <button
                className={btn}
                disabled={busy || !message.trim()}
                onClick={handleChat}
              >
                Send
              </button>
            </div>

            <p className="mt-2 text-xs text-slate-500">
              5 messages per 10 seconds · Messages are moderated.
            </p>
          </section>
        )}

        {tab === "Ask" && (
          <section className={panel}>
            <h2 className="mb-3 font-bold">Ask Match AI</h2>

            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              maxLength={200}
              rows={3}
              placeholder="Who is currently batting? What is the run rate?"
              className="w-full rounded-xl border border-white/10 bg-black/20 p-3 text-sm outline-none"
            />

            <button
              className={`${btn} mt-3`}
              disabled={busy || question.trim().length < 3}
              onClick={handleAsk}
            >
              Ask question
            </button>

            {answer && (
              <div className="mt-4 rounded-xl bg-white/5 p-4 text-sm leading-6">
                {answer}
              </div>
            )}
          </section>
        )}

        {tab === "Leaderboard" && (
          <section className={panel}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-bold">Prediction leaderboard</h2>
              <button
                onClick={() => getLeaderboard(matchId).then(setLeaderboard)}
              >
                <RefreshCw size={16} />
              </button>
            </div>

            {leaderboard.length ? (
              leaderboard.map((row, i) => (
                <div
                  key={row.rank || i}
                  className="flex justify-between border-b border-white/5 py-3 text-sm"
                >
                  <span>
                    #{row.rank} {row.name}
                  </span>
                  <b className="text-lime-300">{row.points} pts</b>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">
                No scored predictions yet.
              </p>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
