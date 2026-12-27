import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  BrainCircuit,
  ChevronRight,
  Menu,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import toast from "react-hot-toast";

import { getMatches } from "../services/match.api";
import MatchSection from "../features/match/components/MatchSection";
import {
  formatOvers,
  getCurrentInnings,
} from "../features/match/utils/score.utils";

const teamName = (team) =>
  typeof team === "string" ? team : team?.name || team?.shortName || "Team";

const getStatus = (match) => {
  const status = match?.status?.toLowerCase();

  if (status === "scheduled" || status === "upcoming") return "upcoming";
  if (status === "live" || status === "paused") return "live";
  if (status === "completed") return "completed";

  return status;
};

const filters = [
  { label: "All matches", value: "all" },
  { label: "Live", value: "live" },
  { label: "Upcoming", value: "upcoming" },
  { label: "Completed", value: "completed" },
];

const features = [
  {
    icon: Activity,
    title: "Live match centre",
    description:
      "Follow every delivery with real-time scores, ball-by-ball updates and match statistics.",
  },
  {
    icon: BrainCircuit,
    title: "AI match insights",
    description:
      "Ask questions about the game and explore insights grounded in match information.",
  },
  {
    icon: Trophy,
    title: "Over predictions",
    description:
      "Predict runs for each over, earn points and compete on the leaderboard.",
  },
  {
    icon: MessageCircle,
    title: "Fan community",
    description:
      "Share your match reactions and follow the conversation with other cricket fans.",
  },
];

