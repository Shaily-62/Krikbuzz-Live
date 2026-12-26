import { Routes, Route } from "react-router-dom";

import Home from "../pages/Home";
import Login from "../pages/Login";
import Signup from "../pages/Signup";
import AdminDashboard from "../pages/AdminDashboard";
import NotFound from "../pages/NotFound";

import ProtectedRoute from "../routes/ProtectedRoute";

function FanDashboard() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="glass-card rounded-2xl p-8 text-center">
        <h1 className="text-2xl font-bold">Welcome to Krikbuzz Live!</h1>
        <p className="mt-3 text-slate-400">
          Your fan dashboard will be built in Phase 3.
        </p>
      </div>
    </main>
  );
}

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<ProtectedRoute allowedRoles={["fan"]} />}>
        <Route path="/dashboard" element={<FanDashboard />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route path="/admin" element={<AdminDashboard />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
