import { Routes, Route } from "react-router-dom";

import Home from "../pages/Home";
import Login from "../pages/Login";
import Signup from "../pages/Signup";
import AdminDashboard from "../pages/AdminDashboard";
import NotFound from "../pages/NotFound";
import MatchCentre from "../pages/MatchCentre";
import FanDashboard from "../pages/FanDashboard";
import ProtectedRoute from "../routes/ProtectedRoute";
import GuestRoute from "../routes/GuestRoute";

// function FanDashboard() {
//   return (
//     <main className="min-h-screen">
//       <h1>Fan Dashboard</h1>
//     </main>
//   );
// }

export default function AppRouter() {
  return (
    <Routes>
      {/* Public landing page */}
      <Route path="/" element={<Home />} />

      {/* Guest-only pages */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Route>

      {/* Fan-only pages */}
      <Route element={<ProtectedRoute allowedRoles={["fan"]} />}>
        <Route path="/dashboard" element={<FanDashboard />} />
        <Route path="/matches/:matchId" element={<MatchCentre />} />
      </Route>

      {/* Admin-only pages */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route path="/admin" element={<AdminDashboard />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
