import React, { useState } from 'react';
import { Truck, HardHat, Wrench, UploadCloud, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { publicApi } from '../services/api';
import PageMeta from '../components/PageMeta';
import SpamGuardField from '../components/SpamGuardField';

const VENDOR_TYPES = [
  {
    type: 'Material Supplier',
    label: 'Material Suppliers',
    desc: 'Steel, cement, RMC, aggregates, tiles, plumbing, electrical & glazing distributors.',
    Icon: Truck,
  },
  {
    type: 'Contractor',
    label: 'Contractors',
    desc: 'Turnkey civil, PEB steel fabrication, MEP, HVAC, and roadwork contracting firms.',
    Icon: HardHat,
  },
  {
    type: 'Subcontractor',
    label: 'Subcontractors',
    desc: 'Bar bending, shuttering, plastering, waterproofing, tiling, painting & carpentry teams.',
    Icon: Wrench,
  },
];

export default function VendorsPage() {
  const [vendorType, setVendorType] = useState('Material Supplier');
  const [form, setForm] = useState({
    companyName: '',
    contactPerson: '',
    phone: '',
    email: '',
    businessCategory: '',
    address: '',
  });
  const [docFile, setDocFile] = useState(null);
  const [challengeToken, setChallengeToken] = useState('');
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [resetSignal, setResetSignal] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: '', message: '' });
    try {
      const fd = new FormData();
      fd.append('vendorType', vendorType);
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (docFile) fd.append('document', docFile);
      fd.append('websiteHoneypot', e.target.elements.websiteHoneypot?.value || '');
      fd.append('challengeToken', challengeToken);
      fd.append('challengeAnswer', challengeAnswer);

      const res = await publicApi.registerVendor(fd);
      setFeedback({ type: 'success', message: res.message });
      setForm({
        companyName: '',
        contactPerson: '',
        phone: '',
        email: '',
        businessCategory: '',
        address: '',
      });
      setDocFile(null);
      e.target.reset();
      setResetSignal((n) => n + 1);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Vendor & Partner Registration"
        description="Register as an approved Material Supplier, Contractor, or Subcontractor with ApexBuild Infrastructure."
      />

      <section className="bg-[#101C35] py-16 text-white border-b-4 border-[#F5B82E]">
        <div className="container-site">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5B82E]">Procurement &amp; Empanelment</span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-5xl">
            Vendor &amp; Contractor Registration
          </h1>
          <p className="mt-4 max-w-2xl text-base text-gray-300">
            Select your registration category below to submit your company profile, trade expertise, and compliance
            documents for procurement review.
          </p>
        </div>
      </section>

      <section className="py-16 bg-[#F4F6F8]">
        <div className="container-site max-w-4xl">
          {/* Separate Category Selector Cards */}
          <div className="grid gap-4 md:grid-cols-3 mb-8">
            {VENDOR_TYPES.map(({ type, label, desc, Icon }) => (
              <button
                key={type}
                type="button"
                onClick={() => setVendorType(type)}
                className={`rounded-sm border p-5 text-left transition ${
                  vendorType === type
                    ? 'border-[#101C35] bg-[#101C35] text-white shadow-card'
                    : 'border-gray-200 bg-white text-[#252A34] hover:border-[#101C35]'
                }`}
              >
                <Icon className={`h-6 w-6 mb-3 ${vendorType === type ? 'text-[#F5B82E]' : 'text-[#101C35]'}`} />
                <h2 className="font-heading text-base font-bold">{label}</h2>
                <p className={`mt-1 text-xs leading-relaxed ${vendorType === type ? 'text-gray-300' : 'text-gray-600'}`}>
                  {desc}
                </p>
              </button>
            ))}
          </div>

          {/* Registration Form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-sm border border-gray-200 bg-white p-8 shadow-card space-y-5"
          >
            <div className="border-b border-gray-100 pb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#E0A31C]">
                Selected Form: {vendorType}
              </span>
              <h2 className="font-heading text-2xl font-bold text-[#101C35] mt-1">
                {vendorType} Empanelment Application
              </h2>
            </div>

            {feedback.message && (
              <div
                className={`flex items-start gap-2.5 rounded-sm p-3.5 text-sm ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                  Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                  Contact Person *
                </label>
                <input
                  type="text"
                  required
                  value={form.contactPerson}
                  onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                Business Category / Trade Specialization *
              </label>
              <input
                type="text"
                required
                value={form.businessCategory}
                onChange={(e) => setForm({ ...form, businessCategory: e.target.value })}
                placeholder="e.g. TMT Steel Supply, RCC Shuttering, HVAC & MEP, Waterproofing"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                Registered Business Address *
              </label>
              <textarea
                rows={3}
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                Documents Upload (GST Certificate / Company Profile / Brochure)
              </label>
              <label className="flex cursor-pointer items-center gap-3 rounded-sm border border-dashed border-gray-300 bg-[#F4F6F8] p-4 hover:border-[#101C35]">
                <UploadCloud className="h-6 w-6 text-[#101C35]" />
                <div className="text-xs">
                  <p className="font-semibold text-[#101C35]">
                    {docFile ? docFile.name : 'Click to attach compliance document (optional)'}
                  </p>
                  <p className="text-gray-500">PDF, DOC, DOCX, JPG, PNG, WebP up to 8MB</p>
                </div>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
                  onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>

            <SpamGuardField
              value={challengeAnswer}
              onChange={setChallengeAnswer}
              onTokenChange={setChallengeToken}
              resetSignal={resetSignal}
            />

            <button type="submit" disabled={submitting} className="btn-primary w-full justify-center py-3.5">
              {submitting ? 'Submitting Registration...' : `Submit ${vendorType} Registration`}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
