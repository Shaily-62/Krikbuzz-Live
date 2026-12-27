import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import AuthLayout from "../layouts/AuthLayout";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import GoogleSignIn from "../components/auth/GoogleSignIn";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login, user, loading: authLoading, getRoleHome } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      navigate(getRoleHome(user), { replace: true });
    }
  }, [user, authLoading, navigate, getRoleHome]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const loggedInUser = await login({ email, password });

      toast.success("Welcome back!");

      navigate(getRoleHome(loggedInUser), { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = (loggedInUser) => {
    navigate(getRoleHome(loggedInUser), { replace: true });
  };

  if (authLoading || user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1220]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-[#B7F34A]" />
      </div>
    );
  }

  return (
    <AuthLayout subtitle="Sign in to follow every moment of the game">
      <h1 className="mb-2 text-2xl font-bold">Welcome back</h1>

      <p className="mb-7 text-sm text-slate-400">
        Login to your Krikbuzz Live account.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Email address"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          autoComplete="email"
        />

        <Input
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="Enter your password"
          autoComplete="current-password"
        />

        <Button type="submit" loading={loading}>
          Sign in
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-white/10" />
        <span className="text-xs text-slate-500">OR</span>
        <div className="h-px flex-1 bg-white/10" />
      </div>

      <GoogleSignIn onSuccess={handleGoogleSuccess} />

      <p className="mt-7 text-center text-sm text-slate-400">
        Don't have an account?{" "}
        <Link
          to="/signup"
          className="font-semibold text-[#B7F34A] hover:underline"
        >
          Create account
        </Link>
      </p>
    </AuthLayout>
  );
}
