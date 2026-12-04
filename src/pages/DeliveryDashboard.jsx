import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Package, MapPin, Phone, User, CheckCircle, Truck, Navigation,
  ShoppingBag, ChefHat, AlertCircle, RefreshCw, Play, Square,
  Sparkles, ArrowRight, X, Bell, Wifi, WifiOff,
  DollarSign, Activity, Star, QrCode, Banknote, CreditCard,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import LiveMap from "../components/LiveMap";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api`;
const ALARM_SOUND_URL = "https://actions.google.com/sounds/v1/alarms/beep_short.ogg";

// ─── Simulated Kannur delivery route ─────────────────────────────────────────
const SIMULATED_ROUTE = [
  { lat: 11.8689, lng: 75.3712 },
  { lat: 11.8702, lng: 75.3705 },
  { lat: 11.8718, lng: 75.3692 },
  { lat: 11.8735, lng: 75.3681 },
  { lat: 11.8752, lng: 75.3670 },
  { lat: 11.8770, lng: 75.3658 },
  { lat: 11.8788, lng: 75.3645 },
  { lat: 11.8805, lng: 75.3633 },
  { lat: 11.8825, lng: 75.3621 },
];

// ─── Status badge ─────────────────────────────────────────────────────────────
function statusBadge(ds) {
  const map = {
    unassigned:       { label: "Awaiting Pickup",  cls: "bg-amber-500/15 text-amber-400 border-amber-500/25" },
    assigned:         { label: "Assigned to You",  cls: "bg-sky-500/15 text-sky-400 border-sky-500/25" },
    picked_up:        { label: "Picked Up",        cls: "bg-violet-500/15 text-violet-400 border-violet-500/25" },
    out_for_delivery: { label: "Out for Delivery", cls: "bg-teal-500/15 text-teal-400 border-teal-500/25" },
    delivered:        { label: "Delivered ✓",      cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  };
  const s = map[ds] || { label: ds, cls: "bg-white/5 text-slate-400 border-white/10" };
  return (
    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${s.cls}`}>
      {s.label}
    </span>
  );
}

