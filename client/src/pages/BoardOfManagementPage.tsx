import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, Shield, AlertCircle, Users } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { VerificationBadge, VerifiedBlueTick } from '../components/common/VerificationBadge';
import { api } from '../services/api';
import { GovernanceProfile } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

function getOversightOrder(role: string): number {
  const r = role.toLowerCase();
  if (r.includes('president')) return 1;
  if (r.includes('deputy')) return 3;
  if (r.includes('minister')) return 2;
  return 4;
}

function getBoardOrder(role: string): number {
  const r = role.toLowerCase();
  if (r.includes('vice chairman')) return 2;
  if (r.includes('chairman')) return 1;
  return 3;
}

export const BoardOfManagementPage: React.FC = () => {
  const { t } = useLanguage();
  const [profiles, setProfiles] = useState<GovernanceProfile[]>([]);

  useEffect(() => {
    api.getGovernance().then((d) => setProfiles(d.profiles)).catch(console.error);
  }, []);

  // Strictly ordered: 1. President -> 2. Hon. Minister -> 3. Hon. Deputy Minister
  const oversight = profiles
    .filter((p) => p.group_type === 'oversight')
    .sort((a, b) => getOversightOrder(a.role_title) - getOversightOrder(b.role_title));

  // Strictly ordered: 1. Chairman -> 2. Vice Chairman -> 3. Members of the Board of Management
  const boardAll = profiles
    .filter((p) => p.group_type === 'board')
    .sort((a, b) => getBoardOrder(a.role_title) - getBoardOrder(b.role_title));

  const leadershipBoard = boardAll.filter((p) =>
    p.role_title.toLowerCase().includes('chairman')
  );
  const additionalBoardMembers = boardAll.filter(
    (p) => !p.role_title.toLowerCase().includes('chairman')
  );

  const renderCard = (m: GovernanceProfile, highlight = false) => {
    const isChairman =
      m.role_title.toLowerCase().includes('chairman') &&
      !m.role_title.toLowerCase().includes('vice');
    const displayRole = isChairman
      ? 'Chairman & Chief Executive Officer (CEO) of NAITA'
      : m.role_title;

    return (
      <div
        key={m.id}
        className={`institutional-card p-6 flex flex-col sm:flex-row gap-5 items-start ${
          highlight ? 'border-t-4 border-t-naita-maroon' : ''
        }`}
      >
        <img
          src={m.profile_pic_url || '/naita-assets/images/default-avatar.jpg'}
          alt={m.name}
          className="w-24 h-24 rounded-2xl object-cover border-2 border-naita-gold/60 shrink-0 bg-stone-100 shadow-sm"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = '/naita-assets/images/default-avatar.jpg';
          }}
        />
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-xs font-extrabold uppercase tracking-wider text-naita-maroon">
              {displayRole}
            </span>
            {m.verification_status !== 'verified' && (
              <VerificationBadge
                status={m.verification_status}
                label="Bio / Term Pending Confirmation"
              />
            )}
          </div>
          <h3 className="text-lg font-extrabold text-naita-ink flex items-center gap-1.5">
            <span>{m.name}</span>
            {m.verification_status === 'verified' && <VerifiedBlueTick />}
          </h3>
          <p className="text-xs text-naita-muted mt-1">{m.department}</p>
          {m.appointment_info && <p className="text-xs text-naita-ink mt-2">{m.appointment_info}</p>}
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-naita-muted">
            {m.phone1 && (
              <a href={`tel:${m.phone1}`} className="inline-flex items-center gap-1 hover:text-naita-maroon">
                <Phone className="w-3.5 h-3.5 text-naita-maroon" />
                <span>{m.phone1}</span>
              </a>
            )}
            {m.email && (
              <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1 hover:text-naita-maroon">
                <Mail className="w-3.5 h-3.5 text-naita-maroon" />
                <span>{m.email}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <Layout breadcrumbs={[{ label: t('nav.about'), to: '/about' }, { label: t('nav.board') }]}>
      <SeoHead
        title="National Oversight & Board of Management — NAITA Governance"
        description="National & Ministerial Oversight (President, Hon. Minister, Hon. Deputy Minister) and Board of Management (Chairman, Vice Chairman, Board Members) of NAITA Sri Lanka."
        canonicalPath="/board-of-management"
      />

      <section className="bg-gradient-to-r from-naita-maroon via-naita-maroon-dark to-[#00558B] text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-naita-gold mb-2">
            <Shield className="w-4 h-4" /> Statutory Governance
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-3">{t('board.title')}</h1>
          <p className="text-sm sm:text-base text-white/90 max-w-3xl">{t('board.subtitle')}</p>
          <div className="mt-4">
            <Link to="/management" className="text-xs font-bold text-naita-gold hover:underline">
              View Executive Director Board & Senior Management Directory →
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
        {/* 1. National & Ministerial Oversight FIRST: President -> Hon. Minister -> Hon. Deputy Minister */}
        <section className="animate-fade-up">
          <div className="mb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-naita-maroon">
              Constitutional & Ministerial Leadership
            </span>
            <h2 className="text-2xl font-extrabold text-naita-ink mt-0.5">
              {t('board.oversightHeading')}
            </h2>
            <p className="text-sm text-naita-muted mt-1">
              Presented in official protocol order: H.E. the President, Hon. Minister, and Hon. Deputy Minister.
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {oversight.map((m) => renderCard(m, true))}
          </div>
        </section>

        {/* 2. Board of Management: Chairman -> Vice Chairman -> Members of the Board of Management */}
        <section className="animate-fade-up space-y-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-naita-maroon">
              Governing Body (TVEC Act No. 20 of 1990)
            </span>
            <h2 className="text-2xl font-extrabold text-naita-ink mt-0.5">
              {t('board.membersHeading')}
            </h2>
            <p className="text-sm text-naita-muted mt-1">
              Chairman, Vice Chairman, and Members of the Board of Management.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {leadershipBoard.map((m) => renderCard(m, true))}
          </div>

          {/* Dedicated Section: Members of the Board of Management after Chairman & Vice Chairman */}
          <div className="bg-white border border-naita-border rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-naita-border">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-naita-maroon-tint text-naita-maroon flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-naita-ink">
                    {t('board.boardMembersSubheading')}
                  </h3>
                  <p className="text-xs text-naita-muted">
                    Statutory representatives appointed under the NAITA Act (Treasury, Industry, Labour & TVEC Sectors)
                  </p>
                </div>
              </div>
              {additionalBoardMembers.length > 0 ? (
                additionalBoardMembers.every((m) => m.verification_status === 'verified') && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700">
                    <VerifiedBlueTick /> Verified Board Members
                  </span>
                )
              ) : (
                <VerificationBadge status="pending_verification" label="Roster Awaiting Official Publication" />
              )}
            </div>

            {additionalBoardMembers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {additionalBoardMembers.map((m) => renderCard(m))}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-950">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <p>
                    <strong>Official Verification Notice:</strong> Beyond the Chairman and Vice Chairman, individual appointed external Board of Management member names, appointment dates, and biographies were not published on the source NAITA API (`board-members`). In keeping with strict institutional accuracy, non-verified names are not fabricated and can be published immediately by NAITA administrators via the CMS.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  {[
                    'Ministry / Vocational Education Representative',
                    'General Treasury / Ministry of Finance Representative',
                    'Ministry of Labour Representative',
                    'Employers & Industrial Sector Representative',
                    'Tertiary & Vocational Education Commission (TVEC) Liaison',
                    'Statutory Board Member Slot (Manageable via Admin CMS)',
                  ].map((slot) => (
                    <div
                      key={slot}
                      className="p-4 rounded-xl border border-dashed border-naita-border bg-naita-surface flex flex-col justify-between"
                    >
                      <span className="text-[11px] font-bold text-naita-maroon uppercase">
                        Board Member Position
                      </span>
                      <p className="font-bold text-naita-ink mt-1">{slot}</p>
                      <span className="text-[11px] text-amber-800 mt-2">
                        Name & term pending official confirmation
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </Layout>
  );
};
