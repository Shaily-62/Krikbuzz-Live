import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center">
      <h1 className="text-6xl font-black text-[#B7F34A]">404</h1>
      <p className="mt-3 text-slate-400">Page not found</p>
      <Link to="/" className="mt-6 text-[#B7F34A]">
        Return home
      </Link>
    </main>
  );
}
