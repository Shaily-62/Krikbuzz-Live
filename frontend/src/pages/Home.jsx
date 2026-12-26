import { Link } from "react-router-dom";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#B7F34A] text-3xl font-black text-[#0B1220]">
        K
      </div>

      <h1 className="text-4xl font-black">
        Krikbuzz<span className="text-[#B7F34A]">Live</span>
      </h1>

      <p className="mt-4 max-w-sm text-slate-400">
        Watch cricket. Predict every over. Experience it together.
      </p>

      <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
        <Link
          to="/login"
          className="rounded-xl bg-[#B7F34A] px-6 py-3 font-bold text-[#0B1220]"
        >
          Sign in
        </Link>

        <Link
          to="/signup"
          className="rounded-xl border border-white/10 bg-white/5 px-6 py-3 font-semibold"
        >
          Create account
        </Link>
      </div>
    </main>
  );
}
