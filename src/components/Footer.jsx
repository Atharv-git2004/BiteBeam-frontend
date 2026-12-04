import React from "react";
import { Link } from "react-router-dom";
import { UtensilsCrossed, MapPin, Mail, Phone, ArrowRight } from "lucide-react";
import { useMenu } from "../context/MenuContext";

export default function Footer() {
  const { categories } = useMenu();

  return (
    <footer className="bg-[#08090B] text-zinc-400 border-t border-white/[0.07] pt-14 pb-20 md:pb-8">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/[0.07]">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#C8A15A]/15 border border-[#C8A15A]/40 flex items-center justify-center text-[#E2BD75]">
                <UtensilsCrossed className="w-4 h-4" />
              </div>
              <span className="font-editorial text-2xl font-bold text-gradient-gold">
                BiteBeam
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-xs">
              Curated gourmet meals, authentic dum biriyanis, and artisan kitchen
              creations delivered with white-glove precision.
            </p>
            <div className="space-y-2 text-xs text-zinc-400 pt-1">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#C8A15A]" />
                Kannur, Kerala, India
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#C8A15A]" />
                +91 98765 43210
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#C8A15A]" />
                concierge@bitebeam.in
              </p>
            </div>
          </div>

          {/* Explore Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#E2BD75] mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: "Home", to: "/" },
                { label: "Full Menu", to: "/menu" },
                { label: "Biriyani Collection", to: "/category/biriyani" },
                { label: "My Orders", to: "/orders" },
                { label: "Cart", to: "/cart" },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-zinc-400 hover:text-[#E2BD75] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#E2BD75] mb-4">
              Categories
            </h3>
            <ul className="space-y-2.5 text-sm">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="text-zinc-400 hover:text-[#E2BD75] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Partner Portals */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#E2BD75] mb-4">
              Partner With Us
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed mb-4">
              Manage your kitchen menu, live categories, or delivery fleet on
              the BiteBeam platform.
            </p>
            <div className="flex flex-col gap-2.5">
              <Link
                to="/seller"
                className="inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-[#C8A15A]/15 border border-white/10 hover:border-[#C8A15A]/40 text-xs font-semibold text-[#F5F2EB] transition"
              >
                <span>Seller Portal</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C8A15A]" />
              </Link>
              <Link
                to="/delivery/dashboard"
                className="inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-[#C8A15A]/15 border border-white/10 hover:border-[#C8A15A]/40 text-xs font-semibold text-[#F5F2EB] transition"
              >
                <span>Delivery Partner Hub</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C8A15A]" />
              </Link>
            </div>
          </div>
        </div>

        {/* Copyright Row */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <p>&copy; {new Date().getFullYear()} BiteBeam Culinary Tech. All rights reserved.</p>
          <p>Crafted for discerning palates across India.</p>
        </div>
      </div>
    </footer>
  );
}
