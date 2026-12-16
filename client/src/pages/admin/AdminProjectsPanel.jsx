import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, UploadCloud, X } from 'lucide-react';
import { adminApi } from '../../services/api';

const EMPTY_PROJECT = {
  title: '',
  category: 'Residential',
  status: 'Ongoing',
  location: '',
  totalAreaSqFt: '',
  completionTime: '',
  clientName: '',
  architectName: '',
  summary: '',
  description: '',
  thumbnailUrl: '/images/project-residential.webp',
  beforeImageUrl: '/images/stage-structure.webp',
  afterImageUrl: '/images/project-residential.webp',
  videoWalkthroughUrl: '',
  featured: true,
};

export default function AdminProjectsPanel({ onChanged }) {
  const [projects, setProjects] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');

  const load = async () => {
    const res = await adminApi.getProjects();
    setProjects(res.projects || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleImageUpload = async (field, file) => {
    if (!file) return;
    setUploading(true);
    try {
      const res = await adminApi.uploadImage(file);
      setForm((f) => ({ ...f, [field]: res.url }));
      setMsg('Image uploaded & optimized to WebP.');
    } catch (err) {
      setMsg(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      if (editing === 'new') {
        await adminApi.createProject(form);
        setMsg('Project created.');
      } else {
        await adminApi.updateProject(editing, form);
        setMsg('Project updated.');
      }
      setEditing(null);
      await load();
      onChanged?.();
    } catch (err) {
      setMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusToggle = async (project) => {
    const nextStatus = project.status === 'Ongoing' ? 'Completed' : 'Ongoing';
    await adminApi.updateProject(project._id, { status: nextStatus });
    await load();
    onChanged?.();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project permanently?')) return;
    await adminApi.deleteProject(id);
    await load();
    onChanged?.();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-[#101C35]">Manage Projects Portfolio</h2>
          <p className="text-xs text-gray-500">Add, edit, upload WebP images, or toggle Ongoing/Completed status.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_PROJECT);
            setEditing('new');
          }}
          className="btn-primary text-xs py-2.5"
        >
          <Plus className="h-4 w-4" />
          Add New Project
        </button>
      </div>

      {msg && (
        <div className="rounded-sm border border-gray-200 bg-[#FEF7E0] px-4 py-2.5 text-xs font-medium text-[#101C35]">
          {msg}
        </div>
      )}

      {editing && (
        <form onSubmit={handleSubmit} className="rounded-sm border border-[#101C35] bg-white p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-heading text-lg font-bold text-[#101C35]">
              {editing === 'new' ? 'Create Project' : 'Edit Project'}
            </h3>
            <button type="button" onClick={() => setEditing(null)} className="text-gray-500 hover:text-[#101C35]">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-[#101C35] mb-1">Project Name *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#101C35] mb-1">Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              >
                <option>Residential</option>
                <option>Commercial</option>
                <option>Industrial</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#101C35] mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="input-field"
              >
                <option>Ongoing</option>
                <option>Completed</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#101C35] mb-1">Location *</label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#101C35] mb-1">Total Area (Sq. Ft.) *</label>
              <input
                type="text"
                required
                value={form.totalAreaSqFt}
                onChange={(e) => setForm({ ...form, totalAreaSqFt: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#101C35] mb-1">Completion Time *</label>
              <input
                type="text"
                required
                value={form.completionTime}
                onChange={(e) => setForm({ ...form, completionTime: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase text-[#101C35] mb-1">Client Name</label>
              <input
                type="text"
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#101C35] mb-1">Architect Name</label>
              <input
                type="text"
                value={form.architectName}
                onChange={(e) => setForm({ ...form, architectName: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#101C35] mb-1">Summary *</label>
            <input
              type="text"
              required
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#101C35] mb-1">Full Overview *</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { field: 'thumbnailUrl', label: 'Thumbnail Image' },
              { field: 'beforeImageUrl', label: 'Before Slider Image' },
              { field: 'afterImageUrl', label: 'After Slider Image' },
            ].map(({ field, label }) => (
              <div key={field} className="rounded-sm border border-gray-200 bg-[#F4F6F8] p-3">
                <label className="block text-xs font-bold text-[#101C35] mb-1">{label}</label>
                <input
                  type="text"
                  value={form[field]}
                  onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                  className="input-field py-1.5 text-xs mb-2"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#101C35] hover:text-[#E0A31C]">
                  <UploadCloud className="h-4 w-4" />
                  <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload(field, e.target.files?.[0])}
                  />
                </label>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#101C35]">
              <input
                type="checkbox"
                checked={!!form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              Featured on Home Page
            </label>

            <div className="flex gap-3">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline-dark text-xs py-2">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary text-xs py-2">
                {saving ? 'Saving...' : 'Save Project'}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-sm border border-gray-200 bg-white shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#101C35] text-xs uppercase text-gray-200">
            <tr>
              <th className="px-4 py-3">Project</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {projects.map((p) => (
              <tr key={p._id} className="hover:bg-[#F4F6F8]">
                <td className="px-4 py-3 font-semibold text-[#101C35] flex items-center gap-3">
                  <img src={p.thumbnailUrl} alt="" className="h-10 w-14 rounded-sm object-cover bg-gray-100" />
                  <span>{p.title}</span>
                </td>
                <td className="px-4 py-3 text-xs">{p.category}</td>
                <td className="px-4 py-3 text-xs text-gray-600">{p.location}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleStatusToggle(p)}
                    title="Click to toggle Ongoing / Completed"
                    className={`rounded-sm px-2.5 py-1 text-xs font-bold ${
                      p.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-[#FEF7E0] text-[#101C35]'
                    }`}
                  >
                    {p.status}
                  </button>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      setForm({ ...EMPTY_PROJECT, ...p });
                      setEditing(p._id);
                    }}
                    className="inline-flex items-center gap-1 rounded-sm border border-gray-300 px-2.5 py-1 text-xs hover:bg-gray-100"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p._id)}
                    className="inline-flex items-center gap-1 rounded-sm border border-red-200 px-2.5 py-1 text-xs text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
