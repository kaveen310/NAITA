import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, Download, Share2, ArrowLeft } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { api } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalizedNews } from '../i18n/contentTranslations';

export const NewsDetailPage: React.FC = () => {
  const { slug } = useParams();
  const { lang, t } = useLanguage();
  const [article, setArticle] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api
      .getNewsArticle(slug)
      .then(setArticle)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 py-16 text-center text-naita-muted">Loading article...</div>
      </Layout>
    );
  }
  if (!article) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Article Not Found</h1>
          <Link to="/news" className="px-5 py-2.5 rounded-lg bg-naita-maroon text-white text-sm font-semibold">
            Back to News & Events
          </Link>
        </div>
      </Layout>
    );
  }

  const loc = getLocalizedNews(article, lang);
  const shareUrl = window.location.href;
  const plainBody = String(article.content || '').replace(/<[^>]+>/g, '');

  return (
    <Layout breadcrumbs={[{ label: t('nav.news'), to: '/news' }, { label: loc.title }]}>
      <SeoHead title={loc.title} description={loc.summary} canonicalPath={`/news/${article.slug}`} />

      <div className="max-w-4xl mx-auto px-4 py-10">
        <Link to="/news" className="inline-flex items-center gap-1.5 text-xs font-bold text-naita-maroon hover:underline mb-6">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to News & Events
        </Link>

        <article className="bg-white border border-naita-border rounded-2xl overflow-hidden shadow-sm">
          {article.featured_image && (
            <img
              src={article.featured_image}
              alt={loc.title}
              className="w-full max-h-[420px] object-cover bg-stone-100"
            />
          )}
          <div className="p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-3 text-xs text-naita-muted mb-3">
              <span className="px-2.5 py-0.5 rounded-full bg-naita-maroon-tint text-naita-maroon font-bold">
                {article.category_name}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(article.published_date).toLocaleDateString()}
              </span>
              <span>Issued by: {article.author_department}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-naita-ink mb-4 leading-snug">
              {loc.title}
            </h1>

            {lang !== 'en' && loc.summary && (
              <div className="mb-6 p-4 rounded-xl bg-naita-maroon-tint/50 border border-naita-maroon/20 text-sm text-naita-ink">
                <p className="font-bold text-xs text-naita-maroon mb-1">
                  {lang === 'si' ? 'සිංහල සාරාංශය:' : 'தமிழ் சுருக்கம்:'}
                </p>
                <p>{loc.summary}</p>
              </div>
            )}

            <div className="prose prose-sm sm:prose max-w-none text-naita-ink leading-relaxed whitespace-pre-line">
              {plainBody}
            </div>

            {article.attachment_url && (
              <div className="mt-6 p-4 rounded-xl bg-naita-surface border border-naita-border flex items-center justify-between gap-4">
                <span className="text-sm font-bold text-naita-ink">Official Attachment / Advertisement PDF</span>
                <a
                  href={article.attachment_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-naita-maroon text-white text-xs font-bold"
                >
                  <Download className="w-4 h-4" /> Download
                </a>
              </div>
            )}

            <div className="mt-8 pt-5 border-t border-naita-border flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold text-naita-muted inline-flex items-center gap-1.5">
                <Share2 className="w-4 h-4" /> Share Official Notice:
              </span>
              <div className="flex gap-2 text-xs">
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg border border-naita-border hover:border-naita-maroon font-semibold"
                >
                  Facebook
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(loc.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg border border-naita-border hover:border-naita-maroon font-semibold"
                >
                  X / Twitter
                </a>
              </div>
            </div>
          </div>
        </article>
      </div>
    </Layout>
  );
};
