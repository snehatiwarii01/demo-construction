import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Briefcase,
  MessageSquareQuote,
  Inbox,
  Calculator,
  Users,
  Truck,
  Settings,
  LogOut,
  DatabaseBackup,
  ArrowUpRight,
} from 'lucide-react';
import { adminApi, getAdminToken, setAdminToken } from '../../services/api';
import { useSite } from '../../context/SiteContext';
import PageMeta from '../../components/PageMeta';
import AdminProjectsPanel from './AdminProjectsPanel';
import { AdminServicesPanel, AdminTestimonialsPanel, AdminSettingsPanel } from './AdminCmsPanels';
import {
  AdminInquiriesPanel,
  AdminCalculatorLeadsPanel,
  AdminCareersPanel,
  AdminVendorsPanel,
} from './AdminLeadsPanels';

const TABS = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', Icon: Building2 },
  { id: 'services', label: 'Services', Icon: Briefcase },
  { id: 'testimonials', label: 'Testimonials', Icon: MessageSquareQuote },
  { id: 'inquiries', label: 'Inquiries', Icon: Inbox },
  { id: 'calculator', label: 'Calculator Leads', Icon: Calculator },
  { id: 'careers', label: 'Careers & CVs', Icon: Users },
  { id: 'vendors', label: 'Vendors', Icon: Truck },
  { id: 'settings', label: 'Company & Rates', Icon: Settings },
];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { refreshBootstrap } = useSite();
  const [tab, setTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [adminUser, setAdminUser] = useState(null);
  const [backupMsg, setBackupMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const loadOverview = useCallback(async () => {
    try {
      const [meRes, ovRes] = await Promise.all([adminApi.me(), adminApi.overview()]);
      setAdminUser(meRes.admin);
      setOverview(ovRes);
    } catch {
      setAdminToken('');
      navigate('/admin/login');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (!getAdminToken()) {
      navigate('/admin/login');
      return;
    }
    loadOverview();
  }, [navigate, loadOverview]);

  const handleDataChanged = () => {
    loadOverview();
    refreshBootstrap();
  };

  const handleBackup = async () => {
    setBackupMsg('Creating snapshot...');
    try {
      const res = await adminApi.triggerBackup();
      setBackupMsg(`Snapshot saved: ${res.filename}`);
    } catch (err) {
      setBackupMsg(err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F6F8] flex items-center justify-center text-sm font-semibold text-[#101C35]">
        Verifying Admin Session...
      </div>
    );
  }

  const m = overview?.metrics || {};

  return (
    <div className="min-h-screen bg-[#F4F6F8] flex flex-col lg:flex-row">
      <PageMeta title="Admin CMS Dashboard" description="Manage construction projects, services, inquiries, and leads." />

      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#101C35] text-white shrink-0 flex flex-col">
        <div className="p-5 border-b border-white/10">
          <p className="font-heading text-base font-extrabold text-[#F5B82E]">APEXBUILD CMS</p>
          <p className="text-xs text-gray-300 mt-0.5 truncate">{adminUser?.email}</p>
          <span className="mt-2 inline-block rounded-sm bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-200">
            DB: {overview?.dbMode}
          </span>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-x-auto flex lg:flex-col">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center gap-3 rounded-sm px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap transition ${
                tab === id ? 'bg-[#F5B82E] text-[#101C35]' : 'text-gray-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            to="/"
            className="flex items-center justify-center gap-1.5 rounded-sm border border-white/20 px-3 py-2 text-xs font-semibold text-gray-200 hover:border-[#F5B82E] hover:text-[#F5B82E]"
          >
            View Live Website <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => {
              setAdminToken('');
              navigate('/admin/login');
            }}
            className="flex w-full items-center justify-center gap-1.5 rounded-sm bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-red-600/80"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 p-6 lg:p-10 overflow-y-auto">
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-heading text-2xl font-bold text-[#101C35]">Dashboard Overview</h1>
                <p className="text-xs text-gray-500">Live summary across leads, portfolio projects, careers, and vendors.</p>
              </div>
              <button type="button" onClick={handleBackup} className="btn-navy text-xs py-2.5">
                <DatabaseBackup className="h-4 w-4 text-[#F5B82E]" />
                Run Database Backup Now
              </button>
            </div>

            {backupMsg && (
              <div className="rounded-sm bg-[#FEF7E0] border border-[#F5B82E]/60 px-4 py-2.5 text-xs font-semibold text-[#101C35]">
                {backupMsg}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Total Inquiries & Leads', value: m.totalInquiries ?? 0 },
                { label: 'New Uncontacted Leads', value: m.newLeads ?? 0 },
                { label: 'Portfolio Projects', value: `${m.projectsCount ?? 0} (${m.ongoingProjects ?? 0} Ongoing)` },
                { label: 'Jobs & Vendor Apps', value: (m.applicationsCount ?? 0) + (m.vendorsCount ?? 0) },
              ].map((card) => (
                <div key={card.label} className="rounded-sm border-l-4 border-[#F5B82E] bg-white p-5 shadow-card">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500">{card.label}</p>
                  <p className="mt-2 font-heading text-2xl font-extrabold text-[#101C35]">{card.value}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-sm border border-gray-200 bg-white p-6 shadow-card">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-heading text-base font-bold text-[#101C35]">Recent Contact Inquiries</h2>
                  <button type="button" onClick={() => setTab('inquiries')} className="text-xs font-bold text-[#101C35] hover:underline">
                    View All &rarr;
                  </button>
                </div>
                {(overview?.recentInquiries || []).length === 0 ? (
                  <p className="text-xs text-gray-500">No recent inquiries.</p>
                ) : (
                  <ul className="divide-y divide-gray-100 text-xs">
                    {overview.recentInquiries.map((i) => (
                      <li key={i._id} className="py-2.5 flex justify-between">
                        <span>
                          <strong className="text-[#101C35]">{i.fullName}</strong> — {i.projectType}
                        </span>
                        <span className="font-bold text-[#E0A31C]">{i.status}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-sm border border-gray-200 bg-white p-6 shadow-card">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-heading text-base font-bold text-[#101C35]">Recent Calculator Leads</h2>
                  <button type="button" onClick={() => setTab('calculator')} className="text-xs font-bold text-[#101C35] hover:underline">
                    View All &rarr;
                  </button>
                </div>
                {(overview?.recentCalculatorLeads || []).length === 0 ? (
                  <p className="text-xs text-gray-500">No calculator estimates generated yet.</p>
                ) : (
                  <ul className="divide-y divide-gray-100 text-xs">
                    {overview.recentCalculatorLeads.map((c) => (
                      <li key={c._id} className="py-2.5 flex justify-between">
                        <span>
                          <strong className="text-[#101C35]">{c.fullName}</strong> ({c.quality})
                        </span>
                        <span className="font-bold text-[#101C35]">
                          ₹{Number(c.estimatedCost).toLocaleString('en-IN')}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'projects' && <AdminProjectsPanel onChanged={handleDataChanged} />}
        {tab === 'services' && <AdminServicesPanel onChanged={handleDataChanged} />}
        {tab === 'testimonials' && <AdminTestimonialsPanel onChanged={handleDataChanged} />}
        {tab === 'inquiries' && <AdminInquiriesPanel onChanged={handleDataChanged} />}
        {tab === 'calculator' && <AdminCalculatorLeadsPanel onChanged={handleDataChanged} />}
        {tab === 'careers' && <AdminCareersPanel />}
        {tab === 'vendors' && <AdminVendorsPanel />}
        {tab === 'settings' && <AdminSettingsPanel onChanged={handleDataChanged} />}
      </main>
    </div>
  );
}
