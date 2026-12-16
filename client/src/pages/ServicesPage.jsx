import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, ArrowRight, ShieldCheck, Layers, ClipboardCheck, AlertCircle } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { publicApi } from '../services/api';
import PageMeta from '../components/PageMeta';
import ConstructionWorkflow from '../components/ConstructionWorkflow';
import SpamGuardField from '../components/SpamGuardField';

export default function ServicesPage() {
  const { slug } = useParams();
  const { services } = useSite();
  const [activeService, setActiveService] = useState(null);
  const [consultForm, setConsultForm] = useState({ fullName: '', phone: '', email: '', description: '' });
  const [challengeToken, setChallengeToken] = useState('');
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [resetSignal, setResetSignal] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    if (slug) {
      const found = services.find((s) => s.slug === slug);
      if (found) {
        setActiveService(found);
      } else {
        publicApi
          .getService(slug)
          .then((res) => setActiveService(res.service))
          .catch(() => setActiveService(null));
      }
    } else {
      setActiveService(null);
    }
    setFeedback({ type: '', message: '' });
  }, [slug, services]);

  const handleConsultSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: '', message: '' });
    try {
      const honeypot = e.target.elements.websiteHoneypot?.value || '';
      const res = await publicApi.submitInquiry({
        source: 'consultation',
        ...consultForm,
        projectType: activeService?.title || 'Construction Consultation',
        websiteHoneypot: honeypot,
        challengeToken,
        challengeAnswer,
      });
      setFeedback({ type: 'success', message: res.message });
      setConsultForm({ fullName: '', phone: '', email: '', description: '' });
      setResetSignal((n) => n + 1);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const displayedService = activeService || services[0];

  return (
    <>
      <PageMeta
        title={activeService ? activeService.title : 'Construction Services'}
        description="Explore Residential, Commercial, Industrial, Turnkey Construction, Renovation, and Interior Design services."
      />

      {/* Page Header */}
      <section className="bg-[#101C35] py-16 text-white border-b-4 border-[#F5B82E]">
        <div className="container-site">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5B82E]">Engineering Divisions</span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-5xl">
            {activeService ? activeService.title : 'Comprehensive Construction Services'}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-gray-300">
            {activeService
              ? activeService.shortDescription
              : 'Dedicated civil, structural, turnkey, renovation, and architectural interior divisions engineered for uncompromising quality.'}
          </p>

          {/* Service Selector Tabs */}
          <div className="mt-8 flex flex-wrap gap-2">
            <Link
              to="/services"
              className={`rounded-sm px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                !slug
                  ? 'bg-[#F5B82E] text-[#101C35]'
                  : 'border border-white/20 text-gray-200 hover:border-[#F5B82E]'
              }`}
            >
              All Services Overview
            </Link>
            {services.map((s) => (
              <Link
                key={s.slug}
                to={`/services/${s.slug}`}
                className={`rounded-sm px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                  slug === s.slug
                    ? 'bg-[#F5B82E] text-[#101C35]'
                    : 'border border-white/20 text-gray-200 hover:border-[#F5B82E]'
                }`}
              >
                {s.title}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* All Services Cards Overview when on /services */}
      {!slug && (
        <section className="py-16 bg-[#F4F6F8] border-b border-gray-200">
          <div className="container-site grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <article
                key={s._id || s.slug}
                className="flex flex-col overflow-hidden rounded-sm border border-gray-200 bg-white shadow-card hover:shadow-card-hover transition"
              >
                <img
                  src={s.imageUrl}
                  alt={s.title}
                  loading="lazy"
                  className="h-52 w-full object-cover"
                />
                <div className="flex flex-1 flex-col p-6">
                  <h2 className="font-heading text-xl font-bold text-[#101C35] mb-2">{s.title}</h2>
                  <p className="text-sm text-gray-600 mb-4 flex-1">{s.description}</p>
                  <Link to={`/services/${s.slug}`} className="btn-navy w-full justify-center text-xs uppercase">
                    View Specifications &amp; Methodology
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Detailed Service Breakdown */}
      {displayedService && (
        <section className="py-16 bg-white">
          <div className="container-site grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-10">
              <div className="overflow-hidden rounded-sm border border-gray-200">
                <img
                  src={displayedService.imageUrl}
                  alt={displayedService.title}
                  className="h-80 w-full object-cover"
                />
              </div>

              <div>
                <h2 className="font-heading text-2xl font-bold text-[#101C35] mb-3">
                  {displayedService.title} — Scope &amp; Expertise
                </h2>
                <p className="text-base leading-relaxed text-gray-700">{displayedService.description}</p>
              </div>

              {/* Benefits */}
              <div className="rounded-sm border border-gray-200 bg-[#F4F6F8] p-7">
                <div className="flex items-center gap-2.5 mb-4">
                  <ShieldCheck className="h-5 w-5 text-[#F5B82E]" />
                  <h3 className="font-heading text-xl font-bold text-[#101C35]">Key Client Benefits</h3>
                </div>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {(displayedService.benefits || []).map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                      <CheckCircle2 className="h-4 w-4 text-[#101C35] shrink-0 mt-1" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Work Methodology & Materials */}
              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-sm border border-gray-200 bg-white p-6 shadow-card">
                  <div className="flex items-center gap-2 mb-4">
                    <Layers className="h-5 w-5 text-[#F5B82E]" />
                    <h3 className="font-heading text-lg font-bold text-[#101C35]">Work Methodology</h3>
                  </div>
                  <ol className="space-y-3">
                    {(displayedService.methodology || []).map((step, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-[#101C35] text-xs font-bold text-[#F5B82E]">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="rounded-sm border border-gray-200 bg-white p-6 shadow-card">
                  <div className="flex items-center gap-2 mb-4">
                    <ClipboardCheck className="h-5 w-5 text-[#F5B82E]" />
                    <h3 className="font-heading text-lg font-bold text-[#101C35]">Materials &amp; Quality Standards</h3>
                  </div>
                  <ul className="space-y-3">
                    {(displayedService.qualityStandards || []).map((std, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                        <CheckCircle2 className="h-4 w-4 text-[#F5B82E] shrink-0 mt-1" />
                        <span>{std}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Sticky Consultation Sidebar */}
            <aside className="lg:col-span-4">
              <div className="sticky top-24 rounded-sm border border-gray-200 bg-[#F4F6F8] p-6 shadow-card">
                <span className="text-xs font-bold uppercase tracking-wider text-[#E0A31C]">Free Engineering Review</span>
                <h3 className="mt-1 font-heading text-xl font-bold text-[#101C35] mb-2">
                  Request a Free Consultation
                </h3>
                <p className="text-xs text-gray-600 mb-5">
                  Discuss your {displayedService.title.toLowerCase()} requirements directly with a senior project engineer.
                </p>

                {feedback.message && (
                  <div
                    className={`mb-4 flex items-start gap-2 rounded-sm p-3 text-xs ${
                      feedback.type === 'success'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-red-50 text-red-800 border border-red-200'
                    }`}
                  >
                    {feedback.type === 'success' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    )}
                    <span>{feedback.message}</span>
                  </div>
                )}

                <form onSubmit={handleConsultSubmit} className="space-y-3.5">
                  <input
                    type="text"
                    required
                    placeholder="Full Name *"
                    value={consultForm.fullName}
                    onChange={(e) => setConsultForm({ ...consultForm, fullName: e.target.value })}
                    className="input-field"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Phone Number *"
                    value={consultForm.phone}
                    onChange={(e) => setConsultForm({ ...consultForm, phone: e.target.value })}
                    className="input-field"
                  />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={consultForm.email}
                    onChange={(e) => setConsultForm({ ...consultForm, email: e.target.value })}
                    className="input-field"
                  />
                  <textarea
                    rows={3}
                    placeholder="Plot location, approximate area, or timeline..."
                    value={consultForm.description}
                    onChange={(e) => setConsultForm({ ...consultForm, description: e.target.value })}
                    className="input-field"
                  />

                  <SpamGuardField
                    value={challengeAnswer}
                    onChange={setChallengeAnswer}
                    onTokenChange={setChallengeToken}
                    resetSignal={resetSignal}
                  />

                  <button type="submit" disabled={submitting} className="btn-primary w-full justify-center">
                    {submitting ? 'Sending Request...' : 'Request a Free Consultation'}
                  </button>
                </form>
              </div>
            </aside>
          </div>
        </section>
      )}

      {/* Construction Workflow */}
      <section className="py-16 bg-[#F4F6F8] border-t border-gray-200">
        <div className="container-site">
          <div className="mb-10 max-w-2xl">
            <span className="section-eyebrow">
              <span className="h-0.5 w-6 bg-[#F5B82E]" />
              Standard Operating Procedure
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold text-[#101C35]">
              Our 5-Step Construction Workflow
            </h2>
          </div>
          <ConstructionWorkflow />
        </div>
      </section>
    </>
  );
}
