import { useAuth } from "../context/AuthContext";
import Button from "../components/common/Button";

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  return (
    <main className="min-h-screen p-6">
      <div className="mx-auto max-w-5xl">
        <div className="glass-card rounded-2xl p-6">
          <p className="text-sm text-[#B7F34A]">ADMIN PANEL</p>

          <h1 className="mt-3 text-3xl font-bold">Welcome, {user.name}</h1>

          <p className="mt-2 text-slate-400">
            Admin authentication is working.
          </p>

          <div className="mt-6 max-w-xs">
            <Button onClick={logout} variant="secondary">
              Logout
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
