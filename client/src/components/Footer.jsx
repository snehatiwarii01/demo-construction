import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, ArrowUpRight, Linkedin, Facebook, Instagram, Youtube } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export default function Footer() {
  const { settings, services } = useSite();
  const companyName = settings?.companyName || 'ApexBuild Infrastructure';
  const phone = settings?.phone || '+91 98000 12345';
  const email = settings?.email || 'info@apexbuild.example.com';
  const address = settings?.address || '402 Skyline Corporate Hub, Business District';

  return (
    <footer className="bg-[#101C35] text-gray-300 border-t-4 border-[#F5B82E]">
      <div className="container-site py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="flex h-10 w-10 items-center justify-center bg-[#F5B82E] text-[#101C35] rounded-sm font-extrabold">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M3 21V9L12 3L21 9V21H15V13H9V21H3Z" stroke="currentColor" strokeWidth="2.2" />
                </svg>
              </div>
              <div>
                <p className="font-heading text-base font-bold text-white leading-tight">{companyName}</p>
                <p className="text-[11px] uppercase tracking-widest text-[#F5B82E]">Engineering &amp; Turnkey</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-gray-400 mb-6">
              {settings?.tagline || 'Building Tomorrow, Constructing Excellence Today.'} Precision civil execution,
              transparent BOQ contracts, and timely project delivery.
            </p>
            <div className="flex items-center gap-3">
              {[
                { Icon: Linkedin, label: 'LinkedIn', href: 'https://linkedin.com' },
                { Icon: Facebook, label: 'Facebook', href: 'https://facebook.com' },
                { Icon: Instagram, label: 'Instagram', href: 'https://instagram.com' },
                { Icon: Youtube, label: 'YouTube', href: 'https://youtube.com' },
              ].map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-sm border border-white/15 text-gray-300 hover:border-[#F5B82E] hover:bg-[#F5B82E] hover:text-[#101C35] transition"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white mb-5">
              Company Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { to: '/about', label: 'About Our Company' },
                { to: '/projects', label: 'Projects Portfolio' },
                { to: '/calculator', label: 'Construction Cost Calculator' },
                { to: '/careers', label: 'Careers & Vacancies' },
                { to: '/vendors', label: 'Vendor & Partner Registration' },
                { to: '/contact', label: 'Contact & Site Consultation' },
                { to: '/admin', label: 'Admin CMS Dashboard' },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-1.5 text-gray-400 hover:text-[#F5B82E] transition"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Core Services */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white mb-5">
              Core Services
            </h3>
            <ul className="space-y-2.5 text-sm">
              {(services || []).slice(0, 6).map((s) => (
                <li key={s._id || s.slug}>
                  <Link
                    to={`/services/${s.slug}`}
                    className="inline-flex items-center gap-1.5 text-gray-400 hover:text-[#F5B82E] transition"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    <span>{s.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white mb-5">
              Corporate Headquarters
            </h3>
            <ul className="space-y-4 text-sm text-gray-400">
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#F5B82E] shrink-0 mt-1" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[#F5B82E] shrink-0" />
                <a href={`tel:${phone.replace(/\s+/g, '')}`} className="hover:text-white transition">
                  {phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#F5B82E] shrink-0" />
                <a href={`mailto:${email}`} className="hover:text-white transition">
                  {email}
                </a>
              </li>
            </ul>
            <div className="mt-6">
              <Link to="/contact" className="btn-primary w-full justify-center text-xs uppercase tracking-wider">
                Schedule Site Visit
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 bg-[#0A1324]">
        <div className="container-site flex flex-col items-center justify-between gap-3 py-5 text-xs text-gray-400 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {companyName}. All rights reserved. Sample corporate data editable via CMS.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/about" className="hover:text-white transition">
              Quality &amp; Safety Policy
            </Link>
            <Link to="/admin" className="hover:text-[#F5B82E] transition">
              CMS Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
