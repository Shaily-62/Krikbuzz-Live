import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import AuthLayout from "../layouts/AuthLayout";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import GoogleSignIn from "../components/auth/GoogleSignIn";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
  const navigate = useNavigate();
  const { signup, getRoleHome } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const user = await signup({ name, email, password });

      toast.success("Account created successfully!");

      navigate(getRoleHome(user), { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = (user) => {
    navigate(getRoleHome(user), { replace: true });
  };

  return (
    <AuthLayout subtitle="Join the cricket community">
      <h1 className="mb-2 text-2xl font-bold">Create account</h1>

      <p className="mb-7 text-sm text-slate-400">
        Get ready to watch, predict and interact.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Full name"
          value={name}
          onChange={setName}
          placeholder="Your name"
          autoComplete="name"
        />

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
          placeholder="At least 8 characters"
          autoComplete="new-password"
        />

        <Button type="submit" loading={loading}>
          Create account
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-white/10" />
        <span className="text-xs text-slate-500">OR</span>
        <div className="h-px flex-1 bg-white/10" />
      </div>

      <GoogleSignIn onSuccess={handleGoogleSuccess} />

      <p className="mt-7 text-center text-sm text-slate-400">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-[#B7F34A] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
