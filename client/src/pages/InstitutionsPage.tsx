import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Mail, MapPin, Phone, Search, ExternalLink, AlertCircle, UserCheck } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { SriLankaMap } from '../components/common/SriLankaMap';
import { VerificationBadge } from '../components/common/VerificationBadge';
import { api } from '../services/api';
import { TrainingInstitution } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

export const InstitutionsPage: React.FC = () => {
  const { t } = useLanguage();
  const [institutions, setInstitutions] = useState<TrainingInstitution[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [selectedDistrict, setSelectedDistrict] = useState('All');
  const [selectedType, setSelectedType] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api
      .getInstitutions()
      .then((res) => {
        setInstitutions(res.results);
        setDistricts(res.districts);
      })
      .catch(console.error);
  }, []);

  const filtered = institutions.filter((ins) => {
    const matchDist =
      selectedDistrict === 'All' || ins.district.toLowerCase() === selectedDistrict.toLowerCase();
    const matchType =
      selectedType === 'all' || ins.institution_type.toLowerCase().includes(selectedType);
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      ins.name.toLowerCase().includes(q) ||
      ins.district.toLowerCase().includes(q) ||
      ins.address.toLowerCase().includes(q);
    return matchDist && matchType && matchSearch;
  });

  const isMannarSelected = selectedDistrict.toLowerCase() === 'mannar';

  return (
    <Layout breadcrumbs={[{ label: t('nav.institutions') }]}>
      <SeoHead
        title="Training Institutions & District Offices — NAITA Sri Lanka"
        description="Locate NAITA Head Office, National Training Institutes (AETI, IETI, IET, INHT), and island-wide District Offices on our interactive Sri Lanka map."
        canonicalPath="/institutions"
      />

      <section className="bg-gradient-to-r from-naita-maroon via-naita-maroon-dark to-[#00558B] text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-2">{t('inst.title')}</h1>
          <p className="text-sm sm:text-base text-white/90 max-w-3xl">{t('inst.subtitle')}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Interactive Map Column */}
        <div className="lg:sticky lg:top-24 space-y-4">
          <SriLankaMap
            institutions={institutions}
            selectedDistrict={selectedDistrict}
            onSelectDistrict={setSelectedDistrict}
          />
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p>
              <strong>Mannar District Notice:</strong> Mannar is included in NAITA’s national district list, while its local office contact entry is currently pending official verification. Applicants in Mannar may contact NAITA Head Office (<span className="font-semibold">011 288 8782</span>) or neighboring Vavuniya District Office.
            </p>
          </div>
        </div>

        {/* Directory Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Filters */}
          <div className="bg-white border border-naita-border rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-naita-muted absolute left-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search institute or city..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-naita-border rounded-lg bg-naita-surface"
              />
            </div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-2 text-xs border border-naita-border rounded-lg bg-naita-surface"
            >
              <option value="all">All Institution Types</option>
              <option value="national">National Institutes (4)</option>
              <option value="district">District Offices (24)</option>
              <option value="head">Head Office</option>
            </select>
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="px-3 py-2 text-xs border border-naita-border rounded-lg bg-naita-surface"
            >
              <option value="All">All 25 Districts</option>
              {districts.map((d) => (
                <option key={d.id} value={d.name}>{d.name}</option>
              ))}
            </select>
          </div>

          {isMannarSelected && filtered.length === 0 && (
            <div className="bg-white border border-amber-300 rounded-xl p-6 text-sm text-naita-ink">
              <h3 className="font-bold text-base mb-1">Mannar District Office — Pending Official Verification</h3>
              <p className="text-naita-muted text-xs leading-relaxed">
                Exact Mannar office address and telephone details are pending confirmation from NAITA Administration. Please contact Head Office at <strong>011 288 8782</strong> or email <strong>info@naita.gov.lk</strong>.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((ins) => (
              <article key={ins.id} className="institutional-card overflow-hidden flex flex-col">
                {ins.image_url && (
                  <div className="h-40 bg-stone-100 overflow-hidden">
                    <img
                      src={ins.image_url}
                      alt={ins.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <span className="px-2 py-0.5 rounded bg-naita-maroon-tint text-naita-maroon text-[11px] font-bold">
                      {ins.institution_type}
                    </span>
                    <span className="text-[11px] font-semibold text-naita-muted">{ins.district} District</span>
                  </div>
                  <h2 className="text-base font-bold text-naita-ink mb-2">
                    <Link to={`/institutions/${ins.id}`} className="hover:text-naita-maroon transition">
                      {ins.name}
                    </Link>
                  </h2>

                  <div className="space-y-1.5 text-xs text-naita-muted mb-4">
                    {ins.address ? (
                      <p className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-naita-maroon shrink-0 mt-0.5" />
                        <span className="whitespace-pre-line line-clamp-3">{ins.address}</span>
                      </p>
                    ) : (
                      <p className="flex items-center gap-2 text-amber-800">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>Street address pending verification</span>
                      </p>
                    )}
                    {ins.phone1 && (
                      <p className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-naita-maroon shrink-0" />
                        <span>{ins.phone1}{ins.phone2 ? ` / ${ins.phone2}` : ''}</span>
                      </p>
                    )}
                    {ins.email && (
                      <p className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-naita-maroon shrink-0" />
                        <a href={`mailto:${ins.email}`} className="hover:underline truncate">{ins.email}</a>
                      </p>
                    )}
                    {ins.head_name && (
                      <p className="flex items-center gap-2">
                        <UserCheck className="w-3.5 h-3.5 text-naita-maroon shrink-0" />
                        <span>
                          {ins.head_name === 'Not Appointed' ? (
                            <span className="text-amber-800 font-semibold">Head Officer: Not Appointed</span>
                          ) : (
                            ins.head_name
                          )}
                        </span>
                      </p>
                    )}
                  </div>

                  <div className="mt-auto pt-3 border-t border-naita-border flex items-center justify-between gap-2">
                    <Link
                      to={`/institutions/${ins.id}`}
                      className="text-xs font-bold text-naita-maroon hover:underline inline-flex items-center gap-1"
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>View Centre Profile</span>
                    </Link>
                    {ins.google_map_link && (
                      <a
                        href={ins.google_map_link.includes('/embed') ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ins.name + ' Sri Lanka')}` : ins.google_map_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-naita-muted hover:text-naita-ink inline-flex items-center gap-1"
                      >
                        <span>Map</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};
