import React from 'react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { useLanguage } from '../i18n/LanguageContext';

export const RtiPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <Layout breadcrumbs={[{ label: t('nav.about'), to: '/about' }, { label: t('nav.rti') }]}>
      <SeoHead
        title="Right to Information (RTI) — NAITA Sri Lanka"
        description="Official Right to Information (RTI) officers, contact channels, and public access procedures for NAITA Sri Lanka."
        canonicalPath="/rti"
      />

      <section className="bg-naita-maroon text-white py-12">
        <div className="max-w-5xl mx-auto px-4">
          <h1 className="text-3xl font-extrabold mb-2">Right to Information (RTI)</h1>
          <p className="text-sm text-white/90">
            In accordance with the Right to Information Act No. 12 of 2016 of Sri Lanka.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-10 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="institutional-card p-6">
            <h2 className="text-lg font-bold text-naita-maroon mb-3">Nominating Officer (NAITA)</h2>
            <p className="text-sm"><strong>Name:</strong> Mr. H.A. Saththar (Chairman)</p>
            <p className="text-sm mt-1"><strong>Contact Number:</strong> 011 286 6901</p>
            <p className="text-sm mt-1">
              <strong>Email:</strong>{' '}
              <a href="mailto:chairman@naita.gov.lk" className="text-naita-maroon hover:underline">
                chairman@naita.gov.lk
              </a>
            </p>
          </div>

          <div className="institutional-card p-6">
            <h2 className="text-lg font-bold text-naita-maroon mb-3">Information Officer (NAITA)</h2>
            <p className="text-sm"><strong>Name:</strong> Mr. C.P. Subasinghe (Director — Quality)</p>
            <p className="text-sm mt-1">
              <strong>Address:</strong> No. 971, Sri Jayewardenepura Mawatha, Welikada, Rajagiriya, Sri Lanka.
            </p>
            <p className="text-sm mt-1"><strong>Contact Number:</strong> 011 286 8216 / 071 455 3737</p>
            <p className="text-sm mt-1">
              <strong>Email:</strong>{' '}
              <a href="mailto:dirquality@naita.gov.lk" className="text-naita-maroon hover:underline">
                dirquality@naita.gov.lk
              </a>
            </p>
          </div>
        </div>

        <div className="institutional-card p-6">
          <h2 className="text-lg font-bold text-naita-ink mb-2">Right to Information Commission</h2>
          <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 p-3 rounded-lg mb-3">
            Verification Note: The published Commission roster on the legacy portal dates from 2021 (`Justice Upali Abeyratne (Rtd.) — Chairman`; Director General `Mr. D.C. Dissanayake`, `011 2691007`, `dg@rtic.gov.lk`; `011 2691625`, `ao@rtic.gov.lk`). Please consult <a href="https://www.rtic.gov.lk" target="_blank" rel="noopener noreferrer" className="underline">rtic.gov.lk</a> for the latest national commissioners.
          </p>
        </div>
      </div>
    </Layout>
  );
};
