import { Link } from "react-router-dom";

export default function AuthLayout({ children, subtitle }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#B7F34A] text-xl font-black text-[#0B1220]">
            K
          </div>

          <span className="text-2xl font-bold tracking-tight">
            Krikbuzz<span className="text-[#B7F34A]">Live</span>
          </span>
        </Link>

        <div className="glass-card rounded-3xl p-6 sm:p-8">
          <p className="mb-6 text-center text-sm text-slate-400">{subtitle}</p>

          {children}
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          Your match. Your predictions. Your cricket community.
        </p>
      </div>
    </main>
  );
}