export default function Home() {
  const navigate = useNavigate();

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState("all");
  const [mobileMenu, setMobileMenu] = useState(false);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      setError(false);

      const data = await getMatches();
      setMatches(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch matches:", err);
      setError(true);
      toast.error("Unable to load matches");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const liveMatches = useMemo(
    () => matches.filter((match) => getStatus(match) === "live"),
    [matches],
  );

  const upcomingMatches = useMemo(
    () => matches.filter((match) => getStatus(match) === "upcoming"),
    [matches],
  );

  const completedMatches = useMemo(
    () => matches.filter((match) => getStatus(match) === "completed"),
    [matches],
  );

  const filteredMatches = useMemo(() => {
    if (filter === "all") return matches;

    return matches.filter((match) => {
      if (filter === "live") return getStatus(match) === "live";
      return getStatus(match) === filter;
    });
  }, [matches, filter]);

  const featuredMatch = liveMatches[0];

  const openMatch = (match) => {
    navigate(`/matches/${match._id}`);
  };

  const scrollToMatches = () => {
    document.getElementById("matches")?.scrollIntoView({
      behavior: "smooth",
    });
    setMobileMenu(false);
  };

  const renderFeaturedMatch = () => {
    if (!featuredMatch) {
      return (
        <div className="rounded-2xl border border-white/10 bg-[#151F30] p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Match centre
          </p>
          <h3 className="mt-3 text-xl font-bold text-white">
            The game, closer than ever.
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Explore match updates, predictions, statistics and AI-powered
            insights in one place.
          </p>
          <button
            onClick={scrollToMatches}
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-lime-300 hover:text-lime-200"
          >
            Explore matches <ArrowRight size={16} />
          </button>
        </div>
      );
    }

    const innings = getCurrentInnings(featuredMatch);
    const teams = featuredMatch.teams || [];

    return (
      <button
        onClick={() => openMatch(featuredMatch)}
        className="group w-full rounded-2xl border border-white/10 bg-[#151F30] p-5 text-left transition hover:border-lime-300/40 sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-lime-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-lime-300" />
            Live now
          </span>
          <span className="text-xs text-slate-500">
            {featuredMatch.venue || "Venue TBA"}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-[1fr_auto] items-center gap-4">
          <div className="min-w-0 space-y-4">
            {teams.slice(0, 2).map((team, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-sm font-bold text-slate-300">
                  {teamName(team).slice(0, 2).toUpperCase()}
                </div>
                <p className="truncate text-sm font-semibold text-white sm:text-base">
                  {teamName(team)}
                </p>
              </div>
            ))}
          </div>

          <div className="text-right">
            <p className="text-3xl font-black tracking-tight text-white sm:text-4xl">
              {innings?.runs ?? 0}/{innings?.wickets ?? 0}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {formatOvers(innings?.legalBalls || 0)} overs
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
          <span className="text-xs text-slate-400">
            Innings {featuredMatch.innings || 1} · {featuredMatch.overs || 20}{" "}
            overs
          </span>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-lime-300 group-hover:gap-2">
            Open match <ChevronRight size={16} />
          </span>
        </div>
      </button>
    );
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#0B1220] text-white">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#0B1220]/95 backdrop-blur-xl">
        <nav className="mx-auto flex h-[70px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2"
            aria-label="Krikbuzz Live home"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-300 text-slate-950">
              <Zap size={20} fill="currentColor" />
            </div>
            <span className="text-lg font-black tracking-tight">
              krikbuzz<span className="text-lime-300">.</span>
            </span>
          </button>

          <div className="hidden items-center gap-8 md:flex">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="text-sm text-slate-300 transition hover:text-white"
            >
              Home
            </button>
            <button
              onClick={scrollToMatches}
              className="text-sm text-slate-300 transition hover:text-white"
            >
              Matches
            </button>
            <a
              href="#features"
              className="text-sm text-slate-300 transition hover:text-white"
            >
              Features
            </a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <button
              onClick={() => navigate("/login")}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-300 transition hover:text-white"
            >
              Log in
            </button>
            <button
              onClick={() => navigate("/signup")}
              className="rounded-xl bg-lime-300 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-lime-200"
            >
              Get started
            </button>
          </div>

          <button
            onClick={() => setMobileMenu((value) => !value)}
            className="rounded-lg border border-white/10 p-2 text-slate-300 md:hidden"
            aria-label="Toggle navigation"
            aria-expanded={mobileMenu}
          >
            {mobileMenu ? <X size={21} /> : <Menu size={21} />}
          </button>
        </nav>

        {mobileMenu && (
          <div className="border-t border-white/10 bg-[#101A2A] px-4 py-4 md:hidden">
            <div className="flex flex-col gap-4">
              <button
                onClick={scrollToMatches}
                className="text-left text-sm text-slate-300"
              >
                Matches
              </button>
              <a
                href="#features"
                onClick={() => setMobileMenu(false)}
                className="text-sm text-slate-300"
              >
                Features
              </a>
              <button
                onClick={() => navigate("/login")}
                className="text-left text-sm text-slate-300"
              >
                Log in
              </button>
              <button
                onClick={() => navigate("/signup")}
                className="rounded-xl bg-lime-300 px-4 py-3 text-sm font-bold text-slate-950"
              >
                Get started
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative border-b border-white/[0.06]">
        <div className="pointer-events-none absolute -right-40 -top-32 h-96 w-96 rounded-full bg-lime-300/[0.05] blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:py-28">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/[0.07] px-3 py-1.5 text-xs font-semibold tracking-wide text-lime-300">
              <Activity size={14} />
              THE CRICKET EXPERIENCE
            </div>

            <h1 className="max-w-2xl text-4xl font-black leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
              Every ball.
              <br />
              Every moment.
              <br />
              <span className="text-lime-300">One place.</span>
            </h1>

            <p className="mt-6 max-w-lg text-sm leading-7 text-slate-400 sm:text-base">
              Follow live cricket, explore match insights, make over predictions
              and compete with fans. Everything happening in the game, brought
              together.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={scrollToMatches}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-lime-300 px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-lime-200"
              >
                Explore matches <ArrowRight size={17} />
              </button>

              <button
                onClick={() => navigate("/signup")}
                className="rounded-xl border border-white/10 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/[0.08]"
              >
                Join the community
              </button>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/10 pt-6">
              <div>
                <p className="text-2xl font-bold text-white">
                  {matches.length}
                </p>
                <p className="mt-1 text-xs text-slate-500">Matches tracked</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">
                  {liveMatches.length}
                </p>
                <p className="mt-1 text-xs text-slate-500">Live matches</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">24/7</p>
                <p className="mt-1 text-xs text-slate-500">Cricket coverage</p>
              </div>
            </div>
          </div>

          <div className="mx-auto w-full max-w-xl">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
                Match spotlight
              </p>
              <span className="text-xs text-slate-500">
                {featuredMatch ? "Featured live match" : "Your match centre"}
              </span>
            </div>
            {renderFeaturedMatch()}
            <div className="mt-3 flex items-center gap-2 text-xs leading-5 text-slate-500">
              <ShieldCheck size={15} className="shrink-0 text-lime-300" />
              Match updates and insights in one focused experience.
            </div>
          </div>
        </div>
      </section>

      {/* Matches */}
      <section
        id="matches"
        className="scroll-mt-24 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-lime-300">
              Match centre
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              Follow the action.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
              Browse live games, upcoming fixtures and completed matches.
            </p>
          </div>

          <button
            onClick={fetchMatches}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.08] disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        <div className="mt-8 flex gap-2 overflow-x-auto pb-2">
          {filters.map((item) => (
            <button
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={`shrink-0 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                filter === item.value
                  ? "bg-lime-300 text-slate-950"
                  : "border border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {loading ? (
            <div className="grid gap-4">
              {[1, 2].map((item) => (
                <div
                  key={item}
                  className="h-40 animate-pulse rounded-2xl border border-white/5 bg-[#151F30]"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-white/10 bg-[#151F30] p-8 text-center">
              <p className="text-slate-300">
                Couldn't load matches. Please try again.
              </p>
              <button
                onClick={fetchMatches}
                className="mt-4 rounded-xl bg-lime-300 px-5 py-2.5 text-sm font-bold text-slate-950"
              >
                Retry
              </button>
            </div>
          ) : filteredMatches.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#151F30] px-5 py-14 text-center">
              <Trophy size={28} className="mx-auto text-slate-500" />
              <h3 className="mt-4 font-bold text-white">No matches found</h3>
              <p className="mt-2 text-sm text-slate-400">
                There are no matches in this category right now.
              </p>
            </div>
          ) : filter === "all" ? (
            <div className="space-y-10">
              {liveMatches.length > 0 && (
                <MatchSection
                  title="Live & Paused"
                  matches={liveMatches}
                  onMatchClick={openMatch}
                />
              )}

              {upcomingMatches.length > 0 && (
                <MatchSection
                  title="Upcoming Matches"
                  matches={upcomingMatches}
                  onMatchClick={openMatch}
                />
              )}

              {completedMatches.length > 0 && (
                <MatchSection
                  title="Completed Matches"
                  matches={completedMatches}
                  onMatchClick={openMatch}
                />
              )}
            </div>
          ) : (
            <MatchSection
              title={
                filters.find((item) => item.value === filter)?.label ||
                "Matches"
              }
              matches={filteredMatches}
              onMatchClick={openMatch}
            />
          )}
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="border-y border-white/[0.06] bg-[#101A2A] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-lime-300">
              More than a scoreboard
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Experience cricket differently.
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-400">
              Stay connected to the match with tools designed for following,
              understanding and enjoying every moment.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="rounded-2xl border border-white/[0.07] bg-[#151F30] p-5 transition hover:-translate-y-1 hover:border-lime-300/30"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime-300/10 text-lime-300">
                    <Icon size={21} />
                  </div>
                  <h3 className="mt-5 font-bold text-white">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-400">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-7 rounded-2xl border border-lime-300/15 bg-[#151F30] p-6 sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-lime-300">
              <Sparkles size={15} />
              Your game starts here
            </div>
            <h2 className="mt-4 text-2xl font-black tracking-tight sm:text-3xl">
              Don't just watch the game.
              <br />
              Be part of it.
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Create your account to make predictions, join conversations and
              explore match insights.
            </p>
          </div>

          <button
            onClick={() => navigate("/signup")}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-lime-300 px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-lime-200"
          >
            Get started <ArrowRight size={17} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.07] bg-[#080F1B]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-7 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <p className="font-black tracking-tight">
              krikbuzz<span className="text-lime-300">.</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              A smarter way to follow cricket.
            </p>
          </div>

          <div className="flex flex-wrap gap-5 text-xs text-slate-400">
            <button onClick={scrollToMatches} className="hover:text-white">
              Matches
            </button>
            <a href="#features" className="hover:text-white">
              Features
            </a>
            <button
              onClick={() => navigate("/login")}
              className="hover:text-white"
            >
              Log in
            </button>
            <button
              onClick={() => navigate("/signup")}
              className="hover:text-white"
            >
              Sign up
            </button>
          </div>

          <p className="text-xs text-slate-600">
            © {new Date().getFullYear()} Krikbuzz Live
          </p>
        </div>
      </footer>
    </main>
  );
}
