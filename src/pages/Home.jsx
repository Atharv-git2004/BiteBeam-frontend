import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp, Search, CreditCard, Truck, Percent,
  Sparkles, RefreshCw, ArrowRight, Flame, Star, Zap,
} from 'lucide-react';
import HeroSection    from '../components/HeroSection';
import CategoryList   from '../components/CategoryList';
import RestaurantList from '../components/RestaurantList';
import DishCard       from '../components/DishCard';
import { offers, popularDishes as mockPopularDishes, restaurants } from '../data/mockData';
import useScrollReveal from '../hooks/useScrollReveal';

/* ── Skeleton loader (dark) ── */
function DishSkeleton() {
  return (
    <div className="rounded-[20px] border border-white/[0.05] flex overflow-hidden"
      style={{ background: 'rgba(255,255,255,0.025)' }}>
      <div className="flex-1 p-4 space-y-3">
        <div className="flex gap-1.5">
          <div className="w-4 h-4 skeleton rounded-sm" />
          <div className="w-16 h-4 skeleton rounded-md" />
        </div>
        <div className="h-5 skeleton rounded-lg w-3/4" />
        <div className="h-5 skeleton rounded-lg w-1/4" />
        <div className="h-3 skeleton rounded-lg w-full" />
        <div className="h-3 skeleton rounded-lg w-2/3" />
        <div className="h-8 skeleton rounded-xl w-24 mt-2" />
      </div>
      <div className="w-32 p-4">
        <div className="w-full h-28 skeleton rounded-2xl" />
      </div>
    </div>
  );
}

