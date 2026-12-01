import React from 'react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
}

export const LegalPage: React.FC<LegalPageProps> = ({ mode }) => {
  const isPrivacy = mode === 'privacy';

  return (
    <Layout breadcrumbs={[{ label: isPrivacy ? 'Privacy Policy' : 'Terms of Use' }]}>
      <SeoHead
        title={isPrivacy ? 'Privacy Policy — NAITA Sri Lanka' : 'Terms of Use — NAITA Sri Lanka'}
        canonicalPath={isPrivacy ? '/privacy-policy' : '/terms-of-use'}
      />

      <section className="bg-naita-maroon text-white py-12">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-3xl font-extrabold">
            {isPrivacy ? 'Privacy Policy & Data Protection' : 'Terms of Use'}
          </h1>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="bg-white border border-naita-border rounded-2xl p-6 sm:p-8 space-y-5 text-sm text-naita-muted leading-relaxed">
          {isPrivacy ? (
            <>
              <p>
                The National Apprentice and Industrial Training Authority (NAITA) is committed to protecting personal information submitted through this official digital platform in accordance with applicable Sri Lankan data protection standards, including the Personal Data Protection Act No. 9 of 2022.
              </p>
              <h2 className="text-base font-bold text-naita-ink">1. Data Minimization & Purpose</h2>
              <p>
                Personal details (name, date of birth, contact information, educational qualifications, and optional supporting documents) are collected solely to evaluate eligibility for NAITA training programmes, process apprenticeship placements, and enable applicants to track review status.
              </p>
              <h2 className="text-base font-bold text-naita-ink">2. Security & Restricted Access</h2>
              <p>
                Applicant records and uploaded documents are stored in protected server storage and never exposed publicly. Access is strictly restricted to authorized NAITA Admissions Officers and Administrators under role-based access control and audit logging.
              </p>
              <h2 className="text-base font-bold text-naita-ink">3. Data Retention & Contact</h2>
              <p>
                To request correction or inquiry regarding your personal application records, contact the NAITA Information Officer at <strong>info@naita.gov.lk</strong> or <strong>011 288 8782</strong>.
              </p>
            </>
          ) : (
            <>
              <p>
                This platform is the official digital portal of the National Apprentice and Industrial Training Authority (NAITA), Sri Lanka.
              </p>
              <h2 className="text-base font-bold text-naita-ink">1. Institutional Information Accuracy</h2>
              <p>
                Course fees, intakes, and regional office details marked as pending verification are subject to official confirmation by NAITA Head Office or the respective National Institute / District Office.
              </p>
              <h2 className="text-base font-bold text-naita-ink">2. No Unauthorized Online Payments</h2>
              <p>
                NAITA does not collect tuition or registration payments through third-party links on this website unless explicitly integrated with an officially authorized government payment gateway.
              </p>
              <h2 className="text-base font-bold text-naita-ink">3. Intellectual Property</h2>
              <p>
                The official NAITA emblem, wordmark, and government publications remain the property of the National Apprentice and Industrial Training Authority of Sri Lanka.
              </p>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
};
