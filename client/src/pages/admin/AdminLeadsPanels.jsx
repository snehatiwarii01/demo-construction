import React, { useEffect, useState } from 'react';
import { Trash2, Plus, ExternalLink } from 'lucide-react';
import { adminApi } from '../../services/api';

export function AdminInquiriesPanel({ onChanged }) {
  const [inquiries, setInquiries] = useState([]);

  const load = async () => {
    const res = await adminApi.getInquiries();
    setInquiries(res.inquiries || []);
  };
  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-heading text-xl font-bold text-[#101C35]">Contact &amp; Quick Inquiries</h2>
        <p className="text-xs text-gray-500">Manage incoming quote requests and consultation inquiries.</p>
      </div>
      <div className="overflow-x-auto rounded-sm border border-gray-200 bg-white shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#101C35] text-xs uppercase text-gray-200">
            <tr>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Source / Type</th>
              <th className="px-4 py-3">Site Details</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {inquiries.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-xs text-gray-500">
                  No inquiries received yet.
                </td>
              </tr>
            ) : (
              inquiries.map((inq) => (
                <tr key={inq._id} className="hover:bg-[#F4F6F8]">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#101C35]">{inq.fullName}</p>
                    <p className="text-xs text-gray-600">{inq.phone}</p>
                    {inq.email && <p className="text-xs text-gray-500">{inq.email}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="inline-block rounded-sm bg-[#FEF7E0] px-2 py-0.5 font-bold uppercase text-[#101C35] mb-1">
                      {inq.source}
                    </span>
                    <p className="font-medium text-gray-700">{inq.projectType}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600 max-w-xs">
                    {inq.plotLocation && <p>Loc: {inq.plotLocation}</p>}
                    {inq.plotSize && <p>Size: {inq.plotSize}</p>}
                    {inq.estimatedBudget && <p>Budget: {inq.estimatedBudget}</p>}
                    {inq.description && <p className="mt-1 text-gray-500 line-clamp-2">{inq.description}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={inq.status}
                      onChange={async (e) => {
                        await adminApi.updateInquiry(inq._id, { status: e.target.value });
                        await load();
                        onChanged?.();
                      }}
                      className="rounded-sm border border-gray-300 bg-white px-2 py-1 text-xs font-semibold"
                    >
                      <option>New</option>
                      <option>Contacted</option>
                      <option>Quoted</option>
                      <option>Closed</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={async () => {
                        await adminApi.deleteInquiry(inq._id);
                        await load();
                        onChanged?.();
                      }}
                      className="text-red-700 hover:underline inline-flex items-center gap-1 text-xs"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminCalculatorLeadsPanel({ onChanged }) {
  const [leads, setLeads] = useState([]);

  const load = async () => {
    const res = await adminApi.getCalculatorLeads();
    setLeads(res.leads || []);
  };
  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-heading text-xl font-bold text-[#101C35]">Cost Calculator Leads</h2>
        <p className="text-xs text-gray-500">Prospects who generated construction budget estimates.</p>
      </div>
      <div className="overflow-x-auto rounded-sm border border-gray-200 bg-white shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#101C35] text-xs uppercase text-gray-200">
            <tr>
              <th className="px-4 py-3">Prospect</th>
              <th className="px-4 py-3">Specs</th>
              <th className="px-4 py-3">Estimated Cost</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {leads.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-xs text-gray-500">
                  No calculator leads captured yet.
                </td>
              </tr>
            ) : (
              leads.map((l) => (
                <tr key={l._id} className="hover:bg-[#F4F6F8]">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#101C35]">{l.fullName}</p>
                    <p className="text-xs text-gray-600">Mob: {l.mobile}</p>
                    <p className="text-xs text-emerald-700">WA: {l.whatsapp}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-700">
                    <p>Plot: {l.plotAreaSqFt} Sq.Ft. × {l.floors} Floors</p>
                    <p>Built-up: {l.totalBuiltUpSqFt} Sq.Ft. ({l.quality})</p>
                  </td>
                  <td className="px-4 py-3 font-heading font-bold text-[#101C35]">
                    ₹{Number(l.estimatedCost).toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={l.status}
                      onChange={async (e) => {
                        await adminApi.updateCalculatorLead(l._id, { status: e.target.value });
                        await load();
                        onChanged?.();
                      }}
                      className="rounded-sm border border-gray-300 bg-white px-2 py-1 text-xs font-semibold"
                    >
                      <option>New</option>
                      <option>Follow-up</option>
                      <option>Converted</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminCareersPanel() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [newJob, setNewJob] = useState({
    title: '',
    department: 'Civil Engineering',
    location: 'Bengaluru',
    experience: '3-5 Years',
    type: 'Full-Time',
    description: '',
  });

  const load = async () => {
    const [jRes, aRes] = await Promise.all([adminApi.getJobs(), adminApi.getApplications()]);
    setJobs(jRes.jobs || []);
    setApplications(aRes.applications || []);
  };
  useEffect(() => {
    load();
  }, []);

  const handleAddJob = async (e) => {
    e.preventDefault();
    await adminApi.createJob({ ...newJob, active: true });
    setNewJob({
      title: '',
      department: 'Civil Engineering',
      location: 'Bengaluru',
      experience: '3-5 Years',
      type: 'Full-Time',
      description: '',
    });
    await load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-heading text-xl font-bold text-[#101C35] mb-3">Post Job Vacancy</h2>
        <form onSubmit={handleAddJob} className="rounded-sm border border-gray-200 bg-white p-5 shadow-card space-y-3">
          <div className="grid gap-3 sm:grid-cols-4">
            <input
              type="text"
              required
              placeholder="Job Title *"
              value={newJob.title}
              onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
              className="input-field sm:col-span-2"
            />
            <input
              type="text"
              required
              placeholder="Department"
              value={newJob.department}
              onChange={(e) => setNewJob({ ...newJob, department: e.target.value })}
              className="input-field"
            />
            <input
              type="text"
              required
              placeholder="Experience"
              value={newJob.experience}
              onChange={(e) => setNewJob({ ...newJob, experience: e.target.value })}
              className="input-field"
            />
          </div>
          <textarea
            rows={2}
            required
            placeholder="Role responsibilities *"
            value={newJob.description}
            onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
            className="input-field"
          />
          <button type="submit" className="btn-primary text-xs py-2">
            <Plus className="h-4 w-4" /> Publish Opening
          </button>
        </form>
      </div>

      <div>
        <h3 className="font-heading text-lg font-bold text-[#101C35] mb-3">Active Vacancies ({jobs.length})</h3>
        <div className="grid gap-3 md:grid-cols-3">
          {jobs.map((j) => (
            <div key={j._id} className="rounded-sm border border-gray-200 bg-white p-4 shadow-card flex flex-col justify-between">
              <div>
                <p className="font-bold text-sm text-[#101C35]">{j.title}</p>
                <p className="text-xs text-gray-500 mt-1">{j.department} • {j.experience}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await adminApi.deleteJob(j._id);
                  await load();
                }}
                className="mt-3 text-xs text-red-700 hover:underline self-start"
              >
                Remove Opening
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-heading text-lg font-bold text-[#101C35] mb-3">
          Candidate Applications ({applications.length})
        </h3>
        <div className="overflow-x-auto rounded-sm border border-gray-200 bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#101C35] text-xs uppercase text-gray-200">
              <tr>
                <th className="px-4 py-3">Applicant</th>
                <th className="px-4 py-3">Position</th>
                <th className="px-4 py-3">Resume</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-xs text-gray-500">
                    No job applications submitted yet.
                  </td>
                </tr>
              ) : (
                applications.map((a) => (
                  <tr key={a._id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#101C35]">{a.fullName}</p>
                      <p className="text-xs text-gray-600">{a.email} • {a.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">{a.jobTitle} ({a.experienceYears})</td>
                    <td className="px-4 py-3 text-xs">
                      <a
                        href={a.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[#101C35] hover:text-[#E0A31C]"
                      >
                        Download CV <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={a.status}
                        onChange={async (e) => {
                          await adminApi.updateApplication(a._id, { status: e.target.value });
                          await load();
                        }}
                        className="rounded-sm border border-gray-300 px-2 py-1 text-xs font-semibold"
                      >
                        <option>New</option>
                        <option>Shortlisted</option>
                        <option>Rejected</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AdminVendorsPanel() {
  const [vendors, setVendors] = useState([]);

  const load = async () => {
    const res = await adminApi.getVendors();
    setVendors(res.vendors || []);
  };
  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-heading text-xl font-bold text-[#101C35]">Vendor &amp; Contractor Registrations</h2>
        <p className="text-xs text-gray-500">Review supplier, contractor, and subcontractor empanelment requests.</p>
      </div>
      <div className="overflow-x-auto rounded-sm border border-gray-200 bg-white shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#101C35] text-xs uppercase text-gray-200">
            <tr>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Type &amp; Trade</th>
              <th className="px-4 py-3">Document</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {vendors.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-xs text-gray-500">
                  No vendor registrations submitted yet.
                </td>
              </tr>
            ) : (
              vendors.map((v) => (
                <tr key={v._id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#101C35]">{v.companyName}</p>
                    <p className="text-xs text-gray-600">{v.contactPerson} • {v.phone}</p>
                    <p className="text-xs text-gray-500">{v.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="inline-block rounded-sm bg-[#F4F6F8] px-2 py-0.5 font-bold text-[#101C35] mb-1">
                      {v.vendorType}
                    </span>
                    <p>{v.businessCategory}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {v.documentUrl ? (
                      <a
                        href={v.documentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[#101C35] hover:text-[#E0A31C]"
                      >
                        View File <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span className="text-gray-400">None</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={v.status}
                      onChange={async (e) => {
                        await adminApi.updateVendor(v._id, { status: e.target.value });
                        await load();
                      }}
                      className="rounded-sm border border-gray-300 px-2 py-1 text-xs font-semibold"
                    >
                      <option>Pending</option>
                      <option>Approved</option>
                      <option>Rejected</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
