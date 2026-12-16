import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, UploadCloud, Save, X } from 'lucide-react';
import { adminApi } from '../../services/api';

export function AdminServicesPanel({ onChanged }) {
  const [services, setServices] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: '',
    shortDescription: '',
    description: '',
    imageUrl: '/images/project-residential.webp',
    benefitsText: '',
    methodologyText: '',
    qualityText: '',
    order: 1,
    active: true,
  });
  const [msg, setMsg] = useState('');

  const load = async () => {
    const res = await adminApi.getServices();
    setServices(res.services || []);
  };
  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      shortDescription: form.shortDescription,
      description: form.description,
      imageUrl: form.imageUrl,
      benefits: form.benefitsText.split('\n').map((s) => s.trim()).filter(Boolean),
      methodology: form.methodologyText.split('\n').map((s) => s.trim()).filter(Boolean),
      qualityStandards: form.qualityText.split('\n').map((s) => s.trim()).filter(Boolean),
      order: Number(form.order) || 1,
      active: !!form.active,
    };
    if (editing === 'new') await adminApi.createService(payload);
    else await adminApi.updateService(editing, payload);
    setEditing(null);
    setMsg('Service saved.');
    await load();
    onChanged?.();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-xl font-bold text-[#101C35]">Manage Services</h2>
          <p className="text-xs text-gray-500">Edit descriptions, images, benefits, methodology, and standards.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm({
              title: '',
              shortDescription: '',
              description: '',
              imageUrl: '/images/project-residential.webp',
              benefitsText: '',
              methodologyText: '',
              qualityText: '',
              order: services.length + 1,
              active: true,
            });
            setEditing('new');
          }}
          className="btn-primary text-xs py-2.5"
        >
          <Plus className="h-4 w-4" /> Add Service
        </button>
      </div>

      {msg && <div className="rounded-sm bg-[#FEF7E0] p-3 text-xs font-medium text-[#101C35]">{msg}</div>}

      {editing && (
        <form onSubmit={handleSave} className="rounded-sm border border-[#101C35] bg-white p-6 space-y-4">
          <div className="flex justify-between items-center border-b pb-2">
            <h3 className="font-heading font-bold text-[#101C35]">
              {editing === 'new' ? 'New Service' : 'Edit Service'}
            </h3>
            <button type="button" onClick={() => setEditing(null)}>
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Service Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-field"
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Image URL"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="input-field"
              />
              <label className="btn-outline-dark text-xs py-2.5 px-3 cursor-pointer shrink-0">
                <UploadCloud className="h-4 w-4" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const res = await adminApi.uploadImage(f);
                      setForm((prev) => ({ ...prev, imageUrl: res.url }));
                    }
                  }}
                />
              </label>
            </div>
          </div>
          <input
            type="text"
            required
            placeholder="Short summary"
            value={form.shortDescription}
            onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
            className="input-field"
          />
          <textarea
            rows={3}
            required
            placeholder="Full description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-field"
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold mb-1">Benefits (one per line)</label>
              <textarea
                rows={4}
                value={form.benefitsText}
                onChange={(e) => setForm({ ...form, benefitsText: e.target.value })}
                className="input-field text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Methodology Steps (one per line)</label>
              <textarea
                rows={4}
                value={form.methodologyText}
                onChange={(e) => setForm({ ...form, methodologyText: e.target.value })}
                className="input-field text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Quality Standards (one per line)</label>
              <textarea
                rows={4}
                value={form.qualityText}
                onChange={(e) => setForm({ ...form, qualityText: e.target.value })}
                className="input-field text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="btn-outline-dark text-xs py-2">
              Cancel
            </button>
            <button type="submit" className="btn-primary text-xs py-2">
              Save Service
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {services.map((s) => (
          <div key={s._id} className="flex gap-4 rounded-sm border border-gray-200 bg-white p-4 shadow-card">
            <img src={s.imageUrl} alt="" className="h-20 w-24 rounded-sm object-cover shrink-0" />
            <div className="flex-1">
              <h3 className="font-heading text-base font-bold text-[#101C35]">{s.title}</h3>
              <p className="text-xs text-gray-600 line-clamp-2 mt-1">{s.shortDescription}</p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      title: s.title,
                      shortDescription: s.shortDescription,
                      description: s.description,
                      imageUrl: s.imageUrl,
                      benefitsText: (s.benefits || []).join('\n'),
                      methodologyText: (s.methodology || []).join('\n'),
                      qualityText: (s.qualityStandards || []).join('\n'),
                      order: s.order || 1,
                      active: s.active !== false,
                    });
                    setEditing(s._id);
                  }}
                  className="inline-flex items-center gap-1 rounded-sm border border-gray-300 px-2.5 py-1 text-xs hover:bg-gray-100"
                >
                  <Pencil className="h-3 w-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (window.confirm('Delete this service?')) {
                      await adminApi.deleteService(s._id);
                      await load();
                      onChanged?.();
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-sm border border-red-200 px-2.5 py-1 text-xs text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminTestimonialsPanel({ onChanged }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ clientName: '', roleOrCompany: '', projectName: '', quote: '', rating: 5 });
  const [editingId, setEditingId] = useState(null);

  const load = async () => {
    const res = await adminApi.getTestimonials();
    setItems(res.testimonials || []);
  };
  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await adminApi.updateTestimonial(editingId, form);
    } else {
      await adminApi.createTestimonial({ ...form, active: true });
    }
    setForm({ clientName: '', roleOrCompany: '', projectName: '', quote: '', rating: 5 });
    setEditingId(null);
    await load();
    onChanged?.();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-xl font-bold text-[#101C35]">Manage Client Testimonials</h2>
        <p className="text-xs text-gray-500">Add, update, or remove testimonials shown on the Home page.</p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-sm border border-gray-200 bg-white p-5 shadow-card space-y-3">
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Client Name *"
            value={form.clientName}
            onChange={(e) => setForm({ ...form, clientName: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            required
            placeholder="Role / Company *"
            value={form.roleOrCompany}
            onChange={(e) => setForm({ ...form, roleOrCompany: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Project Name"
            value={form.projectName}
            onChange={(e) => setForm({ ...form, projectName: e.target.value })}
            className="input-field"
          />
        </div>
        <textarea
          rows={2}
          required
          placeholder="Client testimonial quote *"
          value={form.quote}
          onChange={(e) => setForm({ ...form, quote: e.target.value })}
          className="input-field"
        />
        <div className="flex justify-end gap-2">
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({ clientName: '', roleOrCompany: '', projectName: '', quote: '', rating: 5 });
              }}
              className="btn-outline-dark text-xs py-2"
            >
              Cancel
            </button>
          )}
          <button type="submit" className="btn-primary text-xs py-2">
            {editingId ? 'Update Testimonial' : 'Add Testimonial'}
          </button>
        </div>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((t) => (
          <div key={t._id} className="rounded-sm border border-gray-200 bg-white p-5 shadow-card">
            <p className="text-sm text-gray-700 italic mb-3">&ldquo;{t.quote}&rdquo;</p>
            <div className="flex items-center justify-between border-t pt-3">
              <div>
                <p className="text-xs font-bold text-[#101C35]">{t.clientName}</p>
                <p className="text-[11px] text-gray-500">{t.roleOrCompany}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      clientName: t.clientName,
                      roleOrCompany: t.roleOrCompany,
                      projectName: t.projectName || '',
                      quote: t.quote,
                      rating: t.rating || 5,
                    });
                    setEditingId(t._id);
                  }}
                  className="text-xs font-semibold text-[#101C35] hover:underline"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await adminApi.deleteTestimonial(t._id);
                    await load();
                    onChanged?.();
                  }}
                  className="text-xs font-semibold text-red-700 hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsPanel({ onChanged }) {
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    adminApi.getSettings().then((res) => setSettings(res.settings));
  }, []);

  if (!settings) return <div className="text-sm text-gray-500">Loading settings...</div>;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      const res = await adminApi.updateSettings(settings);
      setSettings(res.settings);
      setMsg('Company details and calculator rates saved successfully.');
      onChanged?.();
    } catch (err) {
      setMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-xl font-bold text-[#101C35]">Company Information &amp; Calculator Rates</h2>
          <p className="text-xs text-gray-500">Update contact details, about copy, stats, and per Sq. Ft. rates.</p>
        </div>
        <button type="submit" disabled={saving} className="btn-primary text-xs py-2.5">
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {msg && <div className="rounded-sm bg-[#FEF7E0] p-3 text-xs font-medium text-[#101C35]">{msg}</div>}

      <div className="rounded-sm border border-gray-200 bg-white p-6 shadow-card space-y-4">
        <h3 className="font-heading text-base font-bold text-[#101C35]">Corporate Identity &amp; Contact</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold mb-1">Company Name</label>
            <input
              type="text"
              value={settings.companyName || ''}
              onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Hero Tagline</label>
            <input
              type="text"
              value={settings.tagline || ''}
              onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Phone Number</label>
            <input
              type="text"
              value={settings.phone || ''}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">WhatsApp Number (digits with country code)</label>
            <input
              type="text"
              value={settings.whatsappNumber || ''}
              onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Email</label>
            <input
              type="email"
              value={settings.email || ''}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Office Hours</label>
            <input
              type="text"
              value={settings.officeHours || ''}
              onChange={(e) => setSettings({ ...settings, officeHours: e.target.value })}
              className="input-field"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Office Address</label>
          <input
            type="text"
            value={settings.address || ''}
            onChange={(e) => setSettings({ ...settings, address: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">About Us Introduction</label>
          <textarea
            rows={3}
            value={settings.aboutIntro || ''}
            onChange={(e) => setSettings({ ...settings, aboutIntro: e.target.value })}
            className="input-field"
          />
        </div>
      </div>

      <div className="rounded-sm border border-gray-200 bg-white p-6 shadow-card space-y-4">
        <h3 className="font-heading text-base font-bold text-[#101C35]">
          Construction Cost Calculator Rates (per Sq. Ft.)
        </h3>
        <div className="grid gap-4 sm:grid-cols-3">
          {['Basic', 'Premium', 'Luxury'].map((tier) => (
            <div key={tier}>
              <label className="block text-xs font-bold uppercase text-[#101C35] mb-1">{tier} Quality Rate</label>
              <input
                type="number"
                min={500}
                value={settings.calculatorRates?.[tier] || 0}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    calculatorRates: { ...settings.calculatorRates, [tier]: Number(e.target.value) },
                  })
                }
                className="input-field"
              />
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
