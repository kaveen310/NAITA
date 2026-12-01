import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Building2, CheckCircle2, Globe2, Handshake, Lightbulb, Send, ExternalLink } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { api } from '../services/api';
import { CareerOpportunity, IndustryPartner } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

export const CareersPage: React.FC = () => {
  const { t } = useLanguage();
  const [opportunities, setOpportunities] = useState<CareerOpportunity[]>([]);
  const [partners, setPartners] = useState<IndustryPartner[]>([]);

  const [orgName, setOrgName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [sector, setSector] = useState('Automobile & Light Engineering');
  const [collabType, setCollabType] = useState('Enterprise-Based Apprenticeship Placement (OJT)');
  const [message, setMessage] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getCareers()
      .then((res) => {
        setOpportunities(res.opportunities);
        setPartners(res.partners);
      })
      .catch(console.error);
  }, []);

  const handlePartnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.submitPartnerInquiry({
        organizationName: orgName,
        contactPerson,
        email,
        phone,
        industrySector: sector,
        collaborationType: collabType,
        message,
      });
      setSubmittedRef(res.referenceId);
      setOrgName('');
      setContactPerson('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err: any) {
      setError(err.message || 'Unable to submit request.');
    }
  };

  return (
    <Layout breadcrumbs={[{ label: t('nav.careers') }]}>
      <SeoHead
        title="Career Guidance, Verified Vacancies & Industry Partnerships — NAITA"
        description="Explore vocational career pathways, verified NAITA job opportunities, self-employment guidance, and employer apprenticeship partnerships."
        canonicalPath="/careers"
      />

      <section className="bg-gradient-to-r from-naita-maroon via-naita-maroon-dark to-[#00558B] text-white py-14">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-3">{t('careers.title')}</h1>
          <p className="text-base text-white/90 max-w-3xl">{t('careers.subtitle')}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-12 space-y-14">
        {/* Career Pathways Overview */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="institutional-card p-6">
            <Briefcase className="w-7 h-7 text-naita-maroon mb-3" />
            <h2 className="text-lg font-bold text-naita-ink mb-2">Local Employment Sectors</h2>
            <p className="text-sm text-naita-muted leading-relaxed">
              NVQ Level 3 & 4 graduates enter Sri Lanka’s automotive service centres, construction engineering firms, power & solar installers, hospitality resorts, ICT departments, and healthcare institutions.
            </p>
          </div>
          <div className="institutional-card p-6">
            <Globe2 className="w-7 h-7 text-naita-maroon mb-3" />
            <h2 className="text-lg font-bold text-naita-ink mb-2">International Labour Market Readiness</h2>
            <p className="text-sm text-naita-muted leading-relaxed">
              TVEC-accredited NVQ certificates provide verifiable occupational standards recognized by overseas employers. Note: NAITA provides training & certification, not guaranteed foreign recruitment.
            </p>
          </div>
          <div className="institutional-card p-6">
            <Lightbulb className="w-7 h-7 text-naita-maroon mb-3" />
            <h2 className="text-lg font-bold text-naita-ink mb-2">Self-Employment & Career Counselling</h2>
            <p className="text-sm text-naita-muted leading-relaxed">
              District Career Guidance Officers (<span className="font-semibold">adcg@naita.gov.lk</span>) advise school leavers on trade selection, entrepreneurship, and higher NVQ Level 5/6 diploma pathways at UNIVOTEC.
            </p>
          </div>
        </section>

        {/* Verified Opportunities */}
        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-naita-ink">Verified Vacancies & Recruitment Notices</h2>
            <p className="text-sm text-naita-muted">
              Only verified institutional vacancies and confirmed opportunities are published below.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {opportunities.map((opp) => (
              <div key={opp.id} className="institutional-card p-6 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
                      Verified Opportunity
                    </span>
                    <span className="text-xs text-naita-muted">{opp.source_of_opportunity}</span>
                  </div>
                  <h3 className="text-lg font-bold text-naita-ink mb-1">{opp.job_title}</h3>
                  <p className="text-xs font-semibold text-naita-maroon mb-3">{opp.employer}</p>
                  <div className="space-y-1.5 text-xs text-naita-muted">
                    <p><strong>Industry:</strong> {opp.industry}</p>
                    <p><strong>Required Qualifications:</strong> {opp.required_qualifications}</p>
                    <p><strong>Location:</strong> {opp.location}</p>
                    <p><strong>Deadline:</strong> {opp.deadline}</p>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-naita-border">
                  <Link
                    to={opp.application_link || '/news'}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-naita-maroon hover:underline"
                  >
                    <span>View Official Notice & Application Details</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Institutional Partners & Employer Collaboration Form */}
        <section id="partners" className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start pt-4">
          <div className="space-y-5">
            <h2 className="text-2xl font-bold text-naita-ink flex items-center gap-2">
              <Handshake className="w-6 h-6 text-naita-maroon" />
              <span>Regulatory & Institutional Partners</span>
            </h2>
            <p className="text-sm text-naita-muted">
              NAITA collaborates with national regulatory ministries, qualification bodies, and private enterprises to deliver Enterprise-Based Apprenticeships.
            </p>
            <div className="space-y-3">
              {partners.map((p) => (
                <a
                  key={p.id}
                  href={p.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="institutional-card p-4 flex items-center gap-4"
                >
                  <img src={p.logo_url} alt={p.name} className="w-14 h-14 object-contain shrink-0" />
                  <div>
                    <h3 className="text-sm font-bold text-naita-ink">{p.name}</h3>
                    <p className="text-xs text-naita-muted">{p.description} • {p.partnership_type}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>

          <form onSubmit={handlePartnerSubmit} className="bg-white border border-naita-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-naita-maroon font-bold text-sm">
              <Building2 className="w-5 h-5" />
              <span>Employer & Industry Collaboration Expression of Interest</span>
            </div>
            <p className="text-xs text-naita-muted">
              Organizations wishing to host NAITA apprentices for On-the-Job Training (OJT) or co-develop situational training standards can register interest below.
            </p>

            {submittedRef && (
              <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Request submitted! Reference ID: <strong>{submittedRef}</strong></span>
              </div>
            )}
            {error && <div className="p-3 rounded-lg bg-red-50 text-xs text-red-900">{error}</div>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Organization / Company Name *</label>
                <input required value={orgName} onChange={(e) => setOrgName(e.target.value)} className="w-full px-3 py-2 text-sm border border-naita-border rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Contact Person *</label>
                <input required value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} className="w-full px-3 py-2 text-sm border border-naita-border rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Official Email *</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 text-sm border border-naita-border rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Phone Number *</label>
                <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 text-sm border border-naita-border rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Industry Sector</label>
                <select value={sector} onChange={(e) => setSector(e.target.value)} className="w-full px-3 py-2 text-sm border border-naita-border rounded-lg bg-white">
                  <option>Automobile & Light Engineering</option>
                  <option>Electrical, Electronics & Solar</option>
                  <option>Construction & Civil Engineering</option>
                  <option>Information & Communication Technology</option>
                  <option>Hotel, Tourism & Cookery</option>
                  <option>Healthcare & Social Work</option>
                  <option>Textile, Garments & Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Collaboration Type</label>
                <select value={collabType} onChange={(e) => setCollabType(e.target.value)} className="w-full px-3 py-2 text-sm border border-naita-border rounded-lg bg-white">
                  <option>Enterprise-Based Apprenticeship Placement (OJT)</option>
                  <option>Situational Apprenticeship Partnership</option>
                  <option>Graduate Recruitment / Job Placement</option>
                  <option>Curriculum / Equipment Sponsorship</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Collaboration Details *</label>
              <textarea required rows={3} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-3 py-2 text-sm border border-naita-border rounded-lg" />
            </div>
            <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-naita-maroon hover:bg-naita-maroon-dark text-white text-sm font-bold transition">
              <Send className="w-4 h-4" />
              <span>Submit Partnership Inquiry</span>
            </button>
          </form>
        </section>
      </div>
    </Layout>
  );
};
