import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, Flame, Sparkles } from 'lucide-react';

/* ── Category data with glassmorphic imagery ── */
export const CATEGORY_DATA = [
  { id: 'biryani',   name: 'Biryani',   emoji: '🍛', img: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&q=75', color: '#ff5722', glow: 'rgba(255,87,34,0.25)',   count: '48 dishes' },
  { id: 'burger',    name: 'Burgers',   emoji: '🍔', img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=75', color: '#ff9800', glow: 'rgba(255,152,0,0.25)',  count: '36 dishes' },
  { id: 'pizza',     name: 'Pizza',     emoji: '🍕', img: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&q=75', color: '#e91e63', glow: 'rgba(233,30,99,0.2)',   count: '29 dishes' },
  { id: 'chinese',   name: 'Chinese',   emoji: '🍜', img: 'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400&q=75', color: '#ff5722', glow: 'rgba(255,87,34,0.2)',   count: '41 dishes' },
  { id: 'seafood',   name: 'Seafood',   emoji: '🦐', img: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400&q=75', color: '#00bcd4', glow: 'rgba(0,188,212,0.2)',   count: '22 dishes' },
  { id: 'desserts',  name: 'Desserts',  emoji: '🍰', img: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400&q=75', color: '#e040fb', glow: 'rgba(224,64,251,0.2)',   count: '31 dishes' },
  { id: 'shawarma',  name: 'Shawarma',  emoji: '🌯', img: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=400&q=75', color: '#ff9800', glow: 'rgba(255,152,0,0.2)',  count: '18 dishes' },
  { id: 'thali',     name: 'Thali',     emoji: '🥘', img: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&q=75', color: '#4caf50', glow: 'rgba(76,175,80,0.2)',    count: '24 dishes' },
  { id: 'rolls',     name: 'Rolls',     emoji: '🫔', img: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400&q=75', color: '#ff5722', glow: 'rgba(255,87,34,0.2)',   count: '19 dishes' },
  { id: 'icecream',  name: 'Ice Cream', emoji: '🍦', img: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&q=75', color: '#40c4ff', glow: 'rgba(64,196,255,0.2)',   count: '15 dishes' },
];

export default function CategoryList({ activeCategory, onCategorySelect }) {
  const scrollRef = useRef(null);

  const scroll = (dir) => {
    scrollRef.current?.scrollBy({ left: dir === 'left' ? -320 : 320, behavior: 'smooth' });
  };

  return (
    <div id="categories" className="relative w-full py-10"
      style={{ background: '#09090b', borderTop: '1px solid rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>

      {/* Header */}
      <div className="px-4 sm:px-6 lg:px-8 xl:px-12 mb-7">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#ff5722,#ff9800)' }}>
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                What's on your mind?
              </h2>
            </div>
            <p className="text-sm text-slate-500 font-medium ml-9">
              Tap a category to filter dishes instantly
            </p>
          </div>
          {activeCategory && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
              onClick={() => onCategorySelect(null)}
              className="flex items-center gap-1.5 text-xs font-bold text-orange-400 px-3 py-1.5 rounded-full border border-orange-500/25 btn-press"
              style={{ background: 'rgba(255,87,34,0.08)' }}
            >
              <X className="w-3.5 h-3.5" /> Clear
            </motion.button>
          )}
        </div>
      </div>

      {/* Scroll row */}
      <div className="relative px-4 sm:px-6 lg:px-8 xl:px-12">
        {/* Left arrow */}
        <button onClick={() => scroll('left')}
          className="absolute -left-1 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full hidden md:flex items-center justify-center btn-press"
          style={{ background: 'rgba(17,17,19,0.9)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)', color: 'rgba(255,255,255,0.5)' }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(255,87,34,0.4)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Category cards row */}
        <div ref={scrollRef} className="flex gap-4 overflow-x-auto hide-scrollbar pb-2">
          {CATEGORY_DATA.map((cat, idx) => {
            const isActive = activeCategory === cat.name;
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04, duration: 0.5 }}
                className={`flex-shrink-0 group cursor-pointer cat-card ${isActive ? 'active' : ''}`}
                style={{ width: 160, minWidth: 160 }}
                onClick={() => onCategorySelect(isActive ? null : cat.name)}
                whileHover={{ y: -6 }}
              >
                {/* Food image */}
                <div className="relative h-28 rounded-t-[22px] overflow-hidden">
                  <img
                    src={cat.img} alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  {/* gradient overlay */}
                  <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(9,9,11,0.85) 0%, transparent 50%)' }} />

                  {/* Active indicator */}
                  {isActive && (
                    <motion.div
                      initial={{ scale: 0 }} animate={{ scale: 1 }}
                      className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg,#ff5722,#ff9800)', boxShadow: '0 0 10px rgba(255,87,34,0.6)' }}
                    >
                      <span className="text-white text-[10px] font-black">✓</span>
                    </motion.div>
                  )}

                  {/* Glow on hover */}
                  <div className="absolute inset-0 rounded-t-[22px] pointer-events-none transition-opacity duration-400"
                    style={{ background: `radial-gradient(circle at 50% 100%, ${cat.glow} 0%, transparent 65%)`, opacity: isActive ? 1 : 0 }}
                  />
                </div>

                {/* Info + Explore button */}
                <div className="relative z-10 p-3">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-lg">{cat.emoji}</span>
                    <span className="text-sm font-bold text-white leading-tight">{cat.name}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mb-2.5">{cat.count}</p>

                  {/* Explore / View button */}
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full text-[11px] font-black uppercase tracking-wider py-1.5 rounded-xl transition-all duration-250"
                    style={isActive
                      ? { background: 'linear-gradient(135deg,#ff5722,#ff9800)', color: 'white', boxShadow: '0 4px 12px rgba(255,87,34,0.4)' }
                      : { background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.08)' }
                    }
                    onClick={e => { e.stopPropagation(); onCategorySelect(isActive ? null : cat.name); }}
                  >
                    {isActive ? '✓ Viewing' : 'Explore →'}
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Right arrow */}
        <button onClick={() => scroll('right')}
          className="absolute -right-1 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full hidden md:flex items-center justify-center btn-press"
          style={{ background: 'rgba(17,17,19,0.9)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)', color: 'rgba(255,255,255,0.5)' }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(255,87,34,0.4)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Active filter badge */}
      <AnimatePresence>
        {activeCategory && (
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
            className="mt-5 px-4 sm:px-6 lg:px-8 xl:px-12 flex items-center gap-3"
          >
            <Flame className="w-4 h-4 text-orange-400 fill-orange-400" />
            <span className="text-sm font-semibold text-slate-300">
              Showing <span className="text-orange-400 font-black">"{activeCategory}"</span> dishes below
            </span>
            <span className="h-px flex-1" style={{ background: 'linear-gradient(90deg,rgba(255,87,34,0.3),transparent)' }} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
