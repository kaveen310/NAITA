import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, Search, Eye, ArrowRight, X } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { api } from '../services/api';
import { EventItem, NewsPost } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalizedNews } from '../i18n/contentTranslations';

const TYPE_LABELS: Record<string, string> = {
  ALL: 'All Updates',
  NW: 'Institutional News',
  AN: 'Admissions & Announcements',
  VC: 'Recruitment & Vacancies',
};

export const NewsEventsPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<'news' | 'events'>(searchParams.get('tab') === 'events' ? 'events' : 'news');
  const [postType, setPostType] = useState(searchParams.get('type') || 'ALL');
  const [q, setQ] = useState('');
  const [posts, setPosts] = useState<NewsPost[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [lightboxImg, setLightboxImg] = useState<{ src: string; title: string } | null>(null);

  useEffect(() => {
    api
      .getNews({ type: postType, q })
      .then((res) => {
        setPosts(res.posts);
        setEvents(res.events);
      })
      .catch(console.error);
  }, [postType, q]);

  return (
    <Layout breadcrumbs={[{ label: t('nav.news') }]}>
      <SeoHead
        title="News, Blog Articles, Announcements & Events — NAITA Sri Lanka"
        description="Official NAITA news, blog articles, admission notices, recruitment vacancies, MOU signings, and institutional event gallery in Sinhala, Tamil, and English."
        canonicalPath="/news"
      />

      <section className="bg-gradient-to-r from-naita-maroon via-naita-maroon-dark to-[#00558B] text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-2">{t('news.title')}</h1>
          <p className="text-sm sm:text-base text-white/90 max-w-3xl">{t('news.subtitle')}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab('news')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
                tab === 'news' ? 'bg-naita-maroon text-white shadow-sm' : 'bg-white border border-naita-border text-naita-ink'
              }`}
            >
              News & Articles ({posts.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('events')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
                tab === 'events' ? 'bg-naita-maroon text-white shadow-sm' : 'bg-white border border-naita-border text-naita-ink'
              }`}
            >
              Events Calendar & Gallery ({events.length})
            </button>
          </div>

          {tab === 'news' && (
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-naita-muted absolute left-3 top-2.5" />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search articles..."
                  className="pl-9 pr-3 py-2 text-xs border border-naita-border rounded-xl bg-white"
                />
              </div>
              <select
                value={postType}
                onChange={(e) => setPostType(e.target.value)}
                className="px-3 py-2 text-xs border border-naita-border rounded-xl bg-white font-semibold"
              >
                {Object.entries(TYPE_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>{label}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {tab === 'news' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-up">
            {posts.map((post) => {
              const loc = getLocalizedNews(post, lang);
              return (
                <article key={post.id} className="institutional-card overflow-hidden flex flex-col group">
                  <div className="h-48 bg-stone-200 overflow-hidden">
                    <img
                      src={post.featured_image || '/naita-assets/Training1.jpg'}
                      alt={loc.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = '/naita-assets/Training1.jpg';
                      }}
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold mb-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-naita-maroon-tint text-naita-maroon">
                        {TYPE_LABELS[post.post_type] || post.category_name}
                      </span>
                      <span className="text-naita-muted flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(post.published_date).toLocaleDateString()}
                      </span>
                    </div>
                    <h2 className="text-base font-bold text-naita-ink mb-2 line-clamp-2">
                      <Link to={`/news/${post.slug}`} className="hover:text-naita-maroon transition">
                        {loc.title}
                      </Link>
                    </h2>
                    <p className="text-xs text-naita-muted line-clamp-3 mb-4">{loc.summary}</p>
                    <div className="mt-auto pt-3 border-t border-naita-border flex items-center justify-between">
                      <Link
                        to={`/news/${post.slug}`}
                        className="text-xs font-bold text-naita-maroon hover:underline inline-flex items-center gap-1"
                      >
                        <span>Read More</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <span className="text-[11px] text-naita-muted inline-flex items-center gap-1">
                        <Eye className="w-3 h-3" /> {post.views}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-up">
            {events.map((ev) => (
              <article key={ev.id} className="institutional-card overflow-hidden flex flex-col group">
                <button
                  type="button"
                  onClick={() => setLightboxImg({ src: ev.image_url, title: ev.title })}
                  className="h-52 bg-stone-200 overflow-hidden cursor-zoom-in"
                >
                  <img src={ev.image_url} alt={ev.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                </button>
                <div className="p-5">
                  <p className="text-xs font-bold text-naita-maroon flex items-center gap-1.5 mb-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{new Date(ev.event_date).toLocaleDateString()}</span>
                  </p>
                  <h2 className="text-base font-bold text-naita-ink mb-2">{ev.title}</h2>
                  {ev.description && <p className="text-xs text-naita-muted line-clamp-3">{ev.description}</p>}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <button
            type="button"
            aria-label="Close gallery preview"
            className="absolute top-4 right-4 p-2 rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="max-w-4xl max-h-[85vh] text-center" onClick={(e) => e.stopPropagation()}>
            <img src={lightboxImg.src} alt={lightboxImg.title} className="max-h-[75vh] mx-auto rounded-lg" />
            <p className="text-white text-sm font-semibold mt-3">{lightboxImg.title}</p>
          </div>
        </div>
      )}
    </Layout>
  );
};