// ─── Stat card ────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, accent = "#f59e0b", glowColor = "rgba(245,158,11,0.15)" }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: `0 0 24px ${glowColor}`,
      }}
      className="rounded-3xl p-5 flex items-center gap-4"
    >
      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
        style={{ background: glowColor, border: `1px solid ${accent}30` }}
      >
        <Icon className="w-6 h-6" style={{ color: accent }} />
      </div>
      <div>
        <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest">{label}</p>
        <p className="text-2xl font-black" style={{ color: accent }}>{value}</p>
      </div>
    </motion.div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Payment Collection Modal — Obsidian Luxury
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function PaymentModal({ order, onConfirm, onCancel, submitting }) {
  const [method, setMethod] = useState(null); // "upi" | "cash"
  const amount = order.totalAmount?.toFixed(0) || "0";

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(20px)" }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.85, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className="max-w-sm w-full rounded-3xl overflow-hidden"
        style={{
          background: "rgba(245,158,11,0.06)",
          border: "1px solid rgba(245,158,11,0.2)",
          boxShadow: "0 0 60px rgba(245,158,11,0.15)",
        }}
      >
        {/* Header */}
        <div
          className="p-6 relative"
          style={{ background: "linear-gradient(135deg,rgba(245,158,11,0.15),rgba(217,119,6,0.1))", borderBottom: "1px solid rgba(245,158,11,0.15)" }}
        >
          <button
            onClick={onCancel}
            className="absolute top-4 right-4 p-1.5 rounded-full transition-colors"
            style={{ background: "rgba(255,255,255,0.08)" }}
          >
            <X className="w-4 h-4 text-slate-400" />
          </button>
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center"
              style={{ background: "rgba(245,158,11,0.2)", border: "1px solid rgba(245,158,11,0.3)" }}
            >
              <DollarSign className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white">Collect Payment</h2>
              <p className="text-xs text-slate-500">Order #{order._id?.slice(-8).toUpperCase()}</p>
            </div>
          </div>
          <div
            className="rounded-2xl px-4 py-3 text-center"
            style={{ background: "rgba(0,0,0,0.3)", border: "1px solid rgba(245,158,11,0.15)" }}
          >
            <p className="text-xs text-slate-500 mb-0.5">Amount to Collect</p>
            <p className="text-3xl font-black text-amber-400">₹{amount}</p>
            <p className="text-xs text-slate-600 mt-0.5">
              {order.restaurantName} • {order.items?.length || 0} items
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <p className="text-sm font-semibold text-slate-500 text-center">
            Choose payment method collected from customer:
          </p>

          {/* UPI / QR Option */}
          <button
            onClick={() => setMethod("upi")}
            className="w-full p-4 rounded-2xl flex items-center gap-4 text-left transition-all"
            style={{
              background: method === "upi" ? "rgba(16,185,129,0.08)" : "rgba(255,255,255,0.03)",
              border: method === "upi" ? "1px solid rgba(16,185,129,0.4)" : "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.2)" }}
            >
              <QrCode className="w-6 h-6 text-emerald-400" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-white text-sm">UPI / QR Code</p>
              <p className="text-xs text-slate-500">Customer paid via QR scan, PhonePe, GPay, or any UPI app</p>
            </div>
            {method === "upi" && <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />}
          </button>

          {/* QR Code Display */}
          {method === "upi" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl p-5 flex flex-col items-center gap-3"
              style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(245,158,11,0.15)" }}
            >
              <div className="text-4xl">📱</div>
              <p className="text-sm font-black text-amber-400">Scan to Pay ₹{amount}</p>
              <p className="text-xs text-slate-500">UPI ID: bitebeam@upi</p>
              <div className="flex gap-2">
                {["GPay", "PhonePe", "Paytm"].map((app) => (
                  <span
                    key={app}
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                    style={{ background: "rgba(255,255,255,0.06)", color: "#64748b", border: "1px solid rgba(255,255,255,0.08)" }}
                  >
                    {app}
                  </span>
                ))}
              </div>
            </motion.div>
          )}

          {/* Cash Option */}
          <button
            onClick={() => setMethod("cash")}
            className="w-full p-4 rounded-2xl flex items-center gap-4 text-left transition-all"
            style={{
              background: method === "cash" ? "rgba(245,158,11,0.08)" : "rgba(255,255,255,0.03)",
              border: method === "cash" ? "1px solid rgba(245,158,11,0.4)" : "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: "rgba(245,158,11,0.12)", border: "1px solid rgba(245,158,11,0.2)" }}
            >
              <Banknote className="w-6 h-6 text-amber-400" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-white text-sm">Cash on Delivery</p>
              <p className="text-xs text-slate-500">Customer paid ₹{amount} in cash to you</p>
            </div>
            {method === "cash" && <CheckCircle className="w-5 h-5 text-amber-400 shrink-0" />}
          </button>

          {/* Cash confirmation note */}
          {method === "cash" && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-2 rounded-xl px-4 py-3 text-xs font-medium"
              style={{
                background: "rgba(16,185,129,0.08)",
                border: "1px solid rgba(16,185,129,0.2)",
                color: "#6ee7b7",
              }}
            >
              <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
              <span>Confirm you have received ₹{amount} cash from the customer before proceeding.</span>
            </motion.div>
          )}

          {/* Confirm Button */}
          <button
            onClick={() => method && onConfirm(method)}
            disabled={!method || submitting}
            className="w-full py-4 rounded-2xl font-black text-base transition-all flex items-center justify-center gap-2"
            style={
              method
                ? {
                    background: "linear-gradient(135deg,#10b981,#059669)",
                    color: "#fff",
                    boxShadow: "0 8px 24px rgba(16,185,129,0.25)",
                  }
                : { background: "rgba(255,255,255,0.05)", color: "#475569", cursor: "not-allowed" }
            }
          >
            {submitting ? (
              <><RefreshCw className="w-5 h-5 animate-spin" /> Recording payment...</>
            ) : (
              <><CheckCircle className="w-5 h-5" /> Confirm &amp; Mark Delivered</>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Incoming Order Alert Modal — Obsidian Luxury
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function IncomingOrderModal({ alertData, onAccept, onReject, accepting }) {
  const audioRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!alertData) return;
    const playAlarm = () => {
      try {
        if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
        const audio = new Audio(ALARM_SOUND_URL);
        audio.volume = 0.9;
        audioRef.current = audio;
        audio.play().catch(() => {});
      } catch (e) {}
    };
    playAlarm();
    intervalRef.current = setInterval(playAlarm, 2500);
    return () => {
      clearInterval(intervalRef.current);
      if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    };
  }, [alertData]);

  if (!alertData) return null;

  const stopSound = () => {
    clearInterval(intervalRef.current);
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(20px)" }}
    >
      {/* Pulsing amber ring */}
      <div
        className="absolute rounded-full"
        style={{
          width: 420,
          height: 420,
          border: "2px solid rgba(245,158,11,0.15)",
          animation: "pulse-ring 2s ease-out infinite",
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: 500,
          height: 500,
          border: "1px solid rgba(245,158,11,0.08)",
          animation: "pulse-ring 2s ease-out infinite 0.5s",
        }}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className="max-w-md w-full rounded-3xl overflow-hidden relative z-10"
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(245,158,11,0.3)",
          boxShadow: "0 0 60px rgba(245,158,11,0.2)",
        }}
      >
        {/* Header */}
        <div
          className="p-8 text-center relative"
          style={{ background: "rgba(245,158,11,0.08)", borderBottom: "1px solid rgba(245,158,11,0.15)" }}
        >
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 1.2 }}
            className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)", boxShadow: "0 0 30px rgba(245,158,11,0.4)" }}
          >
            <Bell className="w-8 h-8 text-white" />
          </motion.div>
          <h2 className="text-xl font-black text-amber-400">🔔 New Order Incoming!</h2>
          <p className="text-sm text-slate-500 mt-1">A customer needs delivery now</p>
        </div>

        {/* Order details */}
        <div className="p-6 space-y-4">
          <div
            className="rounded-2xl p-4 space-y-3"
            style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.06)" }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ChefHat size={16} className="text-amber-400" />
                <span className="font-bold text-white text-sm">{alertData.restaurantName}</span>
              </div>
              <span className="text-lg font-black text-emerald-400">₹{alertData.totalAmount}</span>
            </div>
            <div className="text-xs text-slate-500 space-y-1.5">
              <p className="flex items-center gap-1.5">
                <MapPin size={12} className="text-amber-400 shrink-0" />
                <span>Pickup: {alertData.restaurantLocation || "Fort Road, Kannur"}</span>
              </p>
              <p className="flex items-center gap-1.5">
                <MapPin size={12} className="text-rose-400 shrink-0" />
                <span>Drop: {alertData.deliveryAddress}</span>
              </p>
              <p className="flex items-center gap-1.5">
                <User size={12} className="text-sky-400 shrink-0" />
                <span>Customer: {alertData.customerName}</span>
              </p>
              <p className="flex items-center gap-1.5">
                <ShoppingBag size={12} className="text-violet-400 shrink-0" />
                <span>{alertData.itemsCount || 1} items</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => { stopSound(); onReject(); }}
              className="py-3.5 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2"
              style={{
                background: "rgba(239,68,68,0.08)",
                border: "1px solid rgba(239,68,68,0.2)",
                color: "#f87171",
              }}
            >
              <X size={16} /> ✗ Skip
            </button>
            <button
              onClick={() => { stopSound(); onAccept(alertData.orderId || alertData._id); }}
              disabled={accepting}
              className="py-3.5 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              style={{
                background: "linear-gradient(135deg,#10b981,#059669)",
                color: "#fff",
                boxShadow: "0 8px 20px rgba(16,185,129,0.25)",
              }}
            >
              {accepting ? <RefreshCw size={16} className="animate-spin" /> : <CheckCircle size={16} />}
              {accepting ? "Accepting..." : "✓ Accept Run"}
            </button>
          </div>
        </div>
      </motion.div>

      <style>{`
        @keyframes pulse-ring {
          0% { transform: scale(0.8); opacity: 0.8; }
          80% { opacity: 0; }
          100% { transform: scale(1.2); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Active Order Panel — GPS + Status + Payment Flow
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function ActiveOrderPanel({ order, onBack, onStatusUpdated }) {
  const { token, user } = useAuth();
  const { emitLocationUpdate, connected } = useSocket();

  const [estimatedTime] = useState(order.estimatedDeliveryTime || "15-20 mins");
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [currentCoords, setCurrentCoords] = useState(
    order.currentLatLng?.lat ? order.currentLatLng : SIMULATED_ROUTE[0]
  );

  // GPS
  const [realGpsActive, setRealGpsActive] = useState(false);
  const [gpsError, setGpsError] = useState("");
  const watchIdRef = useRef(null);

  // Simulation
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStep, setSimStep] = useState(0);
  const simTimerRef = useRef(null);

  // Payment Modal
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentSubmitting, setPaymentSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
      if (simTimerRef.current !== null) clearInterval(simTimerRef.current);
    };
  }, []);

  const stopSimulation = () => {
    if (simTimerRef.current !== null) { clearInterval(simTimerRef.current); simTimerRef.current = null; }
    setIsSimulating(false);
  };

  const toggleRealGps = () => {
    if (realGpsActive) {
      if (watchIdRef.current !== null) { navigator.geolocation.clearWatch(watchIdRef.current); watchIdRef.current = null; }
      setRealGpsActive(false);
      return;
    }
    if (!navigator.geolocation) { setGpsError("Geolocation not supported"); return; }
    setGpsError("");
    setRealGpsActive(true);
    stopSimulation();
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCurrentCoords(coords);
        emitLocationUpdate({ orderId: order._id, ...coords, deliveryPartnerId: user?._id });
        fetch(`${API_URL}/delivery/order/${order._id}/location`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify(coords),
        }).catch(() => {});
      },
      (err) => { setGpsError(`GPS Error: ${err.message}`); setRealGpsActive(false); },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );
  };

  const startSimulation = () => {
    if (isSimulating) { stopSimulation(); return; }
    if (realGpsActive) { navigator.geolocation.clearWatch(watchIdRef.current); setRealGpsActive(false); }
    setIsSimulating(true);
    let stepIndex = 0;
    simTimerRef.current = setInterval(() => {
      if (stepIndex >= SIMULATED_ROUTE.length) {
        clearInterval(simTimerRef.current); simTimerRef.current = null;
        setIsSimulating(false); return;
      }
      const pt = SIMULATED_ROUTE[stepIndex];
      setCurrentCoords(pt);
      setSimStep(stepIndex);
      emitLocationUpdate({ orderId: order._id, lat: pt.lat, lng: pt.lng, deliveryPartnerId: user?._id });
      fetch(`${API_URL}/delivery/order/${order._id}/location`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(pt),
      }).catch(() => {});
      stepIndex++;
    }, 1800);
  };

  const updateStatus = async (statusKey) => {
    if (statusKey === "delivered") {
      setShowPaymentModal(true);
      return;
    }
    setUpdating(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/delivery/order/${order._id}/delivery-status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ deliveryStatus: statusKey, estimatedDeliveryTime: estimatedTime }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update");
      onStatusUpdated(data);
      if (statusKey === "picked_up" || statusKey === "out_for_delivery") {
        if (!isSimulating && !realGpsActive) startSimulation();
      }
    } catch (err) { setError(err.message); }
    finally { setUpdating(false); }
  };

  const handlePaymentConfirm = async (method) => {
    setPaymentSubmitting(true);
    try {
      const paymentMethod = method === "upi" ? "UPI QR" : "Cash on Delivery";
      const paymentCollectedBy = method === "cash" ? "delivery_partner" : "customer";

      const res = await fetch(`${API_URL}/delivery/order/${order._id}/collect-payment`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ paymentMethod, paymentCollectedBy }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Payment confirmation failed");

      stopSimulation();
      setShowPaymentModal(false);
      onStatusUpdated(data);
    } catch (err) {
      setError(err.message);
      setShowPaymentModal(false);
    } finally { setPaymentSubmitting(false); }
  };

  const ds = order.deliveryStatus || "assigned";
  const progress = Math.round((simStep / (SIMULATED_ROUTE.length - 1)) * 100);
  const isDelivered = ds === "delivered";

  const glassStyle = {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.08)",
  };

  return (
    <div
      className="fixed inset-0 z-40 overflow-y-auto"
      style={{ background: "rgba(5,5,5,0.97)", backdropFilter: "blur(32px)" }}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2.5 rounded-2xl transition-colors"
            style={glassStyle}
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
          <div>
            <p className="text-xs text-slate-600 font-semibold uppercase tracking-widest">Active Delivery</p>
            <h2 className="text-xl font-black text-white">{order.restaurantName || "Restaurant"}</h2>
          </div>
          <div className="ml-auto">{statusBadge(ds)}</div>
        </div>

        {/* Order Header Card */}
        <div className="rounded-3xl p-6" style={glassStyle}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-mono text-slate-600">ORDER #{order._id?.slice(-8).toUpperCase()}</span>
              <p className="text-xs text-slate-500 mt-1">
                Total: <strong className="text-amber-400">₹{order.totalAmount?.toFixed(0)}</strong> • {order.items?.length || 0} Items
              </p>
              {isDelivered && order.paymentStatus === "paid" && (
                <span
                  className="inline-flex items-center gap-1 mt-2 text-[11px] font-bold px-2.5 py-1 rounded-full"
                  style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", color: "#34d399" }}
                >
                  <CheckCircle className="w-3 h-3" /> Payment Collected
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Pickup & Drop */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl p-5 space-y-2" style={glassStyle}>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 uppercase tracking-wider">
              <ChefHat size={14} className="text-amber-400" />
              <span>1. Pickup Restaurant</span>
            </div>
            <p className="font-bold text-white">{order.restaurant?.name || order.restaurantName}</p>
            <p className="text-xs text-slate-500 flex items-start gap-1">
              <MapPin size={12} className="text-amber-400 shrink-0 mt-0.5" />
              <span>{order.restaurant?.location || "Fort Road, Kannur"}</span>
            </p>
          </div>
          <div className="rounded-2xl p-5 space-y-2" style={glassStyle}>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 uppercase tracking-wider">
              <User size={14} className="text-rose-400" />
              <span>2. Customer Drop</span>
            </div>
            <p className="font-bold text-white">{order.user?.name || "Customer"}</p>
            <p className="text-xs text-slate-500 flex items-start gap-1">
              <MapPin size={12} className="text-rose-400 shrink-0 mt-0.5" />
              <span>{order.deliveryAddress || "Kannur, Kerala"}</span>
            </p>
            {order.user?.phone && (
              <a
                href={`tel:${order.user.phone}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold pt-1"
                style={{ color: "#f59e0b" }}
              >
                <Phone size={12} /> Call ({order.user.phone})
              </a>
            )}
          </div>
        </div>

        {/* Status Flow Controls */}
        <div className="rounded-3xl p-6 space-y-4" style={glassStyle}>
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Delivery Flow</h3>
            <span className="text-xs text-slate-600">Real-time push to customer</span>
          </div>

          {error && (
            <div
              className="flex items-center gap-2 text-red-400 text-xs p-3 rounded-xl"
              style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}
            >
              <AlertCircle size={14} /> <span>{error}</span>
            </div>
          )}

          {isDelivered ? (
            <div
              className="flex items-center justify-center gap-3 py-6 rounded-2xl"
              style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)" }}
            >
              <span className="text-3xl">🎉</span>
              <div>
                <p className="font-black text-emerald-400 text-base">Order Delivered!</p>
                <p className="text-xs text-slate-500">
                  Payment: <span className="font-bold text-emerald-300">{order.paymentMethod || "Confirmed"}</span>
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { key: "picked_up",        label: "Picked Up ✓",         icon: ShoppingBag, grad: "linear-gradient(135deg,#8b5cf6,#7c3aed)", glow: "rgba(139,92,246,0.25)" },
                { key: "out_for_delivery", label: "Out for Delivery 🚀",  icon: Truck,       grad: "linear-gradient(135deg,#f59e0b,#d97706)", glow: "rgba(245,158,11,0.25)" },
                { key: "delivered",        label: "Mark Delivered 💚",    icon: DollarSign,  grad: "linear-gradient(135deg,#10b981,#059669)", glow: "rgba(16,185,129,0.25)" },
              ].map(({ key, label, icon: Icon, grad, glow }) => (
                <button
                  key={key}
                  onClick={() => updateStatus(key)}
                  disabled={updating || isDelivered}
                  className="p-4 rounded-2xl flex flex-col items-center gap-2 font-bold text-xs transition-all active:scale-95 disabled:opacity-50"
                  style={{
                    background: grad,
                    boxShadow: `0 8px 20px ${glow}`,
                    color: "#fff",
                  }}
                >
                  <Icon size={20} />
                  <span>{label}</span>
                  {key === "delivered" && <span className="text-[9px] opacity-70">(Opens Payment)</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* GPS Broadcast Section */}
        {!isDelivered && (
          <div className="rounded-3xl p-6 space-y-4" style={glassStyle}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Navigation size={20} className="text-amber-400" />
                <h3 className="font-bold text-white text-base">GPS Location Broadcast</h3>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{
                    background: connected ? "#10b981" : "#475569",
                    boxShadow: connected ? "0 0 8px rgba(16,185,129,0.6)" : "none",
                    animation: connected ? "pulse 2s infinite" : "none",
                  }}
                />
                <span className="text-xs font-semibold text-slate-500">{connected ? "Live" : "Offline"}</span>
              </div>
            </div>

            {currentCoords && (
              <div
                className="rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2 text-xs"
                style={{ background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.06)" }}
              >
                <div className="font-mono text-amber-400 font-bold flex items-center gap-2">
                  📍 {currentCoords.lat.toFixed(5)}, {currentCoords.lng.toFixed(5)}
                </div>
                {isSimulating && (
                  <span
                    className="px-2.5 py-1 rounded-full font-bold text-[11px] flex items-center gap-1"
                    style={{ background: "rgba(245,158,11,0.15)", color: "#f59e0b", border: "1px solid rgba(245,158,11,0.25)" }}
                  >
                    <Sparkles size={12} /> {progress}%
                  </span>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={startSimulation}
                className="p-3.5 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95"
                style={
                  isSimulating
                    ? { background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.3)", color: "#f59e0b" }
                    : { background: "linear-gradient(135deg,#f59e0b,#d97706)", color: "#000", boxShadow: "0 4px 16px rgba(245,158,11,0.2)" }
                }
              >
                {isSimulating ? <><Square size={16} /> Pause Simulation</> : <><Play size={16} fill="currentColor" /> Simulate Bike Route</>}
              </button>
              <button
                type="button"
                onClick={toggleRealGps}
                className="p-3.5 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all"
                style={
                  realGpsActive
                    ? { background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171" }
                    : { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", color: "#64748b" }
                }
              >
                <Navigation size={16} className={realGpsActive ? "animate-spin text-rose-400" : ""} />
                {realGpsActive ? "Stop Device GPS" : "Use Real GPS"}
              </button>
            </div>

            {gpsError && <p className="text-xs text-rose-400 font-medium">{gpsError}</p>}

            {/* Map */}
            <div
              className="pt-2 rounded-2xl overflow-hidden"
              style={{ border: "1px solid rgba(255,255,255,0.06)" }}
            >
              <LiveMap
                restaurantName={order.restaurantName || "Restaurant"}
                deliveryAddress={order.deliveryAddress}
                bikeCoords={currentCoords}
                deliveryPartnerName="You (Rider)"
                deliveryStatus={ds}
                height="320px"
              />
            </div>
          </div>
        )}

        {/* Payment Modal */}
        {showPaymentModal && (
          <PaymentModal
            order={order}
            onConfirm={handlePaymentConfirm}
            onCancel={() => setShowPaymentModal(false)}
            submitting={paymentSubmitting}
          />
        )}
      </div>
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// MAIN DELIVERY DASHBOARD
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export default function DeliveryDashboard() {
  const { token, user } = useAuth();
  const { socket, connected } = useSocket();

  const [tab, setTab] = useState("available");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [acceptingId, setAcceptingId] = useState(null);
  const [newOrderAlert, setNewOrderAlert] = useState(null);
  const [isOnline, setIsOnline] = useState(true);
  const [completedCount, setCompletedCount] = useState(0);
  const [totalEarnings, setTotalEarnings] = useState(0);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    const endpoint = tab === "available" ? "/delivery/available-orders" : "/delivery/my-deliveries";
    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load");
      const list = Array.isArray(data) ? data : [];
      setOrders(list);
      if (tab === "my-deliveries") {
        const delivered = list.filter((o) => o.deliveryStatus === "delivered");
        setCompletedCount(delivered.length);
        setTotalEarnings(delivered.reduce((sum, o) => sum + (o.totalAmount || 0) * 0.15, 0));
      }
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [tab, token]);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  // Socket listeners
  useEffect(() => {
    if (!socket) return;

    const handleNewOrder = (data) => {
      setNewOrderAlert(data);
      if (tab === "available") loadOrders();
    };

    const handleOrderClaimed = (data) => {
      setOrders((prev) => prev.filter((o) => o._id !== data.orderId));
    };

    const handleAcceptedByPartner = (data) => {
      if (newOrderAlert && (newOrderAlert.orderId === data.orderId || newOrderAlert._id === data.orderId)) {
        setNewOrderAlert(null);
      }
      setOrders((prev) => prev.filter((o) => o._id !== data.orderId));
    };

    socket.on("new_delivery_order", handleNewOrder);
    socket.on("order_claimed", handleOrderClaimed);
    socket.on("order_accepted_by_partner", handleAcceptedByPartner);

    return () => {
      socket.off("new_delivery_order", handleNewOrder);
      socket.off("order_claimed", handleOrderClaimed);
      socket.off("order_accepted_by_partner", handleAcceptedByPartner);
    };
  }, [socket, tab, loadOrders, newOrderAlert]);

  const handleAccept = async (orderId) => {
    setAcceptingId(orderId);
    try {
      const res = await fetch(`${API_URL}/delivery/order/${orderId}/accept`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to accept");
      setNewOrderAlert(null);
      setTab("my-deliveries");
      setSelectedOrder(data);
    } catch (err) { alert(err.message); }
    finally { setAcceptingId(null); }
  };

  const handleRejectAlert = () => setNewOrderAlert(null);

  const handleStatusUpdated = (updated) => {
    setSelectedOrder(updated);
    setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)));
  };

  const glassStyle = {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.08)",
  };

  // Active Order View
  if (selectedOrder) {
    return (
      <div style={{ background: "#0B0C0E", minHeight: "100vh" }}>
        <ActiveOrderPanel
          order={selectedOrder}
          onBack={() => { setSelectedOrder(null); loadOrders(); }}
          onStatusUpdated={handleStatusUpdated}
        />
        <IncomingOrderModal
          alertData={newOrderAlert}
          onAccept={handleAccept}
          onReject={handleRejectAlert}
          accepting={!!acceptingId}
        />
      </div>
    );
  }

  // Main Dashboard
  return (
    <div style={{ background: "#0B0C0E", minHeight: "100vh", color: "#F5F2EB" }}>

      {/* Sticky Header */}
      <div
        className="sticky top-16 z-30 backdrop-blur-xl"
        style={{
          background: "rgba(18,20,24,0.92)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          {/* Logo / Title */}
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ background: "linear-gradient(135deg,#D4AF6A,#B88E44)", boxShadow: "0 4px 16px rgba(200,161,90,0.3)" }}
            >
              <Truck className="w-5 h-5 text-[#0B0C0E]" />
            </div>
            <div>
              <h1 className="font-editorial text-xl font-bold tracking-tight text-[#F5F2EB]">Delivery Hub</h1>
              <p className="text-xs text-zinc-400 font-medium">{user?.name || "Rider"}</p>
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-3">
            {/* Online/Offline toggle */}
            <button
              onClick={() => setIsOnline((v) => !v)}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all"
              style={
                isOnline
                  ? { background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.3)", color: "#34d399" }
                  : { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#9ca3af" }
              }
            >
              {isOnline
                ? <><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Online</>
                : <><span className="w-1.5 h-1.5 rounded-full bg-zinc-500" /> Offline</>
              }
            </button>

            {/* Refresh */}
            <button
              onClick={loadOrders}
              className="p-2.5 rounded-2xl transition-colors"
              style={glassStyle}
              title="Refresh"
            >
              <RefreshCw size={18} className={`text-zinc-400 ${loading ? "animate-spin" : ""}`} />
            </button>

            {/* Avatar */}
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-black text-[#0B0C0E] shrink-0"
              style={{ background: "linear-gradient(135deg,#D4AF6A,#B88E44)" }}
            >
              {user?.name?.[0]?.toUpperCase() || "D"}
            </div>
          </div>
        </div>
      </div>

      {/* Page Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            icon={Activity}
            label="Today's Runs"
            value={orders.length}
            accent="#C8A15A"
            glowColor="rgba(200,161,90,0.14)"
          />
          <StatCard
            icon={CheckCircle}
            label="Completed"
            value={completedCount}
            accent="#10b981"
            glowColor="rgba(16,185,129,0.14)"
          />
          <StatCard
            icon={DollarSign}
            label="Today's Earnings"
            value={`₹${totalEarnings.toFixed(0)}`}
            accent="#E2BD75"
            glowColor="rgba(200,161,90,0.12)"
          />
          <StatCard
            icon={Star}
            label="Rating"
            value="4.9 ★"
            accent="#C8A15A"
            glowColor="rgba(200,161,90,0.14)"
          />
        </div>

        {/* Tab Switcher */}
        <div
          className="flex gap-2 p-1.5 rounded-2xl"
          style={{ background: "#13151A", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          {[
            { key: "available",     label: `Available Orders (${orders.length})` },
            { key: "my-deliveries", label: "Active Deliveries" },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className="flex-1 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all"
              style={
                tab === key
                  ? { background: "linear-gradient(135deg,#D4AF6A,#B88E44)", color: "#0B0C0E" }
                  : { color: "#9ca3af", border: "1px solid transparent" }
              }
            >
              {label}
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div
            className="flex items-center gap-2 text-red-400 text-sm p-4 rounded-2xl"
            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}
          >
            <AlertCircle size={18} /> <span>{error}</span>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-3xl p-6 h-48"
                style={{
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.05)",
                  animation: "shimmer 1.8s infinite",
                  backgroundSize: "200% 100%",
                  backgroundImage: "linear-gradient(90deg,rgba(255,255,255,0.02) 25%,rgba(255,255,255,0.05) 50%,rgba(255,255,255,0.02) 75%)",
                }}
              />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div
            className="rounded-3xl p-12 text-center space-y-3"
            style={glassStyle}
          >
            <Package size={52} className="mx-auto" style={{ color: "#334155" }} />
            <h3 className="text-base font-bold text-white">No Orders Here</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {tab === "available"
                ? "When customers place orders, they appear here in real-time with a sound alert."
                : "No active deliveries. Switch to Available Orders to pick one up."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {orders.map((order) => (
              <motion.div
                key={order._id}
                whileHover={{ y: -3, scale: 1.01 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
                className="rounded-3xl p-6 flex flex-col justify-between gap-4"
                style={{
                  background: "#0a0a0c",
                  border: "1px solid rgba(255,255,255,0.07)",
                  boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
                }}
              >
                {/* Top */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-xs font-mono text-slate-600">#{order._id?.slice(-8).toUpperCase()}</span>
                      {statusBadge(order.deliveryStatus || "unassigned")}
                      {order.paymentStatus === "paid" && (
                        <span
                          className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                          style={{ background: "rgba(16,185,129,0.1)", color: "#34d399", border: "1px solid rgba(16,185,129,0.2)" }}
                        >
                          Paid
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-black text-white mt-1 truncate">{order.restaurantName || "Restaurant"}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                      <MapPin size={12} className="text-amber-400 shrink-0" />
                      Pickup: {order.restaurant?.location || "Fort Road, Kannur"}
                    </p>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin size={12} className="text-rose-400 shrink-0" />
                      Drop: {order.deliveryAddress}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-2xl font-black text-amber-400">₹{order.totalAmount?.toFixed(0)}</p>
                    <span className="text-xs text-slate-600">{order.items?.length || 1} items</span>
                  </div>
                </div>

                {/* Button */}
                <div
                  className="pt-4"
                  style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
                >
                  {tab === "available" && !order.deliveryPartnerId ? (
                    <button
                      onClick={() => handleAccept(order._id)}
                      disabled={acceptingId === order._id}
                      className="w-full py-3.5 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60 active:scale-95"
                      style={{
                        background: "linear-gradient(135deg,#10b981,#059669)",
                        color: "#fff",
                        boxShadow: "0 8px 20px rgba(16,185,129,0.2)",
                      }}
                    >
                      {acceptingId === order._id
                        ? <><RefreshCw size={16} className="animate-spin" /> Accepting...</>
                        : <><CheckCircle size={16} /> Accept &amp; Start Run →</>
                      }
                    </button>
                  ) : (
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="w-full py-3.5 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 active:scale-95"
                      style={{
                        background: "linear-gradient(135deg,#f59e0b,#d97706)",
                        color: "#000",
                        boxShadow: "0 8px 20px rgba(245,158,11,0.2)",
                      }}
                    >
                      Manage Delivery → <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Incoming Order Alert Modal */}
      <IncomingOrderModal
        alertData={newOrderAlert}
        onAccept={handleAccept}
        onReject={handleRejectAlert}
        accepting={!!acceptingId}
      />

      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </div>
  );
}