/* ── Section heading with orange accent ── */
function SectionHead({ icon: Icon, title, badge, subtitle, gradFrom = 'from-orange-500', gradTo = 'to-amber-500' }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4 reveal">
      <div>
        <div className="flex items-center gap-2.5 mb-1">
          <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${gradFrom} ${gradTo} flex items-center justify-center shadow-lg`}
            style={{ boxShadow: '0 6px 18px rgba(255,87,34,0.3)' }}>
            <Icon className="w-4 h-4 text-white" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">{title}</h2>
          {badge && (
            <span className="hidden sm:flex items-center gap-1 badge-neon">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {badge}
            </span>
          )}
        </div>
        {subtitle && <p className="text-sm text-slate-500 font-medium ml-10">{subtitle}</p>}
      </div>
    </div>
  );
}

/* ── Offer card ── */
function OfferCard({ offer, idx }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: idx * 0.08, duration: 0.5 }}
      whileHover={{ y: -4, scale: 1.02 }}
      className={`min-w-[300px] sm:min-w-[340px] rounded-3xl p-6 text-white bg-gradient-to-br ${offer.bgGradient} relative overflow-hidden flex flex-col justify-between border border-white/10 shine`}
    >
      <div className="absolute top-0 right-0 w-40 h-40 rounded-full blur-2xl bg-white/10 -mr-10 -mt-10 pointer-events-none" />
      <div className="relative z-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/20 text-xs font-bold uppercase tracking-wider mb-3"
          style={{ background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)' }}>
          <Sparkles className="w-3 h-3" /> Special Promo
        </div>
        <h3 className="text-2xl font-black mb-1 leading-tight">{offer.title}</h3>
        <p className="text-sm opacity-80 font-medium mb-5">{offer.description}</p>
      </div>
      <div className="relative z-10 flex items-center justify-between pt-3 border-t border-white/20">
        <span className="text-xs font-semibold opacity-70">Use Code:</span>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-white/20 backdrop-blur-sm rounded-xl text-xs font-black tracking-widest border border-white/20 shadow-sm">
            {offer.code}
          </span>
          <ArrowRight className="w-4 h-4 opacity-70" />
        </div>
      </div>
    </motion.div>
  );
}

export default function Home() {
  const [activeCategory, setActiveCategory] = useState(null);
  const [dishes, setDishes]                 = useState([]);
  const [loadingDishes, setLoadingDishes]   = useState(true);
  const [isLiveFromDB, setIsLiveFromDB]     = useState(false);

  useScrollReveal();

  const fetchDishes = async () => {
    setLoadingDishes(true);
    try {
      const res  = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/dishes`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) { setDishes(data); setIsLiveFromDB(true); }
      else { setDishes(mockPopularDishes); setIsLiveFromDB(false); }
    } catch {
      setDishes(mockPopularDishes); setIsLiveFromDB(false);
    } finally {
      setLoadingDishes(false);
    }
  };

  useEffect(() => { fetchDishes(); }, []);

  const getRestaurantName = (rId) => restaurants.find((x) => x.id === rId)?.name || '';

  const displayedDishes = activeCategory
    ? dishes.filter((d) => {
        const cat    = (d.category || '').toLowerCase();
        const name   = (d.name || '').toLowerCase();
        const target = activeCategory.toLowerCase();
        return cat.includes(target) || name.includes(target);
      })
    : dishes;

  return (
    <div className="page-transition min-h-screen" style={{ background: '#09090b' }}>

      {/* ═══════ 1. HERO ═══════ */}
      <HeroSection />

      {/* ═══════ 2. CATEGORIES (with filter) ═══════ */}
      <section>
        <CategoryList activeCategory={activeCategory} onCategorySelect={setActiveCategory} />
      </section>

      {/* ═══════ 3. OFFERS ═══════ */}
      <section className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 py-12" style={{ background: '#09090b' }}>
        <SectionHead
          icon={Percent} title="Best Offers For You"
          subtitle="Swipe to explore exclusive deals"
          gradFrom="from-orange-500" gradTo="to-red-500"
          badge={null}
        />
        <div className="flex overflow-x-auto hide-scrollbar gap-4 pb-4 -mx-1 px-1">
          {offers.map((offer, idx) => <OfferCard key={offer.id} offer={offer} idx={idx} />)}
        </div>
      </section>

      {/* ═══════ 4. RESTAURANTS ═══════ */}
      <section style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
        <RestaurantList activeCategory={activeCategory} />
      </section>

      {/* ═══════ 5. POPULAR DISHES ═══════ */}
      <section className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 py-14"
        style={{ background: '#09090b', borderTop: '1px solid rgba(255,255,255,0.04)' }}>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4 reveal">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center"
                style={{ boxShadow: '0 6px 18px rgba(255,87,34,0.3)' }}>
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {activeCategory ? `"${activeCategory}" Dishes` : 'Popular Dishes'}
              </h2>
              {isLiveFromDB && (
                <span className="hidden sm:flex items-center gap-1 badge-neon">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500 font-medium ml-10">
              {activeCategory
                ? `Filtered by category — ${displayedDishes.length} result${displayedDishes.length !== 1 ? 's' : ''} found`
                : 'Handpicked by our partner restaurants and home chefs'}
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchDishes}
            disabled={loadingDishes}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-bold text-orange-400 px-3.5 py-2 rounded-xl border btn-press disabled:opacity-50"
            style={{ background: 'rgba(255,87,34,0.07)', borderColor: 'rgba(255,87,34,0.2)' }}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingDishes ? 'animate-spin' : ''}`} />
            Refresh Menu
          </motion.button>
        </div>

        {/* Category quick-filter chips */}
        <div className="flex flex-wrap gap-2 mb-7 reveal">
          {['All', 'Biryani', 'Burger', 'Pizza', 'Chinese', 'Seafood', 'Desserts'].map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat === 'All' ? null : cat)}
              className={`cat-filter-btn ${
                (cat === 'All' && !activeCategory) || activeCategory === cat ? 'active' : ''
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {loadingDishes ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full"
            >
              {Array.from({ length: 6 }).map((_, i) => <DishSkeleton key={i} />)}
            </motion.div>
          ) : displayedDishes.length > 0 ? (
            <motion.div
              key={activeCategory || 'all'}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full"
            >
              {displayedDishes.map((dish, idx) => {
                const dishId   = dish._id || dish.id;
                const restId   = dish.restaurant?._id || dish.restaurant?.id || dish.restaurantId;
                const restName = dish.restaurant?.name || dish.restaurantName || getRestaurantName(dish.restaurantId);
                return (
                  <motion.div
                    key={dishId}
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(idx * 0.05, 0.4), duration: 0.45 }}
                  >
                    <DishCard dish={dish} restaurantId={restId} restaurantName={restName} />
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="text-center py-16 rounded-3xl border border-dashed reveal"
              style={{ background: 'rgba(255,255,255,0.02)', borderColor: 'rgba(255,87,34,0.15)' }}
            >
              <div className="text-5xl mb-4">🍽️</div>
              <p className="text-slate-400 font-semibold text-lg mb-1">No dishes found</p>
              <p className="text-slate-600 text-sm mb-4">No results for "{activeCategory}". Try another category.</p>
              <button onClick={() => setActiveCategory(null)}
                className="text-sm text-orange-400 font-bold hover:text-orange-300 transition-colors btn-press">
                Clear Filter →
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* ═══════ 6. HOW IT WORKS ═══════ */}
      <section id="how-it-works" className="py-20" style={{ borderTop: '1px solid rgba(255,255,255,0.04)', background: '#09090b' }}>
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12">
          <div className="text-center max-w-xl mx-auto mb-14 reveal">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-4 border"
              style={{ background: 'rgba(255,87,34,0.07)', color: '#ff7043', borderColor: 'rgba(255,87,34,0.2)' }}>
              <Zap className="w-3.5 h-3.5" fill="currentColor" /> Simple & Fast
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">How BiteBeam Works</h2>
            <p className="text-slate-500 font-medium leading-relaxed">Getting your favourite food delivered is as easy as 1-2-3</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { icon: Search,     step: '01', title: 'Choose Your Dish',  desc: 'Browse thousands of menus from top local restaurants and home chefs.', from: 'from-orange-500', to: 'to-amber-500', glow: 'rgba(255,87,34,0.3)' },
              { icon: CreditCard, step: '02', title: 'Easy Payment',      desc: 'Pay seamlessly via UPI, Cards, Net Banking, or Cash on Delivery.',     from: 'from-violet-500', to: 'to-blue-500',  glow: 'rgba(139,92,246,0.3)' },
              { icon: Truck,      step: '03', title: 'Fast Delivery',     desc: 'Track your rider in real time as your food arrives steaming hot.',      from: 'from-emerald-500', to: 'to-teal-500', glow: 'rgba(16,185,129,0.3)' },
            ].map(({ icon: Icon, step, title, desc, from, to, glow }, idx) => (
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.12, duration: 0.55 }}
                whileHover={{ y: -6 }}
                className="relative bento-card p-8 text-center shine"
              >
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-xs font-black text-slate-700 tracking-widest">{step}</div>
                <motion.div
                  whileHover={{ rotate: [0, -5, 5, 0], transition: { duration: 0.4 } }}
                  className={`w-16 h-16 bg-gradient-to-br ${from} ${to} text-white rounded-2xl flex items-center justify-center mx-auto mb-6`}
                  style={{ boxShadow: `0 12px 30px ${glow}` }}
                >
                  <Icon size={28} />
                </motion.div>
                <h3 className="text-base font-black text-white mb-2">{title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ 7. CTA BANNER ═══════ */}
      <section className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 py-16" style={{ background: '#09090b' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl p-10 md:p-16 text-center border"
          style={{ background: '#111113', borderColor: 'rgba(255,255,255,0.06)' }}
        >
          {/* Background gradient orbs */}
          <div className="absolute inset-0 opacity-25 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at 20% 50%, rgba(255,87,34,0.3) 0%, transparent 55%), radial-gradient(ellipse at 80% 50%, rgba(255,152,0,0.2) 0%, transparent 55%)' }} />

          {/* Dot grid */}
          <div className="absolute inset-0 opacity-[0.02] pointer-events-none"
            style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)', backgroundSize: '28px 28px' }} />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider mb-5"
              style={{ background: 'rgba(255,87,34,0.08)', color: '#ff7043', borderColor: 'rgba(255,87,34,0.2)' }}>
              <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Start Ordering Today
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4 leading-tight">
              Craving something<br />
              <span className="gradient-text">delicious?</span>
            </h2>
            <p className="text-slate-500 text-base sm:text-lg font-medium mb-8 max-w-md mx-auto">
              Join 50,000+ happy customers ordering daily on BiteBeam.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <motion.a
                href="#categories"
                whileHover={{ scale: 1.05, boxShadow: '0 20px 40px rgba(255,87,34,0.45)' }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center gap-2 font-black text-sm px-7 py-3.5 rounded-2xl text-white btn-press"
                style={{ background: 'linear-gradient(135deg,#ff5722,#ff9800)', boxShadow: '0 8px 24px rgba(255,87,34,0.35)' }}
              >
                <Zap className="w-4 h-4" fill="currentColor" /> Order Now
              </motion.a>
              <motion.a
                href="#how-it-works"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center gap-2 font-bold text-sm px-7 py-3.5 rounded-2xl border text-slate-400 btn-press"
                style={{ borderColor: 'rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)' }}
              >
                Learn More
              </motion.a>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
