import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Home,
  Factory,
  KeyRound,
  Hammer,
  Paintbrush,
  ShieldCheck,
  Clock,
  BadgeCheck,
  FileSpreadsheet,
  Quote,
  Star,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { publicApi } from '../services/api';
import PageMeta from '../components/PageMeta';
import AnimatedCounter from '../components/AnimatedCounter';
import ProjectCard from '../components/ProjectCard';
import ConstructionWorkflow from '../components/ConstructionWorkflow';
import SpamGuardField from '../components/SpamGuardField';

const SERVICE_ICONS = {
  'residential-construction': Home,
  'commercial-construction': Building2,
  'industrial-construction': Factory,
  'turnkey-projects': KeyRound,
  renovation: Hammer,
  'interior-design': Paintbrush,
};

const WHY_CHOOSE = [
  {
    title: 'Zero Hidden Cost Escalation',
    desc: 'Every project starts with an itemized BOQ specifying concrete grades, steel brands, and finish allowances.',
    Icon: FileSpreadsheet,
  },
  {
    title: 'IS-Code Structural Engineering',
    desc: 'Designs audited for seismic resilience, soil bearing capacity, and 7/28-day concrete cube compressive testing.',
    Icon: ShieldCheck,
  },
  {
    title: 'Milestone-Tracked Delivery',
    desc: 'Critical-path scheduling and weekly photo progress reports keep handovers strictly on timeline.',
    Icon: Clock,
  },
  {
    title: 'Dedicated Site Governance',
    desc: 'Full-time civil engineers, OSHA-aligned safety barriers, and 350+ point quality checklists on every site.',
    Icon: BadgeCheck,
  },
];

const SAMPLE_PARTNERS = [
  'Tata Steel Structura (Sample)',
  'UltraTech RMC (Sample)',
  'Schneider Electric MEP (Sample)',
  'Saint-Gobain Glazing (Sample)',
  'Kajaria Architectural (Sample)',
];

