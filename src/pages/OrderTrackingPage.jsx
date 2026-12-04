import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  MapPin, Package, CheckCircle, ChefHat, Truck, Navigation,
  Clock, Phone, ArrowLeft, Zap, ShoppingBag, Store, ShieldCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import LiveMap from "../components/LiveMap";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api`;

const STEPS = [
  { key: "confirmed", label: "Confirmed", icon: CheckCircle },
  { key: "preparing", label: "Preparing", icon: ChefHat },
  { key: "picked_up", label: "Picked Up", icon: ShoppingBag },
  { key: "on_the_way", label: "Out for Delivery", icon: Truck },
  { key: "delivered", label: "Delivered", icon: MapPin },
];

function StatusStepper({ status, deliveryStatus }) {
  let activeIndex = 0;
  if (status === "delivered" || deliveryStatus === "delivered") {
    activeIndex = 4;
  } else if (status === "on_the_way" || deliveryStatus === "out_for_delivery") {
    activeIndex = 3;
  } else if (deliveryStatus === "picked_up") {
    activeIndex = 2;
  } else if (status === "preparing") {
    activeIndex = 1;
  }

  return (
    <div className="relative py-4">
      <div className="absolute top-9 left-8 right-8 h-1 bg-white/10 -z-0 rounded-full" />
      <div
        className="absolute top-9 left-8 h-1 bg-[#C8A15A] -z-0 rounded-full transition-all duration-700"
        style={{ width: `${Math.min(activeIndex / (STEPS.length - 1), 1) * (100 - 16)}%` }}
      />
      <div className="relative z-10 flex justify-between">
        {STEPS.map((step, i) => {
          const Icon = step.icon;
          const done = i <= activeIndex;
          const isCurrent = i === activeIndex;
          return (
            <div key={step.key} className="flex flex-col items-center gap-2">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 ${
                  done
                    ? "bg-[#C8A15A] text-[#0B0C0E] shadow-lg shadow-[#C8A15A]/30"
                    : "bg-[#1C1F26] text-zinc-500 border border-white/10"
                } ${isCurrent ? "ring-4 ring-[#C8A15A]/25 scale-110" : ""}`}
              >
                <Icon size={17} />
              </div>
              <span
                className={`text-[11px] sm:text-xs font-semibold text-center ${
                  done ? "text-[#E2BD75]" : "text-zinc-500"
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function OrderTrackingPage() {
  const { orderId } = useParams();
  const { token } = useAuth();
  const { joinOrderRoom, onOrderStatusChanged, onLocationUpdated, connected } = useSocket();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [liveCoords, setLiveCoords] = useState(null);
  const [notification, setNotification] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/orders/track/${orderId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        setOrder(data);
        if (data.currentLatLng?.lat && data.currentLatLng?.lng) {
          setLiveCoords(data.currentLatLng);
        }
      } catch (err) {
        setError(err.message || "Could not load order");
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId, token]);

  useEffect(() => {
    if (orderId) joinOrderRoom(orderId);
  }, [orderId, joinOrderRoom]);

  useEffect(() => {
    const unsubLoc = onLocationUpdated((data) => {
      setLiveCoords({ lat: data.lat, lng: data.lng });
    });

    const unsubStatus = onOrderStatusChanged((data) => {
      if (!data.orderId || data.orderId === orderId || data.orderId?.toString() === orderId) {
        setOrder((prev) =>
          prev
            ? {
                ...prev,
                status: data.status || prev.status,
                deliveryStatus: data.deliveryStatus || prev.deliveryStatus,
                estimatedDeliveryTime:
                  data.estimatedDeliveryTime || prev.estimatedDeliveryTime,
                deliveryPartnerId: data.deliveryPartner || prev.deliveryPartnerId,
              }
            : prev
        );
        setNotification(data.message || "Order status updated!");
        setTimeout(() => setNotification(""), 6000);
      }
    });

    return () => {
      unsubLoc();
      unsubStatus();
    };
  }, [orderId, onLocationUpdated, onOrderStatusChanged]);

  if (loading) {
    return (
      <div className="min-h-[75vh] bg-[#0B0C0E] flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 border-4 border-[#C8A15A] border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-semibold text-zinc-400">
          Connecting to live tracking...
        </p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-[75vh] bg-[#0B0C0E] flex flex-col items-center justify-center px-4 text-center">
        <Package size={48} className="text-[#C8A15A]/70 mb-4" />
        <h2 className="font-editorial text-2xl font-bold text-[#F5F2EB] mb-1">
          Order Not Found
        </h2>
        <p className="text-zinc-400 mb-6 text-sm">
          {error || "Could not locate this order."}
        </p>
        <Link to="/orders" className="btn-gold px-5 py-2.5 text-sm">
          <ArrowLeft size={16} /> Back to My Orders
        </Link>
      </div>
    );
  }

  const isDelivered =
    order.status === "delivered" || order.deliveryStatus === "delivered";
  const partnerName = order.deliveryPartnerId?.name || "Delivery Partner";
  const partnerPhone = order.deliveryPartnerId?.phone || "+91 9876543210";

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F5F2EB] py-8 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
        {/* Header bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to="/orders"
              className="w-10 h-10 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-zinc-300 hover:text-[#E2BD75]"
            >
              <ArrowLeft size={18} />
            </Link>
            <div>
              <h1 className="font-editorial text-2xl font-bold">
                Live Order Tracking
              </h1>
              <p className="text-xs text-zinc-500 font-mono">
                Order #{order._id?.slice(-8).toUpperCase()}
              </p>
            </div>
          </div>

          <div
            className={`flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full border ${
              connected
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                : "bg-white/[0.04] text-zinc-400 border-white/10"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                connected ? "bg-emerald-400 animate-pulse" : "bg-zinc-500"
              }`}
            />
            {connected ? "Live Connected" : "Connecting..."}
          </div>
        </div>

        {notification && (
          <div className="rounded-2xl px-5 py-3.5 bg-[#C8A15A]/15 border border-[#C8A15A]/40 text-[#E2BD75] text-sm font-semibold flex items-center gap-3">
            <Zap size={18} className="shrink-0" />
            <span>{notification}</span>
          </div>
        )}

        {/* Stepper Card */}
        <div className="rounded-3xl bg-[#13151A] border border-white/[0.08] p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold text-base text-[#F5F2EB]">
              Order Journey
            </h2>
            <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#C8A15A]/15 border border-[#C8A15A]/30 text-[#E2BD75]">
              {order.status?.replace(/_/g, " ").toUpperCase()}
            </span>
          </div>
          <StatusStepper status={order.status} deliveryStatus={order.deliveryStatus} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Map */}
          <div className="lg:col-span-7 rounded-3xl bg-[#13151A] border border-white/[0.08] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Navigation className="text-[#C8A15A]" size={18} />
                <h3 className="font-semibold text-[#F5F2EB]">Live Delivery Route</h3>
              </div>
              <div className="text-xs text-zinc-400 flex items-center gap-1.5">
                <Clock size={14} className="text-[#C8A15A]" />
                <span>
                  ETA:{" "}
                  <strong className="text-[#E2BD75]">
                    {order.estimatedDeliveryTime ||
                      order.estimatedDelivery ||
                      "20-30 mins"}
                  </strong>
                </span>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-white/10">
              <LiveMap
                restaurantName={order.restaurant?.name || order.restaurantName}
                restaurantLocation={order.restaurant?.location}
                deliveryAddress={order.deliveryAddress}
                bikeCoords={liveCoords}
                deliveryPartnerName={partnerName}
                deliveryStatus={order.deliveryStatus || order.status}
                height="440px"
              />
            </div>

            <p className="text-xs text-zinc-400 text-center">
              {isDelivered
                ? "Order delivered to your doorstep. Enjoy your meal."
                : "Rider coordinates update in real-time as your order approaches."}
            </p>
          </div>

          {/* Right Details */}
          <div className="lg:col-span-5 space-y-5">
            {order.deliveryPartnerId && (
              <div className="rounded-3xl bg-[#13151A] border border-white/[0.08] p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-[#C8A15A]/15 border border-[#C8A15A]/30 text-[#E2BD75] flex items-center justify-center">
                    <Truck size={22} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-[#F5F2EB] text-sm">
                        {partnerName}
                      </h4>
                      <span className="text-[10px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                        <ShieldCheck size={11} /> Verified
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      BiteBeam Express Rider
                    </p>
                  </div>
                </div>
                <a
                  href={`tel:${partnerPhone}`}
                  className="btn-outline-gold px-3.5 py-2 text-xs"
                >
                  <Phone size={13} /> Call
                </a>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#13151A] border border-white/[0.08] p-4 space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                  <Store size={13} className="text-[#C8A15A]" /> Kitchen
                </p>
                <p className="font-bold text-sm text-[#F5F2EB]">
                  {order.restaurant?.name || order.restaurantName}
                </p>
                <p className="text-xs text-zinc-400">
                  {order.restaurant?.location || "Kannur, Kerala"}
                </p>
              </div>

              <div className="rounded-2xl bg-[#13151A] border border-white/[0.08] p-4 space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                  <MapPin size={13} className="text-[#C8A15A]" /> Destination
                </p>
                <p className="font-bold text-sm text-[#F5F2EB]">
                  {order.user?.name || "Customer"}
                </p>
                <p className="text-xs text-zinc-400">{order.deliveryAddress}</p>
              </div>
            </div>

            <div className="rounded-3xl bg-[#13151A] border border-white/[0.08] p-5 space-y-3">
              <h3 className="font-semibold text-sm text-[#F5F2EB] flex items-center gap-2">
                <ShoppingBag size={16} className="text-[#C8A15A]" />
                Order Items ({order.items?.length || 0})
              </h3>
              <div className="space-y-2">
                {order.items?.map((item, i) => (
                  <div
                    key={i}
                    className="flex justify-between text-xs sm:text-sm border-b border-white/[0.06] pb-2"
                  >
                    <span className="text-zinc-300">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-semibold text-[#F5F2EB]">
                      ₹{(item.price * item.quantity).toFixed(0)}
                    </span>
                  </div>
                ))}
                <div className="pt-1 flex justify-between items-center font-bold">
                  <span className="text-zinc-300">Total Amount</span>
                  <span className="text-[#E2BD75] text-lg">
                    ₹{order.totalAmount?.toFixed(0)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
