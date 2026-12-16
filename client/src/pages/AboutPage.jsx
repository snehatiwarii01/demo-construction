import React from 'react';
import { Link } from 'react-router-dom';
import {
  Download,
  Target,
  Eye,
  ShieldCheck,
  HardHat,
  Award,
  Wrench,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import PageMeta from '../components/PageMeta';

const SAFETY_STANDARDS = [
  'Mandatory PPE compliance (helmets, harnesses, high-visibility vests, steel-toe boots) for 100% of site personnel.',
  'Daily morning toolbox safety talks and weekly scaffolding load & stability audits.',
  '7-day and 28-day concrete cube compressive strength testing at NABL-accredited laboratories.',
  'Ultrasonic & dye-penetrant testing on structural steel welds and mechanical rebar couplers.',
  'Zero-tolerance electrical earthing, ELCB/RCCB site panels, and fire extinguisher staging.',
];

export default function AboutPage() {
  const { settings } = useSite();

  return (
    <>
      <PageMeta
        title="About Us"
        description="Learn about ApexBuild Infrastructure — company leadership, civil engineering team, machinery fleet, safety protocols, and certifications."
      />

      {/* Page Header */}
      <section className="bg-[#101C35] py-16 text-white border-b-4 border-[#F5B82E]">
        <div className="container-site">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5B82E]">About Our Company</span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-5xl">
            Engineering Precision Since Inception
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-gray-300">
            {settings?.aboutIntro ||
              'ApexBuild Infrastructure delivers residential, commercial, industrial, and turnkey civil engineering projects built on disciplined quality assurance.'}
          </p>
          <div className="mt-7 flex flex-wrap gap-4">
            <a
              href="/api/public/brochure"
              download="ApexBuild-Company-Brochure.pdf"
              className="btn-primary"
            >
              <Download className="h-4 w-4" />
              Download Company Brochure (PDF)
            </a>
            <Link to="/projects" className="btn-outline-light">
              Explore Completed Projects
            </Link>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 bg-[#F4F6F8] border-b border-gray-200">
        <div className="container-site grid gap-6 md:grid-cols-2">
          <div className="rounded-sm border border-gray-200 bg-white p-8 shadow-card">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-sm bg-[#101C35] text-[#F5B82E]">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-[#101C35] mb-3">Our Mission</h2>
            <p className="text-sm leading-relaxed text-gray-600">{settings?.mission}</p>
          </div>

          <div className="rounded-sm border border-gray-200 bg-white p-8 shadow-card">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-sm bg-[#F5B82E] text-[#101C35]">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-[#101C35] mb-3">Our Vision</h2>
            <p className="text-sm leading-relaxed text-gray-600">{settings?.vision}</p>
          </div>
        </div>
      </section>

      {/* Founder & Leadership Profiles */}
      <section className="py-16 bg-white">
        <div className="container-site">
          <div className="mb-10">
            <span className="section-eyebrow">
              <span className="h-0.5 w-6 bg-[#F5B82E]" />
              Executive Governance
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold text-[#101C35]">
              Founder &amp; Leadership Profiles
            </h2>
            <p className="mt-1 text-xs text-gray-500">Editable sample leadership profiles managed via Admin CMS.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {(settings?.leadership || []).map((leader, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row gap-6 rounded-sm border border-gray-200 bg-[#F4F6F8] p-7"
              >
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-sm bg-[#101C35] font-heading text-2xl font-extrabold text-[#F5B82E]">
                  {leader.name
                    .split(' ')
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join('')}
                </div>
                <div>
                  <h3 className="font-heading text-xl font-bold text-[#101C35]">{leader.name}</h3>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#E0A31C] mt-0.5">{leader.role}</p>
                  <p className="text-xs font-semibold text-gray-500 mt-1">{leader.experience}</p>
                  <p className="mt-3 text-sm leading-relaxed text-gray-600">{leader.bio}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Civil Engineering Team */}
          <div className="mt-16 mb-8">
            <h2 className="font-heading text-2xl font-bold text-[#101C35]">Civil Engineering &amp; Execution Team</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {(settings?.engineers || []).map((eng, idx) => (
              <div key={idx} className="rounded-sm border border-gray-200 bg-white p-6 shadow-card">
                <div className="flex items-center justify-between mb-3">
                  <HardHat className="h-6 w-6 text-[#F5B82E]" />
                  <span className="rounded-sm bg-[#F4F6F8] px-2.5 py-1 text-xs font-bold text-[#101C35]">
                    {eng.experience}
                  </span>
                </div>
                <h3 className="font-heading text-lg font-bold text-[#101C35]">{eng.name}</h3>
                <p className="text-sm font-semibold text-[#252A34] mt-1">{eng.specialty}</p>
                <p className="text-xs text-gray-500 mt-2">{eng.qualification}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Machinery & Equipment Showcase */}
      <section className="py-16 bg-[#101C35] text-white">
        <div className="container-site">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#F5B82E]">
                In-House Fleet &amp; Equipment
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-white mb-4">
                Machinery &amp; Site Infrastructure
              </h2>
              <p className="text-sm leading-relaxed text-gray-300 mb-6">
                Owning critical heavy equipment and precision calibration instruments prevents subcontractor bottlenecks
                and safeguards slab pouring schedules.
              </p>
              <img
                src="/images/machinery-site.webp"
                alt="Heavy construction excavator, mobile crane, and concrete mixer fleet"
                loading="lazy"
                className="rounded-sm border border-white/15 h-64 w-full object-cover"
              />
            </div>

            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
              {(settings?.machinery || []).map((m, idx) => (
                <div key={idx} className="rounded-sm border border-white/15 bg-white/5 p-6">
                  <div className="flex items-center justify-between mb-3">
                    <Wrench className="h-5 w-5 text-[#F5B82E]" />
                    <span className="text-xs font-bold text-[#F5B82E]">{m.count}</span>
                  </div>
                  <h3 className="font-heading text-base font-bold text-white">{m.name}</h3>
                  <p className="text-xs font-semibold text-gray-300 mt-1">{m.capacity}</p>
                  <p className="text-xs leading-relaxed text-gray-400 mt-2">{m.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Safety Standards & Certifications */}
      <section className="py-16 bg-white">
        <div className="container-site grid gap-12 lg:grid-cols-2">
          <div>
            <span className="section-eyebrow">
              <span className="h-0.5 w-6 bg-[#F5B82E]" />
              Zero-Incident Culture
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold text-[#101C35] mb-5">
              Safety Standards &amp; Quality Assurance
            </h2>
            <ul className="space-y-3.5">
              {SAFETY_STANDARDS.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-gray-700">
                  <CheckCircle2 className="h-5 w-5 text-[#F5B82E] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <span className="section-eyebrow">
              <span className="h-0.5 w-6 bg-[#F5B82E]" />
              Regulatory &amp; ISO Credentials
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold text-[#101C35] mb-5">
              RERA, GST &amp; ISO Registrations (Editable Placeholders)
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {(settings?.certifications || []).map((cert, idx) => (
                <div key={idx} className="rounded-sm border border-gray-200 bg-[#F4F6F8] p-5">
                  <Award className="h-5 w-5 text-[#101C35] mb-2" />
                  <p className="text-xs font-bold text-[#E0A31C] uppercase tracking-wider">{cert.code}</p>
                  <h3 className="font-heading text-sm font-bold text-[#101C35] mt-1">{cert.title}</h3>
                  <p className="text-xs text-gray-600 mt-1.5">{cert.detail}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-sm border border-[#101C35]/15 bg-[#FEF7E0] p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-6 w-6 text-[#101C35]" />
                <div>
                  <p className="text-sm font-bold text-[#101C35]">Need our corporate dossier?</p>
                  <p className="text-xs text-[#252A34]">Download our capability profile in PDF format.</p>
                </div>
              </div>
              <a
                href="/api/public/brochure"
                download="ApexBuild-Company-Brochure.pdf"
                className="btn-navy text-xs py-2.5"
              >
                <Download className="h-4 w-4" />
                Download Brochure
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-[#F4F6F8] border-t border-gray-200 py-14">
        <div className="container-site flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
          <div>
            <h2 className="font-heading text-2xl font-bold text-[#101C35]">
              Ready to evaluate your site or structural drawings?
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Book a free engineering consultation or calculate an approximate build budget.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/calculator" className="btn-outline-dark">
              Cost Calculator
            </Link>
            <Link to="/contact" className="btn-primary">
              Contact Our Team <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
