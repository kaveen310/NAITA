import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, AlertTriangle } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { OrgChart } from '../components/common/OrgChart';
import { VerificationBadge, VerifiedBlueTick } from '../components/common/VerificationBadge';
import { api } from '../services/api';
import { Department, GovernanceProfile } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

export const ManagementPage: React.FC = () => {
  const { t } = useLanguage();
  const [profiles, setProfiles] = useState<GovernanceProfile[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  useEffect(() => {
    api
      .getGovernance()
      .then((d) => {
        setProfiles(d.profiles);
        setDepartments(d.departments);
      })
      .catch(console.error);
  }, []);

  const executive = profiles.filter((p) => p.group_type === 'executive');
  const directors = profiles.filter((p) => p.group_type === 'director');
  const assistantDirectors = profiles.filter((p) => p.group_type === 'assistant_director');
  const officers = profiles.filter((p) => p.group_type === 'officer');

  const ProfileCard: React.FC<{ m: GovernanceProfile }> = ({ m }) => {
    const isVacant = Boolean(m.is_vacant);
    return (
      <div
        className={`institutional-card p-5 flex gap-4 items-start ${
          isVacant ? 'border-amber-300 bg-amber-50/40' : ''
        }`}
      >
        <img
          src={m.profile_pic_url || '/naita-assets/images/default-avatar.jpg'}
          alt={m.name}
          className="w-16 h-16 rounded-xl object-cover border border-naita-border shrink-0 bg-stone-100"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = '/naita-assets/images/default-avatar.jpg';
          }}
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-naita-maroon">
              {m.role_title}
            </span>
            {isVacant && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-200 text-amber-950 text-[10px] font-bold">
                <AlertTriangle className="w-3 h-3" /> VACANT
              </span>
            )}
            {m.verification_status !== 'verified' && (
              <VerificationBadge
                status={m.verification_status}
                label="Bio / Term Pending Confirmation"
              />
            )}
          </div>
          <h3 className="text-base font-bold text-naita-ink flex items-center gap-1.5">
            <span className="truncate">{m.name}</span>
            {m.verification_status === 'verified' && <VerifiedBlueTick />}
          </h3>
          <p className="text-xs text-naita-muted mt-0.5">{m.department}</p>
          <div className="mt-2.5 space-y-1 text-xs text-naita-muted">
            {m.email && (
              <p className="flex items-center gap-1.5 truncate">
                <Mail className="w-3.5 h-3.5 text-naita-maroon shrink-0" />
                <a href={`mailto:${m.email}`} className="hover:underline truncate">
                  {m.email}
                </a>
              </p>
            )}
            {m.phone1 && (
              <p className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-naita-maroon shrink-0" />
                <span>{m.phone1}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <Layout breadcrumbs={[{ label: t('nav.about'), to: '/about' }, { label: t('nav.management') }]}>
      <SeoHead
        title="Director Board & Senior Management — NAITA"
        description="Executive management structure, Director General, Directors, Assistant Directors, and interactive organizational chart of NAITA Sri Lanka."
        canonicalPath="/management"
      />

      <section className="bg-gradient-to-r from-naita-maroon via-naita-maroon-dark to-[#00558B] text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-3">{t('mgmt.title')}</h1>
          <p className="text-sm sm:text-base text-white/90 max-w-3xl">{t('mgmt.subtitle')}</p>
          <div className="mt-4">
            <Link to="/board-of-management" className="text-xs font-bold text-naita-gold hover:underline">
              ← View National Oversight & Board of Management
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-12 space-y-14">
        {/* Visually Separate Organizational Hierarchy Chart */}
        <OrgChart departments={departments} profiles={profiles} />

        {/* Director General */}
        <section>
          <h2 className="text-xl font-bold text-naita-ink mb-4">Director General</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {executive.map((m) => (
              <ProfileCard key={m.id} m={m} />
            ))}
          </div>
        </section>

        {/* Directors */}
        <section>
          <h2 className="text-xl font-bold text-naita-ink mb-2">Directors</h2>
          <p className="text-sm text-naita-muted mb-4">
            Functional division heads at NAITA Head Office. Unfilled positions are transparently marked as vacant.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {directors.map((m) => (
              <ProfileCard key={m.id} m={m} />
            ))}
          </div>
        </section>

        {/* Assistant Directors */}
        <section>
          <h2 className="text-xl font-bold text-naita-ink mb-4">Assistant Directors</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {assistantDirectors.map((m) => (
              <ProfileCard key={m.id} m={m} />
            ))}
          </div>
        </section>

        {/* Administrative & HR Officers */}
        <section>
          <h2 className="text-xl font-bold text-naita-ink mb-4">Administrative & Specialized Officers</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {officers.map((m) => (
              <ProfileCard key={m.id} m={m} />
            ))}
          </div>
        </section>
      </div>
    </Layout>
  );
};
