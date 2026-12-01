import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, AlertCircle, Eye, EyeOff, UserCheck } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { api, setAuthToken } from '../services/api';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.login(identifier.trim(), password);
      setAuthToken(res.token);
      navigate('/admin');
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout breadcrumbs={[{ label: 'Staff & Administrator Login' }]}>
      <SeoHead title="Staff Portal Login — NAITA CMS" canonicalPath="/admin/login" />
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white/95 backdrop-blur-md border border-naita-border rounded-2xl p-8 shadow-xl relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-naita-maroon via-naita-gold to-naita-maroon" />
          <div className="text-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-naita-maroon to-naita-maroon-dark text-white flex items-center justify-center mx-auto mb-3 shadow-md">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-extrabold text-naita-ink">NAITA Staff &amp; Admin Portal</h1>
            <p className="text-xs text-naita-muted mt-1">
              Sign in with your Staff Username or Official NAITA Email. All actions are recorded in the institutional audit trail.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="staff-identifier" className="block text-xs font-bold text-naita-ink mb-1">
                Username or Official Email
              </label>
              <div className="relative">
                <UserCheck className="w-4 h-4 text-naita-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="staff-identifier"
                  type="text"
                  required
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="naita or name@naita.gov.lk"
                  className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-naita-border rounded-lg focus:outline-none focus:ring-2 focus:ring-naita-maroon/30 focus:border-naita-maroon transition"
                />
              </div>
            </div>
            <div>
              <label htmlFor="staff-password" className="block text-xs font-bold text-naita-ink mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  id="staff-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-naita-border rounded-lg focus:outline-none focus:ring-2 focus:ring-naita-maroon/30 focus:border-naita-maroon transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-naita-muted hover:text-naita-ink"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-naita-maroon hover:bg-naita-maroon-dark text-white text-sm font-bold shadow-sm hover:shadow transition cursor-pointer"
            >
              {loading ? 'Signing In...' : 'Sign In to Staff Portal'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-naita-border text-[11px] text-naita-muted flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-naita-maroon shrink-0 mt-0.5" />
            <span>
              Protected by Role-Based Access Control (8 institutional roles) and server-side JWT / Firebase Auth verification.
            </span>
          </div>
        </div>
      </div>
    </Layout>
  );
};
