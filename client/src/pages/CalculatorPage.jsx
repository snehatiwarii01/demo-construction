import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, CheckCircle2, AlertCircle, Lock, ArrowRight, RotateCcw } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { publicApi } from '../services/api';
import PageMeta from '../components/PageMeta';
import SpamGuardField from '../components/SpamGuardField';

const QUALITY_INFO = {
  Basic: 'Standard structural RCC frame, vitrified tiles, branded electricals & solid flush doors.',
  Premium: 'Upgraded architectural finishes, premium sanitaryware, UPVC/aluminum windows & modular prep.',
  Luxury: 'Italian/natural marble options, acoustic glazing, smart automation conduits & bespoke facade.',
};

function formatCurrency(val) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val || 0);
}

export default function CalculatorPage() {
  const { settings } = useSite();
  const rates = settings?.calculatorRates || { Basic: 1750, Premium: 2250, Luxury: 2950 };

  const [inputs, setInputs] = useState({
    plotAreaSqFt: 1500,
    floors: 2,
    quality: 'Premium',
    fullName: '',
    mobile: '',
    whatsapp: '',
  });
  const [challengeToken, setChallengeToken] = useState('');
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [resetSignal, setResetSignal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const previewArea = Math.max(0, Number(inputs.plotAreaSqFt || 0) * Number(inputs.floors || 1));

  const handleCalculate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const honeypot = e.target.elements.websiteHoneypot?.value || '';
      const res = await publicApi.calculateCost({
        ...inputs,
        plotAreaSqFt: Number(inputs.plotAreaSqFt),
        floors: Number(inputs.floors),
        websiteHoneypot: honeypot,
        challengeToken,
        challengeAnswer,
      });
      setResult(res);
      setResetSignal((n) => n + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Construction Cost Calculator"
        description="Estimate your residential or commercial construction budget based on plot area, floors, and build quality."
      />

      <section className="bg-[#101C35] py-16 text-white border-b-4 border-[#F5B82E]">
        <div className="container-site">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5B82E]">Budget Estimator</span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-5xl">
            Interactive Construction Cost Calculator
          </h1>
          <p className="mt-4 max-w-2xl text-base text-gray-300">
            Configure your plot dimensions, floor count, and specification tier to generate an instant approximate
            budget based on configurable sample engineering rates.
          </p>
        </div>
      </section>

      <section className="py-16 bg-[#F4F6F8]">
        <div className="container-site grid gap-10 lg:grid-cols-12 items-start">
          {/* Form Column */}
          <form
            onSubmit={handleCalculate}
            className="lg:col-span-7 rounded-sm border border-gray-200 bg-white p-8 shadow-card space-y-6"
          >
            <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-[#101C35] text-[#F5B82E]">
                <Calculator className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading text-xl font-bold text-[#101C35]">1. Project Specifications</h2>
                <p className="text-xs text-gray-500">Select area, floors, and material grade.</p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                  Plot Area (Sq. Ft.) *
                </label>
                <input
                  type="number"
                  min={100}
                  max={500000}
                  required
                  value={inputs.plotAreaSqFt}
                  onChange={(e) => setInputs({ ...inputs, plotAreaSqFt: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                  Number of Floors *
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  required
                  value={inputs.floors}
                  onChange={(e) => setInputs({ ...inputs, floors: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-2">
                Construction Quality Tier *
              </label>
              <div className="grid gap-3 sm:grid-cols-3">
                {['Basic', 'Premium', 'Luxury'].map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setInputs({ ...inputs, quality: tier })}
                    className={`rounded-sm border p-4 text-left transition ${
                      inputs.quality === tier
                        ? 'border-[#101C35] bg-[#FEF7E0] ring-1 ring-[#101C35]'
                        : 'border-gray-200 bg-white hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-heading text-sm font-bold text-[#101C35]">{tier}</span>
                      <span className="text-xs font-bold text-[#101C35]">
                        {formatCurrency(rates[tier])}/sq.ft
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-gray-600">{QUALITY_INFO[tier]}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <div className="flex items-center gap-2 mb-4">
                <Lock className="h-4 w-4 text-[#F5B82E]" />
                <h3 className="font-heading text-lg font-bold text-[#101C35]">
                  2. Enter Contact Details to View Your Estimate
                </h3>
              </div>

              {error && (
                <div className="mb-4 flex items-start gap-2 rounded-sm border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
                  <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-3 mb-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Your name"
                    value={inputs.fullName}
                    onChange={(e) => setInputs({ ...inputs, fullName: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98000 00000"
                    value={inputs.mobile}
                    onChange={(e) => setInputs({ ...inputs, mobile: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                    WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98000 00000"
                    value={inputs.whatsapp}
                    onChange={(e) => setInputs({ ...inputs, whatsapp: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <SpamGuardField
                value={challengeAnswer}
                onChange={setChallengeAnswer}
                onTokenChange={setChallengeToken}
                resetSignal={resetSignal}
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-4 text-sm">
              {loading ? 'Calculating & Saving Estimate...' : 'Calculate Construction Cost'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Summary & Output Column */}
          <div className="lg:col-span-5 space-y-6">
            {!result ? (
              <div className="rounded-sm border border-[#101C35]/15 bg-[#101C35] p-8 text-white shadow-card">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#F5B82E]">
                  Live Built-Up Preview
                </span>
                <h2 className="mt-2 font-heading text-2xl font-bold">Ready to Compute Budget</h2>
                <div className="mt-6 space-y-3 border-y border-white/15 py-5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-300">Selected Plot Area</span>
                    <span className="font-bold">{Number(inputs.plotAreaSqFt || 0).toLocaleString()} Sq. Ft.</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Number of Floors</span>
                    <span className="font-bold">{inputs.floors}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Construction Quality</span>
                    <span className="font-bold text-[#F5B82E]">{inputs.quality}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Estimated Built-up Area</span>
                    <span className="font-bold">{previewArea.toLocaleString()} Sq. Ft.</span>
                  </div>
                </div>
                <p className="mt-5 text-xs leading-relaxed text-gray-300">
                  Complete your Name, Mobile, and WhatsApp details on the left to unlock the full cost calculation and
                  rate breakdown.
                </p>
              </div>
            ) : (
              <div className="rounded-sm border-2 border-[#F5B82E] bg-white p-8 shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
                  <div className="flex items-center gap-2 text-emerald-700">
                    <CheckCircle2 className="h-5 w-5" />
                    <span className="text-xs font-bold uppercase tracking-wider">Estimate Unlocked</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setResult(null)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-[#101C35]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reset
                  </button>
                </div>

                <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Estimated Construction Cost
                </p>
                <p className="mt-1 font-heading text-4xl font-extrabold text-[#101C35]">
                  {formatCurrency(result.lead.estimatedCost)}
                </p>
                <p className="mt-1 text-xs font-medium text-gray-500">
                  Calculated at {formatCurrency(result.lead.ratePerSqFt)} / Sq. Ft. ({result.lead.quality} Tier)
                </p>

                <div className="mt-6 space-y-3 border-y border-gray-200 py-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Selected Plot Area</span>
                    <span className="font-bold text-[#101C35]">
                      {result.lead.plotAreaSqFt.toLocaleString()} Sq. Ft.
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Number of Floors</span>
                    <span className="font-bold text-[#101C35]">{result.lead.floors}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Construction Quality</span>
                    <span className="font-bold text-[#101C35]">{result.lead.quality}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Built-up Area</span>
                    <span className="font-bold text-[#101C35]">
                      {result.lead.totalBuiltUpSqFt.toLocaleString()} Sq. Ft.
                    </span>
                  </div>
                </div>

                <div className="mt-5 rounded-sm bg-[#FEF7E0] border border-[#F5B82E]/50 p-4 text-xs leading-relaxed text-[#101C35]">
                  <strong>Disclaimer:</strong> {result.disclaimer}
                </div>

                <div className="mt-6 flex flex-col gap-3">
                  <Link to="/contact" className="btn-navy w-full justify-center">
                    Request Detailed BOQ &amp; Site Visit
                  </Link>
                </div>
              </div>
            )}

            <div className="rounded-sm border border-gray-200 bg-white p-6 text-xs leading-relaxed text-gray-600">
              <p className="font-heading text-sm font-bold text-[#101C35] mb-1.5">How Rates Are Configured</p>
              <p>
                Base rates (Basic, Premium, Luxury) are sample indicative values and can be adjusted anytime by the
                company team inside the Admin CMS under Settings.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
