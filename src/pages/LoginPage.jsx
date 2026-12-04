import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { UtensilsCrossed, Mail, Lock, Eye, EyeOff, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === "admin") navigate("/admin", { replace: true });
      else if (user.role === "seller") navigate("/seller", { replace: true });
      else if (user.role === "delivery") navigate("/delivery/dashboard", { replace: true });
      else navigate("/", { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const loggedInUser = await login(form.email, form.password);
      if (loggedInUser?.role === "admin") {
        navigate("/admin", { replace: true });
      } else if (loggedInUser?.role === "seller") {
        navigate("/seller", { replace: true });
      } else if (loggedInUser?.role === "delivery") {
        navigate("/delivery/dashboard", { replace: true });
      } else {
        const destination =
          from &&
          !from.startsWith("/admin") &&
          !from.startsWith("/seller") &&
          !from.startsWith("/delivery")
            ? from
            : "/";
        navigate(destination, { replace: true });
      }
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] bg-[#0B0C0E] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2.5 justify-center">
            <div className="w-10 h-10 rounded-xl bg-[#C8A15A]/15 border border-[#C8A15A]/40 flex items-center justify-center text-[#E2BD75]">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <span className="font-editorial text-3xl font-bold text-gradient-gold">
              BiteBeam
            </span>
          </Link>
          <h2 className="mt-5 font-editorial text-2xl font-bold text-[#F5F2EB]">
            Welcome Back
          </h2>
          <p className="mt-1.5 text-sm text-zinc-400">
            Sign in to access curated dining, orders, or partner portals
          </p>
        </div>

        <div className="rounded-3xl bg-[#13151A] border border-white/10 shadow-2xl p-8 space-y-6">
          {error && (
            <div className="flex items-center gap-2 bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs p-3 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-[#F5F2EB] placeholder-zinc-500 focus:outline-none focus:border-[#C8A15A]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-[#F5F2EB] placeholder-zinc-500 focus:outline-none focus:border-[#C8A15A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-gold py-3 text-sm font-bold disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="pt-2">
            <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-2.5 text-center">
              Quick Demo Access
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "Customer", email: "customer@bitebeam.com" },
                { label: "Seller Portal", email: "seller@bitebeam.com" },
                { label: "Delivery Hub", email: "delivery@bitebeam.com" },
                { label: "Platform Admin", email: "admin@bitebeam.com" },
              ].map((demo) => (
                <button
                  key={demo.email}
                  type="button"
                  onClick={() => setForm({ email: demo.email, password: "password123" })}
                  className="text-xs py-2 px-3 rounded-xl bg-white/[0.04] hover:bg-[#C8A15A]/15 border border-white/10 hover:border-[#C8A15A]/40 text-zinc-300 hover:text-[#E2BD75] font-medium transition"
                >
                  {demo.label}
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-zinc-400 pt-3 border-t border-white/[0.08]">
            Do not have an account?{" "}
            <Link to="/register" className="text-[#E2BD75] font-semibold hover:underline">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
