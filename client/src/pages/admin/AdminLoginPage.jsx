import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, AlertCircle, ArrowLeft } from 'lucide-react';
import { adminApi, setAdminToken } from '../../services/api';
import PageMeta from '../../components/PageMeta';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState(import.meta.env.DEV ? 'admin@apexbuild.example.com' : '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.login({ email, password });
      setAdminToken(res.token);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101C35] flex flex-col justify-center py-12 px-4">
      <PageMeta title="Admin Login" description="Secure CMS authentication for ApexBuild Infrastructure." />

      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F5B82E] hover:underline mb-6"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Website
        </Link>

        <div className="rounded-sm bg-white p-8 shadow-2xl border-t-4 border-[#F5B82E]">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-sm bg-[#101C35] text-[#F5B82E]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-heading text-xl font-bold text-[#101C35]">Admin CMS Portal</h1>
              <p className="text-xs text-gray-500">Sign in to manage projects, leads, and site content</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-sm border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#101C35] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="input-field"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
              {loading ? 'Signing In...' : 'Sign In to Dashboard'}
            </button>
          </form>

          {import.meta.env.DEV && (
            <div className="mt-6 rounded-sm bg-[#F4F6F8] p-3.5 text-[11px] text-gray-600 border border-gray-200">
              <p className="font-bold text-[#101C35] mb-1">Default Local Seed Credentials:</p>
              <p>Email: <code>admin@apexbuild.example.com</code></p>
              <p>Password: <code>Admin@12345</code></p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