export default function HomePage() {
  const { settings, services, featuredProjects, testimonials } = useSite();
  const [quickForm, setQuickForm] = useState({
    fullName: '',
    phone: '',
    projectType: 'Residential Construction',
  });
  const [challengeToken, setChallengeToken] = useState('');
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [resetSignal, setResetSignal] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState({ type: '', message: '' });

  const stats = settings?.stats || [
    { label: 'Years Experience', value: 15, suffix: '+' },
    { label: 'Projects Delivered', value: 50, suffix: '+' },
    { label: 'Sq. Ft. Built', value: 10, suffix: ' Lakh+' },
    { label: 'On-Time Delivery', value: 100, suffix: '%' },
  ];

  const handleQuickSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitState({ type: '', message: '' });
    try {
      const honeypot = e.target.elements.websiteHoneypot?.value || '';
      const res = await publicApi.submitInquiry({
        source: 'quick',
        ...quickForm,
        websiteHoneypot: honeypot,
        challengeToken,
        challengeAnswer,
      });
      setSubmitState({ type: 'success', message: res.message });
      setQuickForm({ fullName: '', phone: '', projectType: 'Residential Construction' });
      setResetSignal((n) => n + 1);
    } catch (err) {
      setSubmitState({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Home"
        description="ApexBuild Infrastructure — Residential, Commercial, Industrial & Turnkey Construction Company delivering structural excellence and on-time projects."
      />

      {/* 1. FULL-SCREEN HERO SECTION */}
      <section className="relative min-h-[86vh] flex items-center bg-[#101C35] text-white overflow-hidden">
        <img
          src="/images/hero-construction.webp"
          alt="Modern commercial high-rise construction site at dusk with tower cranes"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
        />
        <div className="absolute inset-0 bg-[#101C35]/70" />

        <div className="container-site relative z-10 py-20 lg:py-28">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2.5 border border-[#F5B82E]/50 bg-[#101C35]/80 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#F5B82E] rounded-sm">
              <span className="h-2 w-2 bg-[#F5B82E]" />
              <span>Civil Engineering &amp; Turnkey Construction</span>
            </div>

            <h1 className="font-heading text-4xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl mb-6">
              Building Tomorrow, Constructing Excellence Today.
            </h1>

            <p className="text-base leading-relaxed text-gray-200 sm:text-lg max-w-2xl mb-9">
              From bespoke residential villas and corporate office towers to pre-engineered industrial hubs, we unite
              certified structural engineering, transparent BOQ pricing, and disciplined on-time execution.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link to="/contact" className="btn-primary px-7 py-3.5 text-sm uppercase tracking-wider">
                Get a Free Quote
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/projects" className="btn-outline-light px-7 py-3.5 text-sm uppercase tracking-wider">
                Explore Our Projects
              </Link>
              <Link
                to="/calculator"
                className="text-sm font-semibold text-[#F5B82E] underline-offset-4 hover:underline ml-1"
              >
                Estimate Build Cost &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ANIMATED COMPANY STATISTICS BAR */}
      <section className="border-b border-gray-200 bg-[#F4F6F8]">
        <div className="container-site py-10">
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {stats.map((item, idx) => (
              <div
                key={idx}
                className="border-l-4 border-[#F5B82E] bg-white p-6 shadow-card rounded-sm"
              >
                <div className="font-heading text-3xl font-extrabold text-[#101C35] sm:text-4xl">
                  <AnimatedCounter target={item.value} suffix={item.suffix} />
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#252A34]">{item.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-right text-[11px] text-gray-500">
            * Sample metrics shown for demonstration — editable in the Admin CMS.
          </p>
        </div>
      </section>

      {/* 3. OUR CORE SERVICES */}
      <section className="py-20 bg-white">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end mb-12">
            <div>
              <span className="section-eyebrow">
                <span className="h-0.5 w-6 bg-[#F5B82E]" />
                Our Core Capabilities
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-[#101C35] sm:text-4xl">
                End-to-End Construction Services
              </h2>
            </div>
            <Link to="/services" className="btn-outline-dark text-xs uppercase tracking-wider self-start">
              View All Services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => {
              const Icon = SERVICE_ICONS[service.slug] || Building2;
              return (
                <Link
                  key={service._id || service.slug}
                  to={`/services/${service.slug}`}
                  className="group flex flex-col overflow-hidden rounded-sm border border-gray-200 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-[#101C35] hover:shadow-card-hover"
                >
                  <div className="relative h-48 overflow-hidden bg-[#101C35]">
                    <img
                      src={service.imageUrl}
                      alt={service.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-sm bg-[#F5B82E] text-[#101C35] shadow">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-heading text-xl font-bold text-[#101C35] mb-2">{service.title}</h3>
                    <p className="text-sm leading-relaxed text-gray-600 mb-5 flex-1">
                      {service.shortDescription}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#101C35] group-hover:text-[#E0A31C]">
                      <span>Explore Service</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. FEATURED PROJECTS */}
      <section className="py-20 bg-[#F4F6F8] border-y border-gray-200">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end mb-12">
            <div>
              <span className="section-eyebrow">
                <span className="h-0.5 w-6 bg-[#F5B82E]" />
                Portfolio Showcase
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-[#101C35] sm:text-4xl">
                Featured Infrastructure &amp; Building Projects
              </h2>
            </div>
            <Link to="/projects" className="btn-navy text-xs uppercase tracking-wider self-start">
              All Projects Portfolio
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-4">
            {featuredProjects.slice(0, 4).map((project) => (
              <ProjectCard key={project._id || project.slug} project={project} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE US */}
      <section className="py-20 bg-white">
        <div className="container-site">
          <div className="grid gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5">
              <span className="section-eyebrow">
                <span className="h-0.5 w-6 bg-[#F5B82E]" />
                Why Choose ApexBuild
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-[#101C35] sm:text-4xl mb-4">
                Engineered for Structural Integrity &amp; Financial Clarity
              </h2>
              <p className="text-base leading-relaxed text-gray-600 mb-6">
                Construction delays and opaque material substitutions erode project value. Our engineering-led execution
                model locks specifications upfront and enforces quality verification at every structural pour.
              </p>
              <div className="relative overflow-hidden rounded-sm border border-gray-200">
                <img
                  src="/images/stage-foundation.webp"
                  alt="Reinforced foundation steel rebar and concrete pouring inspection"
                  loading="lazy"
                  className="h-64 w-full object-cover"
                />
                <div className="bg-[#101C35] px-5 py-3 text-xs font-medium text-gray-200 flex items-center justify-between">
                  <span>350+ Point Structural &amp; MEP Audit Protocol</span>
                  <Link to="/about" className="text-[#F5B82E] font-bold hover:underline">
                    About Us &rarr;
                  </Link>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid gap-5 sm:grid-cols-2">
              {WHY_CHOOSE.map(({ title, desc, Icon }) => (
                <div
                  key={title}
                  className="rounded-sm border border-gray-200 bg-[#F4F6F8] p-6 transition hover:bg-white hover:shadow-card"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-sm bg-[#101C35] text-[#F5B82E]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-heading text-lg font-bold text-[#101C35] mb-2">{title}</h3>
                  <p className="text-sm leading-relaxed text-gray-600">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. CONSTRUCTION PROCESS OVERVIEW */}
      <section className="py-20 bg-[#101C35] text-white">
        <div className="container-site">
          <div className="max-w-2xl mb-12">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#F5B82E]">
              <span className="h-0.5 w-6 bg-[#F5B82E]" />
              Execution Methodology
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold text-white sm:text-4xl">
              Our 5-Stage Construction Workflow
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-gray-300">
              Structured stage gates keep design, approvals, procurement, and site civil engineering synchronized.
            </p>
          </div>
          <ConstructionWorkflow dark />
        </div>
      </section>

      {/* 7. CERTIFICATIONS & TRUSTED PARTNERS */}
      <section className="py-16 bg-[#F4F6F8] border-b border-gray-200">
        <div className="container-site">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="section-eyebrow justify-center">Compliance &amp; Supply Chain</span>
            <h2 className="mt-2 font-heading text-2xl font-bold text-[#101C35] sm:text-3xl">
              Certifications &amp; Material Partners (Editable Sample Placeholders)
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-10">
            {(settings?.certifications || []).map((cert, i) => (
              <div key={i} className="rounded-sm border border-gray-200 bg-white p-5 shadow-card">
                <span className="inline-block rounded-sm bg-[#FEF7E0] px-2.5 py-1 text-xs font-bold text-[#101C35] mb-2">
                  {cert.code}
                </span>
                <h3 className="font-heading text-sm font-bold text-[#101C35]">{cert.title}</h3>
                <p className="mt-1 text-xs text-gray-600">{cert.detail}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 border-t border-gray-200 pt-8">
            {SAMPLE_PARTNERS.map((partner) => (
              <div
                key={partner}
                className="rounded-sm border border-gray-300 bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#252A34]"
              >
                {partner}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CLIENT TESTIMONIALS */}
      <section className="py-20 bg-white">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end mb-12">
            <div>
              <span className="section-eyebrow">
                <span className="h-0.5 w-6 bg-[#F5B82E]" />
                Client Feedback
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-[#101C35] sm:text-4xl">
                What Project Stakeholders Say
              </h2>
            </div>
            <p className="text-xs text-gray-500">Sample testimonials — editable &amp; moderated via Admin CMS.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <article
                key={t._id}
                className="flex flex-col rounded-sm border border-gray-200 bg-[#F4F6F8] p-7"
              >
                <div className="flex items-center justify-between mb-4">
                  <Quote className="h-7 w-7 text-[#F5B82E]" />
                  <div className="flex items-center gap-0.5 text-[#F5B82E]">
                    {Array.from({ length: t.rating || 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-[#252A34] flex-1 mb-6">&ldquo;{t.quote}&rdquo;</p>
                <div className="border-t border-gray-200 pt-4">
                  <p className="font-heading text-sm font-bold text-[#101C35]">{t.clientName}</p>
                  <p className="text-xs text-gray-600">{t.roleOrCompany}</p>
                  {t.projectName && (
                    <p className="text-[11px] font-semibold text-[#101C35] mt-1">Project: {t.projectName}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 9. QUICK INQUIRY SECTION */}
      <section id="quick-inquiry" className="py-20 bg-[#101C35] text-white">
        <div className="container-site">
          <div className="grid gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#F5B82E]">
                <span className="h-0.5 w-6 bg-[#F5B82E]" />
                Start Your Project
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-white sm:text-4xl mb-4">
                Request a Free Engineering Consultation &amp; Quote
              </h2>
              <p className="text-sm leading-relaxed text-gray-300 mb-6">
                Share your contact details and project type. Our senior civil estimation engineer will review your
                requirements and schedule a site evaluation.
              </p>
              <div className="grid gap-4 sm:grid-cols-2 text-sm">
                <div className="rounded-sm border border-white/15 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-wider text-[#F5B82E] font-bold">Need an instant budget?</p>
                  <p className="mt-1 text-gray-300">Try our interactive Construction Cost Calculator.</p>
                  <Link to="/calculator" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-white hover:text-[#F5B82E]">
                    Open Calculator <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="rounded-sm border border-white/15 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-wider text-[#F5B82E] font-bold">Detailed Site Brief?</p>
                  <p className="mt-1 text-gray-300">Submit plot size, location &amp; budget range.</p>
                  <Link to="/contact" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-white hover:text-[#F5B82E]">
                    Full Contact Form <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <form
                onSubmit={handleQuickSubmit}
                className="rounded-sm bg-white p-7 text-[#252A34] shadow-xl space-y-4"
              >
                <h3 className="font-heading text-xl font-bold text-[#101C35]">Quick Inquiry Form</h3>

                {submitState.message && (
                  <div
                    role="alert"
                    className={`flex items-start gap-2.5 rounded-sm p-3.5 text-sm ${
                      submitState.type === 'success'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-red-50 text-red-800 border border-red-200'
                    }`}
                  >
                    {submitState.type === 'success' ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                    )}
                    <span>{submitState.message}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#101C35] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={quickForm.fullName}
                    onChange={(e) => setQuickForm({ ...quickForm, fullName: e.target.value })}
                    placeholder="Enter your full name"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#101C35] mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={quickForm.phone}
                    onChange={(e) => setQuickForm({ ...quickForm, phone: e.target.value })}
                    placeholder="+91 98000 00000"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#101C35] mb-1.5">
                    Project Type *
                  </label>
                  <select
                    value={quickForm.projectType}
                    onChange={(e) => setQuickForm({ ...quickForm, projectType: e.target.value })}
                    className="input-field"
                  >
                    <option>Residential Construction</option>
                    <option>Commercial Construction</option>
                    <option>Industrial Construction</option>
                    <option>Turnkey Project</option>
                    <option>Renovation</option>
                    <option>Interior Design</option>
                  </select>
                </div>

                <SpamGuardField
                  value={challengeAnswer}
                  onChange={setChallengeAnswer}
                  onTokenChange={setChallengeToken}
                  resetSignal={resetSignal}
                />

                <button type="submit" disabled={submitting} className="btn-primary w-full justify-center py-3.5">
                  {submitting ? 'Submitting Inquiry...' : 'Submit Quick Inquiry'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
