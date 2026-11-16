import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles, Clock, ShieldCheck, ThumbsUp, ArrowRight, Star,
  ChevronDown, Zap, Flame
} from 'lucide-react';
import SearchBar from './SearchBar';

/* ── Floating food emoji particles bursting from the bowl ── */
const BURST_ITEMS = [
  { emoji: '🌶️', tx: -90, ty: -100, rot: -25, dur: 3.2, delay: 0 },
  { emoji: '🧅',  tx:  60, ty: -120, rot:  18, dur: 3.8, delay: 0.4 },
  { emoji: '🍗',  tx: 100, ty:  -80, rot:  30, dur: 4.1, delay: 0.8 },
  { emoji: '🧄',  tx: -70, ty:  -60, rot: -20, dur: 3.5, delay: 1.2 },
  { emoji: '🫚',  tx:  80, ty: -130, rot:  12, dur: 4.4, delay: 0.6 },
  { emoji: '🌿',  tx: -100,ty:  -90, rot: -35, dur: 3.9, delay: 1.6 },
  { emoji: '⭐',  tx:  50, ty: -150, rot:   5, dur: 2.9, delay: 2.0 },
  { emoji: '🌰',  tx: -40, ty: -110, rot:  28, dur: 3.6, delay: 0.2 },
];

/* Orbiting dishes */
const ORBIT_DISHES = [
  { emoji: '🍕', angle: 0,   r: 130, dur: 18, size: 42 },
  { emoji: '🍔', angle: 90,  r: 110, dur: 22, size: 38 },
  { emoji: '🍜', angle: 180, r: 140, dur: 20, size: 36 },
  { emoji: '🍣', angle: 270, r: 120, dur: 16, size: 40 },
];

/* Gold floating stats badge */
function StatBadge({ value, label, style }) {
  return (
    <motion.div
      animate={{ y: [0, -8, 0] }}
      transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: style?.delay || 0 }}
      className="absolute flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl shine"
      style={{
        background: 'rgba(17,17,19,0.85)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        ...style,
      }}
    >
      <div className="w-8 h-8 rounded-xl flex items-center justify-center text-lg"
        style={{ background: 'rgba(255,87,34,0.15)' }}>
        {style?.icon}
      </div>
      <div>
        <p className="font-black text-sm text-white leading-none">{value}</p>
        <p className="text-[10px] text-slate-500 leading-none mt-0.5">{label}</p>
      </div>
    </motion.div>
  );
}

