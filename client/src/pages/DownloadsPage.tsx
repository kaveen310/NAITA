import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, FileText, Search } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { api } from '../services/api';
import { DownloadItem } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

const CATEGORIES = [
  'All',
  'Annual Reports',
  'Application Forms',
  'NVQ-RPL & Trade Tests',
  'Legislation & Acts',
  'Procurement & Tenders',
  'Publications & Notices',
];

const LANGUAGES = ['All', 'English', 'Sinhala', 'Tamil'];

export const DownloadsPage: React.FC = () => {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const [items, setItems] = useState<DownloadItem[]>([]);
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [language, setLanguage] = useState('All');
  const [q, setQ] = useState('');

  useEffect(() => {
    api
      .getDownloads({ category, language, q })
      .then((res) => setItems(res.results))
      .catch(console.error);
  }, [category, language, q]);

  return (
    <Layout breadcrumbs={[{ label: t('nav.downloads') }]}>
      <SeoHead
        title="Download Centre & Publications — NAITA Sri Lanka"
        description="Download official NAITA Annual Reports (Sinhala, Tamil, English), Course & NVQ-RPL application forms, the NAITA Act, and procurement notices."
        canonicalPath="/downloads"
      />

      <section className="bg-gradient-to-r from-naita-maroon via-naita-maroon-dark to-[#00558B] text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-2">{t('downloads.title')}</h1>
          <p className="text-sm sm:text-base text-white/90 max-w-3xl">{t('downloads.subtitle')}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-10 space-y-6">
        <div className="bg-white border border-naita-border rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-naita-muted absolute left-3 top-3" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search documents..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-naita-border rounded-lg bg-naita-surface"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 text-xs border border-naita-border rounded-lg bg-naita-surface font-semibold"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c === 'All' ? 'All Document Categories' : c}</option>
            ))}
          </select>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="px-3 py-2 text-xs border border-naita-border rounded-lg bg-naita-surface font-semibold"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>{l === 'All' ? 'All Languages' : l}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <div key={item.id} className="institutional-card p-5 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-lg bg-naita-maroon-tint text-naita-maroon flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap gap-1.5 mb-1">
                    <span className="px-2 py-0.5 rounded bg-stone-100 text-[10px] font-bold text-naita-ink">{item.category}</span>
                    <span className="px-2 py-0.5 rounded bg-naita-gold-tint text-[10px] font-bold text-naita-maroon">{item.language}</span>
                  </div>
                  <h2 className="text-sm font-bold text-naita-ink truncate">{item.title}</h2>
                  <p className="text-[11px] text-naita-muted mt-0.5">
                    {item.file_format} • {item.file_size} {item.published_date ? `• Published ${item.published_date}` : ''}
                  </p>
                </div>
              </div>
              <a
                href={item.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-naita-maroon hover:bg-naita-maroon-dark text-white text-xs font-bold shrink-0 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </a>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};
