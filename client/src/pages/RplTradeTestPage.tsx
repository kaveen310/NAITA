import React from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Download, FileCheck, Layers } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { useLanguage } from '../i18n/LanguageContext';

export const RplTradeTestPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <Layout breadcrumbs={[{ label: t('nav.training'), to: '/training' }, { label: t('nav.rpl') }]}>
      <SeoHead
        title="NVQ-RPL & National Trade Tests — NAITA Sri Lanka"
        description="Obtain your National Vocational Qualification (NVQ) certificate through Recognition of Prior Learning (RPL) or National Trade Tests conducted by NAITA."
        canonicalPath="/rpl"
      />

      <section className="bg-naita-maroon text-white py-14">
        <div className="max-w-7xl mx-auto px-4">
          <span className="inline-block px-3 py-1 rounded bg-naita-gold text-naita-ink text-xs font-bold mb-3">
            EXPERIENCED WORKFORCE CERTIFICATION
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-3">
            Recognition of Prior Learning (NVQ-RPL) & National Trade Tests
          </h1>
          <p className="text-base text-white/90 max-w-3xl">
            Convert informal workplace experience, self-taught craft mastery, and years of industrial practice into an official National Vocational Qualification (NVQ) or National Trade Certificate.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
        {/* NVQ Framework Diagram */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center bg-white border border-naita-border rounded-2xl p-6 sm:p-8">
          <div>
            <h2 className="text-2xl font-bold text-naita-ink mb-3 flex items-center gap-2">
              <Layers className="w-6 h-6 text-naita-maroon" />
              <span>The Sri Lanka NVQ Framework</span>
            </h2>
            <p className="text-sm text-naita-muted leading-relaxed mb-4">
              The National Vocational Qualification (NVQ) framework enables workers to earn formal certification either through institutional/apprenticeship courses or through Recognition of Prior Learning (RPL) by demonstrating skills acquired in the workplace.
            </p>
            <p className="text-sm text-naita-muted leading-relaxed mb-5">
              NAITA is legally mandated under the Tertiary and Vocational Education Act No. 20 of 1990 to conduct National Trade Tests and issue nationally and internationally recognized skill certifications.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="https://naita.gov.lk/media/downloads/NVQ-RPL_APPLICATION_NEW_2026.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-naita-maroon text-white text-xs font-bold hover:bg-naita-maroon-dark transition"
              >
                <Download className="w-4 h-4 text-naita-gold" />
                <span>Download 2026 NVQ-RPL Application (PDF)</span>
              </a>
              <a
                href="https://naita.gov.lk/media/downloads/Application__Dataform_New_2025_Edited.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-naita-border text-naita-ink text-xs font-bold hover:border-naita-maroon transition"
              >
                <Download className="w-4 h-4 text-naita-maroon" />
                <span>National Trade Test Application (PDF)</span>
              </a>
            </div>
          </div>
          <div className="bg-naita-surface p-4 rounded-xl border border-naita-border">
            <img
              src="/naita-assets/images/framework.jpeg"
              alt="Official Sri Lanka NVQ Qualification Framework Diagram"
              className="w-full h-auto rounded-lg"
            />
          </div>
        </section>

        {/* Benefits Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="institutional-card p-6">
            <h3 className="text-lg font-bold text-naita-maroon mb-4 flex items-center gap-2">
              <Award className="w-5 h-5" /> Benefits for Certificate Holders
            </h3>
            <ul className="space-y-2.5 text-sm text-naita-muted">
              {[
                'Formal certification of practical skills without repeating classroom courses.',
                'Recognized nationally by TVEC and respected by international employers.',
                'Unlocks pathways for higher diplomas, NVQ Level 5/6, and UNIVOTEC degrees.',
                'Improves eligibility for skilled employment locally and abroad.',
                'Supports career advancement, promotion, and self-employment credibility.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="institutional-card p-6">
            <h3 className="text-lg font-bold text-naita-maroon mb-4 flex items-center gap-2">
              <FileCheck className="w-5 h-5" /> Benefits for Employers & Industries
            </h3>
            <ul className="space-y-2.5 text-sm text-naita-muted">
              {[
                'Objective verification of employee technical competence against national standards.',
                'Structured benchmark for recruitment, grading, and workforce promotion.',
                'Assurance of workplace quality, productivity, and safety compliance.',
                'Allows enterprises to upskill and certify existing non-certified technicians.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How to Apply */}
        <section className="bg-white border border-naita-border rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-xl font-bold text-naita-ink mb-2">Ready for NVQ-RPL Assessment or Trade Testing?</h2>
            <p className="text-sm text-naita-muted max-w-2xl">
              Submit your completed RPL application form along with workplace experience letters and NIC copy to your nearest NAITA District Office or contact the Quality & RPL Division (<span className="font-semibold text-naita-ink">adrpl@naita.gov.lk • 071 0757883</span>).
            </p>
          </div>
          <div className="flex gap-3 shrink-0">
            <Link to="/institutions" className="px-4 py-2.5 rounded-lg border border-naita-maroon text-naita-maroon text-sm font-bold hover:bg-naita-maroon-tint transition">
              Find District Office
            </Link>
            <Link to="/contact" className="px-4 py-2.5 rounded-lg bg-naita-maroon text-white text-sm font-bold hover:bg-naita-maroon-dark transition">
              Contact RPL Desk
            </Link>
          </div>
        </section>
      </div>
    </Layout>
  );
};
