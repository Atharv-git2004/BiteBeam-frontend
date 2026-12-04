import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Users, ShoppingBag, Store, TrendingUp, Trash2,
  ArrowLeft, Loader2, AlertCircle, Shield, CheckCircle, Search,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const ROLE_COLORS = {
  user: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  seller: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  delivery: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  admin: "bg-[#C8A15A]/20 text-[#E2BD75] border-[#C8A15A]/40",
};

export default function AdminDashboard() {
  const { user, authFetch } = useAuth();
  const [tab, setTab] = useState("stats");
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [statsData, usersData] = await Promise.all([
        authFetch("/admin/stats"),
        authFetch("/admin/users"),
      ]);
      setStats(statsData);
      setUsers(usersData);
    } catch {
      setError("Failed to load platform stats. Ensure backend server is active.");
    } finally {
      setLoading(false);
    }
  };

  const showMsg = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(""), 3000);
  };

  const changeRole = async (userId, newRole) => {
    setUpdatingId(userId);
    try {
      const updated = await authFetch(`/admin/users/${userId}/role`, {
        method: "PUT",
        body: JSON.stringify({ role: newRole }),
      });
      setUsers((prev) => prev.map((u) => (u._id === updated._id ? updated : u)));
      showMsg(`Role updated to ${newRole}`);
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteUser = async (userId) => {
    if (!confirm("Permanently delete this user?")) return;
    try {
      await authFetch(`/admin/users/${userId}`, { method: "DELETE" });
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      showMsg("User removed");
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const STAT_CARDS = stats
    ? [
        { label: "Total Revenue", value: `₹${stats.totalRevenue.toLocaleString()}`, icon: TrendingUp },
        { label: "Customers", value: stats.totalUsers, icon: Users },
        { label: "Sellers", value: stats.totalSellers, icon: Store },
        { label: "Total Orders", value: stats.totalOrders, icon: ShoppingBag },
        { label: "Active Orders", value: stats.activeOrders, icon: TrendingUp },
        { label: "Kitchens", value: stats.totalRestaurants, icon: Store },
      ]
    : [];

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F5F2EB] pb-20">
      <div className="bg-[#121418]/95 backdrop-blur-xl border-b border-white/10 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="w-9 h-9 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-zinc-300 hover:text-[#E2BD75]"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="flex items-center gap-2.5">
              <Shield className="w-5 h-5 text-[#C8A15A]" />
              <div>
                <h1 className="font-editorial text-xl font-bold">Admin Console</h1>
                <p className="text-xs text-zinc-400">BiteBeam Platform Governance</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {success && (
              <span className="text-xs font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1.5 rounded-full flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5" />
                {success}
              </span>
            )}
            <div className="px-3 py-1 rounded-full bg-[#C8A15A]/15 border border-[#C8A15A]/30 text-xs font-bold text-[#E2BD75]">
              {user?.name || "Admin"}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex gap-2">
          {[
            { id: "stats", label: "Platform Overview", icon: TrendingUp },
            { id: "users", label: "Users & Roles", icon: Users },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 transition ${
                tab === t.id
                  ? "border-[#C8A15A] text-[#E2BD75]"
                  : "border-transparent text-zinc-400 hover:text-white"
              }`}
            >
              <t.icon className="w-4 h-4" />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 text-[#C8A15A] animate-spin" />
          </div>
        ) : error ? (
          <div className="rounded-2xl bg-rose-500/10 border border-rose-500/30 p-6 flex items-start gap-3 text-rose-300 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">{error}</p>
            </div>
          </div>
        ) : tab === "stats" ? (
          <div className="space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {STAT_CARDS.map((card) => (
                <div
                  key={card.label}
                  className="rounded-2xl bg-[#13151A] border border-white/[0.08] p-6 space-y-2"
                >
                  <card.icon className="w-5 h-5 text-[#C8A15A]" />
                  <p className="font-editorial text-3xl font-bold text-[#F5F2EB]">
                    {card.value}
                  </p>
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    {card.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-[#13151A] border border-white/[0.08] p-6">
              <h3 className="font-editorial text-lg font-bold mb-4">Recent Members</h3>
              <div className="divide-y divide-white/[0.06]">
                {users.slice(0, 5).map((u) => (
                  <div key={u._id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-semibold text-[#F5F2EB]">{u.name}</p>
                      <p className="text-xs text-zinc-400">{u.email}</p>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                        ROLE_COLORS[u.role] || "bg-white/5 text-zinc-300 border-white/10"
                      }`}
                    >
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 className="font-editorial text-xl font-bold">
                All Users ({users.length})
              </h2>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name or email..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A]"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-[#13151A] border border-white/[0.08] overflow-hidden divide-y divide-white/[0.06]">
              {filteredUsers.map((u) => (
                <div
                  key={u._id}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#F5F2EB]">{u.name}</p>
                    <p className="text-xs text-zinc-400">{u.email}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <select
                      value={u.role}
                      disabled={u._id === user?._id || updatingId === u._id}
                      onChange={(e) => changeRole(u._id, e.target.value)}
                      className="text-xs font-bold px-3 py-1.5 rounded-lg bg-[#1C1F26] border border-white/15 text-[#E2BD75]"
                    >
                      <option value="user">user</option>
                      <option value="seller">seller</option>
                      <option value="delivery">delivery</option>
                      <option value="admin">admin</option>
                    </select>

                    {u._id !== user?._id && (
                      <button
                        onClick={() => deleteUser(u._id)}
                        className="p-2 text-rose-400 hover:bg-rose-500/15 rounded-lg transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