export default function HeroSection() {
  return (
    <div
      className="relative w-full overflow-hidden mesh-bg"
      style={{ minHeight: 'clamp(600px, 70vw, 820px)', background: '#09090b' }}
    >
      {/* ── Radial glow orbs ── */}
      <div className="absolute top-0 right-0 w-[700px] h-[700px] rounded-full blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(255,87,34,0.09) 0%, transparent 60%)', transform: 'translate(30%, -30%)' }} />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(255,152,0,0.07) 0%, transparent 60%)', transform: 'translate(-25%, 30%)' }} />
      <div className="absolute top-1/2 left-1/3 w-[400px] h-[400px] rounded-full blur-3xl pointer-events-none opacity-40"
        style={{ background: 'radial-gradient(circle, rgba(0,230,118,0.04) 0%, transparent 60%)', transform: 'translate(-50%,-50%)' }} />

      {/* ── Dot grid ── */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.025]"
        style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)', backgroundSize: '28px 28px' }} />

      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 xl:px-12 py-20 md:py-28 lg:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">

          {/* ── LEFT: Text ── */}
          <div className="lg:col-span-6 xl:col-span-7 flex flex-col space-y-6">

            {/* Badge pill */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-orange-500/25 w-max"
                style={{ background: 'rgba(255,87,34,0.07)', backdropFilter: 'blur(12px)' }}>
                <Sparkles className="w-4 h-4 text-orange-400 animate-pulse" />
                <span className="text-sm font-bold text-orange-300">Lightning-Fast Food Delivery</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
            </motion.div>

            {/* Headline */}
            <motion.h1
              className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black tracking-tight leading-[1.03]"
              initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
            >
              <span className="text-white">Hungry? </span>
              <br />
              <span className="gradient-text">Great things</span>
              <br />
              <span className="text-white">on the way.</span>
            </motion.h1>

            {/* Sub */}
            <motion.p
              className="text-base sm:text-lg text-slate-400 max-w-xl font-medium leading-relaxed"
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              Order from 500+ top restaurants, local favourites, and home chefs with real-time GPS tracking.
            </motion.p>

            {/* Search bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="pt-1 pb-2"
            >
              <SearchBar variant="hero" />
            </motion.div>

            {/* Trust badges */}
            <motion.div
              className="flex flex-wrap items-center gap-4 pt-1"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              {[
                { icon: Clock,       label: '30 Min Delivery', color: 'text-orange-400',  bg: 'rgba(255,87,34,0.1)' },
                { icon: ShieldCheck, label: 'Hygiene Verified', color: 'text-emerald-400', bg: 'rgba(0,230,118,0.1)' },
                { icon: ThumbsUp,    label: 'No Min. Order',    color: 'text-sky-400',     bg: 'rgba(56,189,248,0.1)' },
                { icon: Star,        label: '4.8★ Rated',       color: 'text-amber-400',   bg: 'rgba(251,191,36,0.1)', fill: true },
              ].map(({ icon: Icon, label, color, bg, fill }) => (
                <div key={label} className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-400">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: bg }}>
                    <Icon className={`w-3.5 h-3.5 ${color} ${fill ? 'fill-current' : ''}`} />
                  </div>
                  <span>{label}</span>
                </div>
              ))}
            </motion.div>

            {/* CTA buttons */}
            <motion.div
              className="flex flex-wrap gap-3 pt-2"
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5 }}
            >
              <motion.a
                href="#categories"
                whileHover={{ scale: 1.05, boxShadow: '0 20px 40px rgba(255,87,34,0.45)' }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center gap-2 font-black text-sm px-7 py-3.5 rounded-2xl text-white btn-press"
                style={{ background: 'linear-gradient(135deg,#ff5722,#ff9800)', boxShadow: '0 8px 24px rgba(255,87,34,0.35)' }}
              >
                <Zap className="w-4 h-4" fill="currentColor" /> Order Now <ArrowRight className="w-4 h-4" />
              </motion.a>
              <motion.a
                href="#how-it-works"
                whileHover={{ scale: 1.03, borderColor: 'rgba(255,255,255,0.25)' }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center gap-2 font-bold text-sm px-7 py-3.5 rounded-2xl border text-slate-300 btn-press"
                style={{ borderColor: 'rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)' }}
              >
                How It Works
              </motion.a>
            </motion.div>
          </div>

          {/* ── RIGHT: Food visual with burst animation ── */}
          <motion.div
            className="hidden lg:flex lg:col-span-6 xl:col-span-5 relative items-center justify-center"
            initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.3, ease: 'easeOut' }}
          >
            <div className="relative w-full max-w-md aspect-square">

              {/* Outer glow ring */}
              <motion.div
                className="absolute inset-0 rounded-full"
                style={{ background: 'radial-gradient(circle, rgba(255,87,34,0.08) 0%, transparent 70%)' }}
                animate={{ scale: [1, 1.08, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              />

              {/* Orbiting dishes */}
              {ORBIT_DISHES.map((d, i) => (
                <motion.div
                  key={i}
                  className="absolute text-3xl"
                  style={{
                    top: '50%', left: '50%',
                    transform: `rotate(${d.angle}deg) translateX(${d.r}px) rotate(-${d.angle}deg)`,
                    marginTop: `-${d.size / 2}px`, marginLeft: `-${d.size / 2}px`,
                    width: d.size, height: d.size,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.6))',
                  }}
                  animate={{ rotate: [d.angle, d.angle + 360] }}
                  transition={{ duration: d.dur, repeat: Infinity, ease: 'linear' }}
                >
                  <span style={{ display: 'inline-block', animation: `float ${3 + i * 0.5}s ease-in-out infinite alternate` }}>
                    {d.emoji}
                  </span>
                </motion.div>
              ))}

              {/* Centre biryani bowl / food card */}
              <div className="absolute inset-[20%] rounded-3xl overflow-hidden shine"
                style={{ border: '1.5px solid rgba(255,255,255,0.1)', boxShadow: '0 32px 80px rgba(0,0,0,0.7)' }}>
                <img
                  src="https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80"
                  alt="Biryani"
                  className="w-full h-full object-cover"
                  style={{ animation: 'floatSlow 8s ease-in-out infinite' }}
                />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(9,9,11,0.8) 0%, transparent 55%)' }} />
                <div className="absolute bottom-3 left-3 right-3 text-center">
                  <span className="inline-flex items-center gap-1 badge-fire text-[11px]">
                    <Flame className="w-3 h-3 fill-current" /> Malabar Biryani
                  </span>
                </div>

                {/* Burst spice particles */}
                {BURST_ITEMS.map((p, i) => (
                  <div
                    key={i}
                    className="absolute text-xl pointer-events-none"
                    style={{
                      left: '50%', top: '30%',
                      '--tx': `${p.tx}px`, '--ty': `${p.ty}px`,
                      '--rot': `${p.rot}deg`, '--dur': `${p.dur}s`,
                      animation: `floatBurst ${p.dur}s ease-out ${p.delay}s infinite`,
                      filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.5))',
                    }}
                  >
                    {p.emoji}
                  </div>
                ))}
              </div>

              {/* Floating stat badges */}
              <StatBadge value="28 min" label="Avg. Delivery" style={{ top: '8%', right: '-5%', delay: 0, icon: '⚡' }} />
              <StatBadge value="4.8★"   label="App Rating"   style={{ bottom: '12%', left: '-8%', delay: 1.2, icon: '⭐' }} />
              <StatBadge value="500+"   label="Restaurants"  style={{ top: '50%', right: '-10%', delay: 0.6, icon: '🍽️' }} />
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 cursor-pointer"
          style={{ opacity: 0.3 }}
          animate={{ opacity: [0.3, 0.6, 0.3], y: [0, 4, 0] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          onClick={() => document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' })}
        >
          <span className="text-white text-[10px] font-semibold tracking-widest uppercase">Scroll</span>
          <ChevronDown className="w-4 h-4 text-white" />
        </motion.div>
      </div>
    </div>
  );
}
