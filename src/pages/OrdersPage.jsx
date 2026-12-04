import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Package, Clock, ArrowLeft, Navigation } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api`;

export default function OrdersPage() {
  const { orders: localOrders } = useCart();
  const { token } = useAuth();
  const [backendOrders, setBackendOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) return;
    const fetchMyOrders = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/orders/my-orders`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (Array.isArray(data)) {
          setBackendOrders(data);
        }
      } catch (err) {
        console.warn("Could not fetch backend orders:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyOrders();
  }, [token]);

  const combinedOrders = [
    ...backendOrders,
    ...localOrders.filter(
      (lo) => !backendOrders.some((bo) => bo._id === lo.id || bo._id === lo._id)
    ),
  ];

  if (!loading && combinedOrders.length === 0) {
    return (
      <div className="min-h-[75vh] bg-[#0B0C0E] flex flex-col items-center justify-center px-4 text-center">
        <Package className="w-16 h-16 text-[#C8A15A]/70 mb-4" />
        <h2 className="font-editorial text-2xl font-bold text-[#F5F2EB] mb-2">
          No orders yet
        </h2>
        <p className="text-sm text-zinc-400 mb-7">
          Your past and live orders will appear here.
        </p>
        <Link to="/menu" className="btn-gold px-7 py-3 text-sm">
          Explore Our Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F5F2EB] py-8 pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="w-10 h-10 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-zinc-300 hover:text-[#E2BD75]"
            >
              <ArrowLeft size={18} />
            </Link>
            <div>
              <h1 className="font-editorial text-2xl sm:text-3xl font-bold">
                Your Orders
              </h1>
              <p className="text-xs text-zinc-400">
                Track active deliveries and review past orders
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {combinedOrders.map((order) => {
            const orderId = order._id || order.id;
            const totalAmt = order.totalAmount || order.total || 0;
            const status = order.status || "confirmed";

            return (
              <div
                key={orderId}
                className="rounded-3xl bg-[#13151A] border border-white/[0.08] p-6 space-y-4"
              >
                <div className="flex flex-wrap justify-between items-center border-b border-white/[0.08] pb-4 gap-3">
                  <div>
                    <h2 className="font-editorial text-lg font-bold text-[#F5F2EB]">
                      {order.restaurantName ||
                        order.items?.[0]?.restaurantName ||
                        "BiteBeam Kitchen"}
                    </h2>
                    <span className="text-xs font-mono text-zinc-500">
                      Order #{String(orderId).slice(-8).toUpperCase()}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#C8A15A]/15 border border-[#C8A15A]/30 text-[#E2BD75]">
                      {status.replace(/_/g, " ").toUpperCase()}
                    </span>
                    <Link
                      to={`/track/${orderId}`}
                      className="btn-gold px-3.5 py-1.5 text-xs"
                    >
                      <Navigation size={13} />
                      <span>Track Live</span>
                    </Link>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-4">
                  <h3 className="font-semibold text-zinc-400 mb-2.5 text-[11px] uppercase tracking-wider">
                    Items Ordered
                  </h3>
                  <div className="space-y-1.5">
                    {order.items?.map((item, idx) => {
                      const itemName = item.name || item.dish?.name || "Dish";
                      const itemPrice = item.price ?? item.dish?.price ?? 0;
                      return (
                        <div key={idx} className="flex justify-between text-sm">
                          <span className="text-zinc-200">
                            {itemName} &times; {item.quantity}
                          </span>
                          <span className="font-semibold text-[#F5F2EB]">
                            ₹{(itemPrice * item.quantity).toFixed(0)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-between items-center pt-1 text-sm">
                  <div className="flex items-center gap-2 text-zinc-400 text-xs">
                    <Clock size={15} className="text-[#C8A15A]" />
                    <span>
                      ETA:{" "}
                      {order.estimatedDeliveryTime ||
                        order.estimatedDelivery ||
                        "25-35 mins"}
                    </span>
                  </div>
                  <span className="font-extrabold text-[#E2BD75] text-lg">
                    Total: ₹{Number(totalAmt).toFixed(0)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
