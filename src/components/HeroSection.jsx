import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Clock, ShieldCheck, Star } from "lucide-react";
import heroCulinaryImg from "../assets/hero-culinary.jpg";
import SafeFoodImage from "./SafeFoodImage";

function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#0B0C0E] border-b border-white/[0.07]">
      {/* Bespoke studio culinary hero image seamlessly blended into charcoal-black canvas */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="relative w-full h-full">
          <SafeFoodImage
            src={heroCulinaryImg}
            alt="Golden saffron risotto with seared king prawns"
            category="Biriyani"
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="w-full h-full object-cover object-right opacity-90 sm:opacity-100"
          />
          {/* Left & vertical edge blend so headline stays razor-sharp while keeping the right plate vibrant */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, #0B0C0E 0%, #0B0C0E 32%, rgba(11,12,14,0.72) 48%, rgba(11,12,14,0.08) 72%, rgba(11,12,14,0.25) 100%)",
            }}
          />
          <div
            className="absolute inset-0 md:hidden"
            style={{
              background:
                "linear-gradient(180deg, rgba(11,12,14,0.78) 0%, rgba(11,12,14,0.88) 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(11,12,14,0.45) 0%, transparent 18%, rgba(11,12,14,0.85) 100%)",
            }}
          />
        </div>
      </div>

      {/* Subtle warm champagne-gold ambient highlight */}
      <div
        className="absolute -top-24 right-1/4 w-[420px] h-[420px] rounded-full pointer-events-none blur-3xl opacity-15"
        style={{ background: "radial-gradient(circle, #C8A15A 0%, transparent 70%)" }}
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-24 lg:py-28">
        <div className="max-w-xl space-y-6">
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C8A15A]/12 border border-[#C8A15A]/30 text-[#E2BD75] text-xs font-semibold tracking-widest uppercase"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#E2BD75]" />
            Curated Dining Experience
          </motion.div>

          {/* Editorial Serif Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F5F2EB] leading-[1.08]"
          >
            Experience Culinary Excellence.{" "}
            <span className="text-gradient-gold">Exquisite Foods Delivered.</span>
          </motion.h1>

          {/* Concise Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16 }}
            className="text-sm sm:text-base lg:text-lg text-zinc-300 leading-relaxed max-w-lg"
          >
            Discover handcrafted royal biriyanis, charcoal grills, and gourmet
            creations from top local kitchens, delivered fresh to your doorstep.
          </motion.p>

          {/* Primary Actions */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.24 }}
            className="flex flex-wrap items-center gap-3.5 pt-2"
          >
            <Link to="/menu">
              <span className="btn-gold px-7 py-3.5 text-sm font-bold tracking-wide">
                Explore Our Menu
                <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
            <a
              href="#featured-categories"
              className="btn-outline-gold px-6 py-3.5 text-sm"
            >
              Browse Categories
            </a>
          </motion.div>

          {/* Refined Trust Strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="pt-4 flex flex-wrap items-center gap-6 text-xs text-zinc-400"
          >
            <div className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-[#C8A15A] fill-[#C8A15A]" />
              <span className="text-[#F5F2EB] font-semibold">4.9</span> Chef Rating
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#C8A15A]" />
              <span className="text-[#F5F2EB] font-semibold">25–30 min</span> Express Delivery
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#C8A15A]" />
              <span className="text-[#F5F2EB] font-semibold">100%</span> Freshly Prepared
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default React.memo(HeroSection);
