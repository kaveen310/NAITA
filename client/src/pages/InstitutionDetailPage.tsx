import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone, UserCheck, ArrowRight } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { VerificationBadge } from '../components/common/VerificationBadge';
import { api } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';

export const InstitutionDetailPage: React.FC = () => {
  const { id } = useParams();
  const { t } = useLanguage();
  const [inst, setInst] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    api
      .getInstitution(id)
      .then(setInst)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-naita-muted">Loading centre profile...</div>
      </Layout>
    );
  }
  if (!inst) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Institution Not Found</h1>
          <Link to="/institutions" className="px-5 py-2.5 rounded-lg bg-naita-maroon text-white text-sm font-semibold">
            Back to Directory
          </Link>
        </div>
      </Layout>
    );
  }

  const isEmbedMap = inst.google_map_link && inst.google_map_link.includes('google.com/maps/embed');

  return (
    <Layout breadcrumbs={[{ label: t('nav.institutions'), to: '/institutions' }, { label: inst.name }]}>
      <SeoHead
        title={`${inst.name} — NAITA ${inst.district} District`}
        description={`Official profile, address, contact information, and training courses at ${inst.name}, NAITA Sri Lanka.`}
        canonicalPath={`/institutions/${inst.id}`}
      />

      <section className="bg-naita-maroon text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded bg-naita-gold text-naita-ink text-xs font-bold">
              {inst.institution_type}
            </span>
            <span className="text-xs font-semibold text-white/85">{inst.district} District</span>
          </div>
          <h1 className="text-3xl font-extrabold mb-3">{inst.name}</h1>
          <VerificationBadge
            status={inst.verification_status}
            label={inst.verification_status === 'verified' ? 'Verified NAITA Centre' : 'Some Details Pending Confirmation'}
          />
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-6">
          {inst.image_url && (
            <div className="rounded-2xl overflow-hidden border border-naita-border bg-white">
              <img src={inst.image_url} alt={inst.name} className="w-full h-72 object-cover" />
            </div>
          )}

          <div className="bg-white border border-naita-border rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-naita-ink">Location & Contact Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-xl bg-naita-surface border border-naita-border">
                <p className="font-bold text-naita-ink mb-1 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-naita-maroon" /> Address
                </p>
                <p className="text-naita-muted whitespace-pre-line">
                  {inst.address || 'Full street address pending official confirmation.'}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-naita-surface border border-naita-border space-y-2">
                <p className="font-bold text-naita-ink flex items-center gap-2">
                  <Phone className="w-4 h-4 text-naita-maroon" /> Telephone & Email
                </p>
                <p className="text-naita-muted">{inst.phone1 || 'Phone pending confirmation'}{inst.phone2 ? ` / ${inst.phone2}` : ''}</p>
                <p className="text-naita-muted flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-naita-maroon" />
                  <a href={`mailto:${inst.email}`} className="hover:underline">{inst.email}</a>
                </p>
              </div>
              <div className="p-4 rounded-xl bg-naita-surface border border-naita-border">
                <p className="font-bold text-naita-ink mb-1 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-naita-maroon" /> Officer in Charge
                </p>
                <p className="text-naita-muted">
                  {inst.head_name || 'Pending confirmation'} {inst.head_position ? `(${inst.head_position})` : ''}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-naita-surface border border-naita-border">
                <p className="font-bold text-naita-ink mb-1 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-naita-maroon" /> Opening Hours
                </p>
                <p className="text-naita-muted">{inst.opening_hours || 'Weekdays: 8:30 AM - 4:15 PM'}</p>
              </div>
            </div>
          </div>

          {isEmbedMap && (
            <div className="bg-white border border-naita-border rounded-2xl p-6">
              <h2 className="text-xl font-bold text-naita-ink mb-3">Location Map</h2>
              <iframe
                src={inst.google_map_link}
                title={`Map of ${inst.name}`}
                className="w-full h-72 rounded-xl border border-naita-border"
                loading="lazy"
              />
            </div>
          )}
        </div>

        {/* Courses & Apply */}
        <aside className="space-y-4">
          <div className="bg-white border border-naita-border rounded-2xl p-6">
            <h2 className="text-lg font-bold text-naita-ink mb-2">Apply to This Centre</h2>
            <p className="text-xs text-naita-muted mb-4">
              Start an online application pre-selected for {inst.district} District.
            </p>
            <Link
              to={`/register?district=${encodeURIComponent(inst.district)}&institutionId=${inst.id}`}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-naita-maroon hover:bg-naita-maroon-dark text-white text-sm font-bold transition"
            >
              <span>Apply Online Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="bg-white border border-naita-border rounded-2xl p-6">
            <h3 className="text-sm font-bold text-naita-ink mb-3">Available Programmes ({inst.courses?.length || 0})</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {(inst.courses || []).map((c: any) => (
                <Link
                  key={c.id}
                  to={`/courses/${c.id}`}
                  className="block p-3 rounded-lg bg-naita-surface border border-naita-border hover:border-naita-maroon transition"
                >
                  <p className="text-xs font-bold text-naita-ink">{c.title}</p>
                  <p className="text-[11px] text-naita-muted">{c.duration_display}</p>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </Layout>
  );
};
