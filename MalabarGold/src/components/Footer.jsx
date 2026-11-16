import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail } from 'lucide-react';

const SocialIcons = [
  {
    label: 'Instagram',
    svg: <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />,
  },
  {
    label: 'Facebook',
    svg: <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />,
  },
  {
    label: 'YouTube',
    svg: <path d="M23.495 6.205a3.007 3.007 0 0 0-2.088-2.088c-1.87-.501-9.396-.501-9.396-.501s-7.507-.01-9.396.501A3.007 3.007 0 0 0 .527 6.205a31.247 31.247 0 0 0-.522 5.805 31.247 31.247 0 0 0 .522 5.783 3.007 3.007 0 0 0 2.088 2.088c1.868.502 9.396.502 9.396.502s7.506 0 9.396-.502a3.007 3.007 0 0 0 2.088-2.088 31.247 31.247 0 0 0 .5-5.783 31.247 31.247 0 0 0-.5-5.805zM9.609 15.601V8.408l6.264 3.602z" />,
  },
];

const footerLinks = {
  Explore:  [
    { label: 'Home',      to: '/' },
    { label: 'Menu',      to: '/menu' },
    { label: 'Our Story', to: '/our-story' },
    { label: 'Catering',  to: '/catering' },
    { label: 'Reserve',   to: '/contact' },
  ],
  Specialties: ['Malabar Biryani', 'Fish Curry', 'Kerala Sadya', 'Appam & Stew', 'Payasam'],
};

export default function Footer() {
  return (
    <footer style={{ background: '#0B3D2E', borderTop: '1px solid rgba(201,162,39,0.25)' }}>
      <div className="w-full px-5 sm:px-8 lg:px-14 xl:px-20 pt-16 pb-8">

        {/* Top gold divider */}
        <div className="flex items-center gap-4 mb-14">
          <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(201,162,39,0.4))' }} />
          <span className="font-serif text-3xl gold-text tracking-widest">✦</span>
          <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, rgba(201,162,39,0.4), transparent)' }} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="mb-5">
              <h2 className="font-serif text-2xl font-bold gold-text tracking-widest uppercase mb-1">Malabar Gold</h2>
              <p className="text-[10px] tracking-[0.3em] uppercase" style={{ color: 'rgba(201,162,39,0.5)' }}>Kerala Fine Dining</p>
            </div>
            <p className="text-sm leading-relaxed mb-6" style={{ color: 'rgba(253,248,238,0.6)' }}>
              Authentic Kerala cuisine crafted with generations of culinary tradition. Every dish tells a story of spice, love, and legacy.
            </p>
            <div className="flex gap-3">
              {SocialIcons.map(({ label, svg }) => (
                <a key={label} href="#" aria-label={label}
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
                  style={{ border: '1px solid rgba(201,162,39,0.3)', color: '#C9A227' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(201,162,39,0.15)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">{svg}</svg>
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="font-serif text-lg font-semibold mb-5 gold-text">Explore</h3>
            <ul className="space-y-3">
              {footerLinks.Explore.map(({ label, to }) => (
                <li key={to}>
                  <Link to={to}
                    className="text-sm transition-colors duration-200 hover:pl-1"
                    style={{ color: 'rgba(253,248,238,0.6)' }}
                    onMouseEnter={e => { e.currentTarget.style.color = '#C9A227'; }}
                    onMouseLeave={e => { e.currentTarget.style.color = 'rgba(253,248,238,0.6)'; }}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Specialties */}
          <div>
            <h3 className="font-serif text-lg font-semibold mb-5 gold-text">Specialties</h3>
            <ul className="space-y-3">
              {footerLinks.Specialties.map(item => (
                <li key={item}
                  className="text-sm"
                  style={{ color: 'rgba(253,248,238,0.6)' }}
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-serif text-lg font-semibold mb-5 gold-text">Visit Us</h3>
            <div className="space-y-4">
              {[
                { Icon: MapPin, text: 'Beach Road, Kozhikode, Kerala 673001' },
                { Icon: Phone,  text: '+91 98765 43210' },
                { Icon: Mail,   text: 'reservations@malabargold.in' },
              ].map(({ Icon, text }) => (
                <div key={text} className="flex items-start gap-3">
                  <Icon size={15} className="mt-0.5 flex-shrink-0" style={{ color: '#C9A227' }} />
                  <span className="text-sm leading-relaxed" style={{ color: 'rgba(253,248,238,0.6)' }}>{text}</span>
                </div>
              ))}
              <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(201,162,39,0.15)' }}>
                <p className="text-xs" style={{ color: 'rgba(253,248,238,0.4)' }}>Open Daily</p>
                <p className="text-sm font-medium mt-1" style={{ color: 'rgba(253,248,238,0.75)' }}>12:00 PM – 11:00 PM</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3"
          style={{ borderTop: '1px solid rgba(201,162,39,0.12)' }}>
          <p className="text-xs" style={{ color: 'rgba(253,248,238,0.35)' }}>
            © 2026 Malabar Gold. All rights reserved.
          </p>
          <p className="text-xs" style={{ color: 'rgba(201,162,39,0.5)' }}>
            Crafted with ❤️ for the love of Kerala cuisine
          </p>
        </div>
      </div>
    </footer>
  );
}
