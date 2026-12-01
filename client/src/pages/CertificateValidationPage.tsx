import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, AlertCircle, ExternalLink } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { useLanguage } from '../i18n/LanguageContext';

export const CertificateValidationPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <Layout breadcrumbs={[{ label: t('nav.training'), to: '/training' }, { label: t('nav.certValidation') }]}>
      <SeoHead
        title="Certificate Validation — NAITA Sri Lanka"
        description="Verify NAITA Craft Level, Apprenticeship, and NVQ certificates through official registry channels."
        canonicalPath="/certificate-validation"
      />

      <section className="bg-naita-maroon text-white py-12">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-3xl font-extrabold mb-2">Certificate Validation & Verification</h1>
          <p className="text-sm text-white/90">
            Official verification guidance for employers, foreign missions, and graduates holding NAITA Craft or NVQ certificates.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <div className="p-5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-sm text-amber-950">
          <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Official Registry Connection Notice</p>
            <p className="text-xs mt-1 leading-relaxed">
              Direct automated lookup against NAITA’s protected Craft Certificate registry (`craft-certificates/search`) requires authenticated integration with NAITA’s internal certificate database. To prevent unverified verification responses, please use the official verification channels below.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="institutional-card p-6">
            <ShieldCheck className="w-7 h-7 text-naita-maroon mb-3" />
            <h2 className="text-lg font-bold text-naita-ink mb-2">NVQ Certificate Verification (TVEC)</h2>
            <p className="text-sm text-naita-muted mb-4">
              National Vocational Qualification (NVQ) certificates are jointly governed and verifiable via the Tertiary and Vocational Education Commission (TVEC).
            </p>
            <a
              href="https://www.tvec.gov.lk/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-naita-maroon hover:underline"
            >
              <span>Visit Official TVEC Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="institutional-card p-6">
            <ShieldCheck className="w-7 h-7 text-naita-maroon mb-3" />
            <h2 className="text-lg font-bold text-naita-ink mb-2">NAITA Certification Division</h2>
            <p className="text-sm text-naita-muted mb-4">
              For Craft Level certificates, Trade Test records, and employer verification requests, contact the Assistant Director (Certification): <strong>adcert@naita.gov.lk</strong> • <strong>071 0542999</strong>.
            </p>
            <Link to="/contact" className="text-xs font-bold text-naita-maroon hover:underline">
              Submit Verification Request via Contact Desk →
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
};
