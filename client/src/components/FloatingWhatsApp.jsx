import React from 'react';
import { MessageCircle, PhoneCall } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export default function FloatingWhatsApp() {
  const { settings } = useSite();
  const waNumber = (settings?.whatsappNumber || '919800012345').replace(/\D/g, '');
  const phone = settings?.phone || '+91 98000 12345';
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    'Hello ApexBuild team, I would like to discuss a construction project.'
  )}`;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5 print:hidden">
      <a
        href={`tel:${phone.replace(/\s+/g, '')}`}
        aria-label="Call our engineering desk"
        title="Click to Call"
        className="flex h-11 w-11 items-center justify-center rounded-sm bg-[#101C35] text-[#F5B82E] shadow-lg border border-white/15 hover:bg-[#192A4D] transition-transform hover:-translate-y-0.5"
      >
        <PhoneCall className="h-5 w-5" />
      </a>
      <a
        href={waHref}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="flex items-center gap-2 rounded-sm bg-[#1E8E3E] px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#187633] transition-transform hover:-translate-y-0.5"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">WhatsApp Us</span>
      </a>
    </div>
  );
}
