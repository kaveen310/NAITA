import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, ShieldCheck, CheckCircle2, AlertCircle, FileDown } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { api } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';

const STATUS_STEPS = [
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Selected',
  'Approved',
  'Enrolled',
];

export const ApplicationStatusPage: React.FC = () => {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const [refNumber, setRefNumber] = useState(searchParams.get('ref') || '');
  const [verification, setVerification] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<any>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await api.trackApplication(refNumber.trim(), verification.trim());
      setResult(res);
    } catch (err: any) {
      setError(err.message || 'Unable to verify application details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout breadcrumbs={[{ label: t('nav.register'), to: '/register' }, { label: t('nav.trackStatus') }]}>
      <SeoHead
        title="Track Course Application Status — NAITA Sri Lanka"
        description="Verify the live status of your submitted NAITA online course application using your reference number."
        canonicalPath="/application-status"
      />

      <section className="bg-naita-maroon text-white py-12">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-3xl font-extrabold mb-2">Application Status Tracker</h1>
          <p className="text-sm text-white/90">
            Securely check your admission status using your NAITA Application Reference Number and registered email or mobile number.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
        <form onSubmit={handleLookup} className="bg-white border border-naita-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-naita-maroon">
            <ShieldCheck className="w-4 h-4" />
            <span>Protected Applicant Verification</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-naita-ink mb-1">Application Reference Number *</label>
              <input
                type="text"
                required
                value={refNumber}
                onChange={(e) => setRefNumber(e.target.value)}
                placeholder="e.g., NAITA-2026-AB12CD"
                className="w-full px-3.5 py-2.5 text-sm font-mono border border-naita-border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-naita-ink mb-1">Registered Email or Mobile Number *</label>
              <input
                type="text"
                required
                value={verification}
                onChange={(e) => setVerification(e.target.value)}
                placeholder="Email address or 07X XXX XXXX"
                className="w-full px-3.5 py-2.5 text-sm border border-naita-border rounded-lg"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-naita-maroon hover:bg-naita-maroon-dark text-white text-sm font-bold transition"
          >
            <Search className="w-4 h-4" />
            <span>{loading ? 'Verifying...' : 'Check Application Status'}</span>
          </button>
        </form>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="bg-white border border-naita-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-naita-border">
              <div>
                <p className="text-xs font-mono text-naita-muted">{result.referenceNumber}</p>
                <h2 className="text-xl font-bold text-naita-ink">{result.courseTitle}</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {result.pdfDownloadToken && (
                  <a
                    href={api.getApplicationPdfUrl(result.referenceNumber, result.pdfDownloadToken)}
                    download={`NAITA-Application-${result.referenceNumber}.pdf`}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-naita-maroon text-white text-xs font-bold hover:bg-naita-maroon-dark transition"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Download Official PDF Form</span>
                  </a>
                )}
                <span className="px-4 py-1.5 rounded-full text-xs font-bold bg-naita-gold text-naita-ink">
                  Status: {result.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div><span className="text-naita-muted">Applicant:</span> <strong>{result.applicantName}</strong></div>
              <div><span className="text-naita-muted">Centre:</span> <strong>{result.district} — {result.institutionName}</strong></div>
              <div><span className="text-naita-muted">Verified Mobile:</span> <strong>{result.maskedMobile}</strong></div>
              <div><span className="text-naita-muted">Last Updated:</span> <strong>{new Date(result.updatedAt).toLocaleString()}</strong></div>
            </div>

            {result.statusNotes && (
              <div className="p-4 rounded-xl bg-naita-surface border border-naita-border text-sm">
                <p className="font-bold text-naita-ink text-xs uppercase mb-1">Admissions Officer Remarks</p>
                <p className="text-naita-muted">{result.statusNotes}</p>
              </div>
            )}

            <div>
              <p className="text-xs font-bold text-naita-ink mb-3">Application Lifecycle Progress</p>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                {STATUS_STEPS.map((st) => {
                  const active = result.status === st;
                  return (
                    <div
                      key={st}
                      className={`p-2.5 rounded-lg border text-center text-xs font-semibold ${
                        active
                          ? 'bg-naita-maroon text-white border-naita-maroon'
                          : 'bg-naita-surface text-naita-muted border-naita-border'
                      }`}
                    >
                      {active && <CheckCircle2 className="w-3.5 h-3.5 mx-auto mb-1 text-naita-gold" />}
                      {st}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <div className="text-center text-xs text-naita-muted">
          Need to submit a new application?{' '}
          <Link to="/register" className="text-naita-maroon font-semibold hover:underline">
            Start Online Registration →
          </Link>
        </div>
      </div>
    </Layout>
  );
};
