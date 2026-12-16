import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Phone, Mail, Clock, Menu, X, ArrowRight, ShieldCheck } from 'lucide-react';
import { useSite } from '../context/SiteContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Services' },
  { to: '/projects', label: 'Projects' },
  { to: '/calculator', label: 'Cost Calculator' },
  { to: '/careers', label: 'Careers' },
  { to: '/vendors', label: 'Vendors' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { settings } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const phone = settings?.phone || '+91 98000 12345';
  const email = settings?.email || 'info@apexbuild.example.com';
  const hours = settings?.officeHours || 'Mon - Sat: 9:00 AM - 6:30 PM';
  const companyName = settings?.companyName || 'ApexBuild Infrastructure';

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Corporate Utility Bar */}
      <div className="hidden bg-[#101C35] text-xs text-gray-300 lg:block border-b border-white/10">
        <div className="container-site flex h-9 items-center justify-between">
          <div className="flex items-center gap-6">
            <a href={`tel:${phone.replace(/\s+/g, '')}`} className="flex items-center gap-1.5 hover:text-[#F5B82E] transition">
              <Phone className="h-3.5 w-3.5 text-[#F5B82E]" />
              <span>{phone}</span>
            </a>
            <a href={`mailto:${email}`} className="flex items-center gap-1.5 hover:text-[#F5B82E] transition">
              <Mail className="h-3.5 w-3.5 text-[#F5B82E]" />
              <span>{email}</span>
            </a>
            <span className="flex items-center gap-1.5 text-gray-400">
              <Clock className="h-3.5 w-3.5 text-[#F5B82E]" />
              <span>{hours}</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-gray-300">
              <ShieldCheck className="h-3.5 w-3.5 text-[#F5B82E]" />
              <span>ISO &amp; RERA Aligned Standards (Editable Sample)</span>
            </span>
            <Link to="/admin" className="text-gray-300 hover:text-[#F5B82E] font-medium transition">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <nav
        aria-label="Main navigation"
        className={`bg-white transition-shadow duration-200 border-b border-gray-200 ${
          scrolled ? 'shadow-md' : ''
        }`}
      >
        <div className="container-site flex h-18 items-center justify-between py-3">
          {/* Geometric Architectural Logo */}
          <Link to="/" className="flex items-center gap-3 group focus:outline-none">
            <div className="flex h-10 w-10 items-center justify-center bg-[#101C35] text-[#F5B82E] rounded-sm transition-transform group-hover:scale-105">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M3 21V9L12 3L21 9V21H15V13H9V21H3Z" stroke="currentColor" strokeWidth="2" />
                <path d="M12 3V13" stroke="#F5B82E" strokeWidth="2" />
              </svg>
            </div>
            <div>
              <span className="block font-heading text-lg font-extrabold leading-none tracking-tight text-[#101C35]">
                {companyName.split(' ')[0]?.toUpperCase() || 'APEXBUILD'}
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#252A34]/70 mt-1">
                {companyName.split(' ').slice(1).join(' ') || 'INFRASTRUCTURE'}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-1 xl:gap-2 lg:flex">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 text-sm font-medium transition-colors border-b-2 ${
                    isActive
                      ? 'border-[#F5B82E] text-[#101C35] font-semibold'
                      : 'border-transparent text-[#252A34] hover:text-[#101C35] hover:border-gray-300'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="hidden items-center gap-3 lg:flex">
            <Link to="/contact" className="btn-primary px-4 py-2.5 text-xs uppercase tracking-wider">
              Get a Free Quote
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center rounded-sm border border-gray-200 p-2 text-[#101C35] hover:bg-[#F4F6F8] lg:hidden"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-gray-200 bg-white lg:hidden">
            <div className="container-site space-y-1 py-4">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `block px-3 py-2.5 text-sm font-medium rounded-sm ${
                      isActive ? 'bg-[#101C35] text-white' : 'text-[#252A34] hover:bg-[#F4F6F8]'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="pt-3 border-t border-gray-100 flex flex-col gap-2">
                <Link to="/contact" className="btn-primary w-full justify-center">
                  Get a Free Quote
                </Link>
                <Link to="/admin" className="btn-outline-dark w-full justify-center text-xs py-2">
                  Admin Portal
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
