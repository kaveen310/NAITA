import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Sparkles, Send, X, ArrowRight, MapPin, GraduationCap, Trash2, User } from 'lucide-react';
import { api } from '../../services/api';
import { useLanguage } from '../../i18n/LanguageContext';
import { getLocalizedCourse } from '../../i18n/contentTranslations';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  courses?: any[];
  institution?: any;
  isRplSuggested?: boolean;
  quickSuggestions?: string[];
  time: string;
}

const WELCOME_BY_LANG: Record<string, { text: string; chips: string[] }> = {
  en: {
    text: 'Ayubowan! I am the NAITA AI Course & Career Assistant. Ask me about courses after O/L or A/L, tuition fees, online registration, or district centres.',
    chips: ['After O/L: Cars & Engines', 'ICT & Graphic Design', 'How do I apply online?', 'Already Skilled (NVQ-RPL)'],
  },
  si: {
    text: 'ආයුබෝවන්! මම NAITA AI වෘත්තීය සහ පාඨමාලා උපදේශක. O/L හෝ A/L පසු පාඨමාලා, ගාස්තු, මාර්ගගත ලියාපදිංචිය හෝ දිස්ත්‍රික් කාර්යාල පිළිබඳව මගෙන් විමසන්න.',
    chips: ['O/L සමත්: මෝටර් රථ', 'පරිගණක හා ග්‍රැෆික්', 'අයදුම් කරන්නේ කෙසේද?', 'පළපුරුද්ද ඇත (NVQ-RPL)'],
  },
  ta: {
    text: 'வணக்கம்! நான் NAITA AI பாடநெறி ஆலோசகர். O/L அல்லது A/L-க்குப் பிந்தைய பாடநெறிகள், கட்டணம், இணையவழி பதிவு அல்லது மாவட்ட நிலையங்கள் குறித்து கேளுங்கள்.',
    chips: ['O/L தேர்ச்சி: வாகனப் பயிற்சி', 'கணினி & கிராபிக்', 'எவ்வாறு விண்ணப்பிப்பது?', 'அனுபவம் உள்ளது (NVQ-RPL)'],
  },
};

export const AiCareerAdvisor: React.FC = () => {
  const { lang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [education, setEducation] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const welcome = WELCOME_BY_LANG[lang] || WELCOME_BY_LANG.en;
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: welcome.text,
        quickSuggestions: welcome.chips,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  }, [lang]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  const sendMessage = async (customText?: string) => {
    const text = (customText ?? input).trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!customText) setInput('');
    setLoading(true);

    try {
      const res = await api.aiRecommend({
        query: text,
        lang,
        education,
        history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.reply,
          courses: res.recommendedCourses || [],
          institution: res.recommendedInstitution || null,
          isRplSuggested: Boolean(res.isRplSuggested),
          quickSuggestions: res.quickSuggestions || [],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: 'Sorry, I encountered a connection issue. Please try again or visit the Courses Directory.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    const welcome = WELCOME_BY_LANG[lang] || WELCOME_BY_LANG.en;
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        text: welcome.text,
        quickSuggestions: welcome.chips,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  return (
    <>
      {/* Floating AI Chat Trigger */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open NAITA AI Chat Assistant"
        className="fixed bottom-6 left-6 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-naita-maroon via-naita-maroon-dark to-[#0068A8] text-white shadow-2xl border border-naita-gold/60 hover:scale-105 transition-transform duration-200"
      >
        <span className="w-7 h-7 rounded-full bg-naita-gold text-naita-ink flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4" />
        </span>
        <span className="text-xs font-extrabold uppercase tracking-wide pr-1 hidden sm:inline">
          NAITA AI Assistant
        </span>
        <span className="text-xs font-extrabold uppercase pr-1 sm:hidden">AI Chat</span>
      </button>

      {/* Interactive Chat Drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full sm:max-w-xl bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-naita-border overflow-hidden h-[86vh] sm:h-[620px] flex flex-col animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-naita-maroon to-[#00558B] text-white px-5 py-3.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-naita-gold text-naita-ink flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold uppercase tracking-wide">{t('ai.title')}</h2>
                  <p className="text-[11px] text-white/85 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                    Online • EN / සිංහල / தமிழ்
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={resetChat}
                  title="Clear conversation"
                  className="p-1.5 rounded-lg hover:bg-white/15 text-white/85 hover:text-white"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close AI Assistant"
                  className="p-1.5 rounded-lg hover:bg-white/15"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Qualification Context Bar */}
            <div className="px-4 py-2 bg-naita-surface border-b border-naita-border flex items-center justify-between gap-2 text-xs shrink-0">
              <span className="font-semibold text-naita-muted">Your Education Level:</span>
              <select
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                className="px-2.5 py-1 text-xs border border-naita-border rounded-lg bg-white font-semibold"
              >
                <option value="">Any Qualification</option>
                <option value="o/l">G.C.E. O/L</option>
                <option value="a/l">G.C.E. A/L</option>
                <option value="experience">Experienced Worker (RPL)</option>
              </select>
            </div>

            {/* Chat Message Stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#FAF9F7]">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-7 h-7 rounded-full bg-naita-maroon text-white flex items-center justify-center shrink-0 mt-1">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div className={`max-w-[85%] space-y-2 ${msg.role === 'user' ? 'items-end flex flex-col' : ''}`}>
                    <div
                      className={`px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-sm ${
                        msg.role === 'user'
                          ? 'bg-naita-maroon text-white rounded-br-sm'
                          : 'bg-white border border-naita-border text-naita-ink rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                      <span
                        className={`block text-[10px] mt-1 ${
                          msg.role === 'user' ? 'text-white/70 text-right' : 'text-naita-muted'
                        }`}
                      >
                        {msg.time}
                      </span>
                    </div>

                    {msg.institution && (
                      <Link
                        to={`/institutions/${msg.institution.id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs w-full"
                      >
                        <span className="flex items-center gap-1.5 font-bold text-naita-blue">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          {msg.institution.name}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-naita-blue shrink-0" />
                      </Link>
                    )}

                    {msg.courses && msg.courses.length > 0 && (
                      <div className="grid grid-cols-1 gap-2 w-full">
                        {msg.courses.map((c: any) => {
                          const loc = getLocalizedCourse(c, lang);
                          return (
                            <Link
                              key={c.id}
                              to={`/courses/${c.id}`}
                              onClick={() => setOpen(false)}
                              className="p-2.5 rounded-xl border border-naita-border hover:border-naita-maroon bg-white flex items-center gap-2.5 transition shadow-sm"
                            >
                              <img
                                src={c.thumbnail || '/naita-assets/Training1.jpg'}
                                alt={loc.title}
                                className="w-11 h-11 rounded-lg object-cover shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold text-naita-ink line-clamp-1">{loc.title}</p>
                                <p className="text-[11px] text-naita-muted">{c.duration_display}</p>
                              </div>
                              <ArrowRight className="w-3.5 h-3.5 text-naita-maroon shrink-0" />
                            </Link>
                          );
                        })}
                      </div>
                    )}

                    {msg.isRplSuggested && (
                      <Link
                        to="/rpl"
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-naita-gold text-naita-ink text-xs font-extrabold"
                      >
                        <GraduationCap className="w-3.5 h-3.5" /> Explore NVQ-RPL Certification →
                      </Link>
                    )}

                    {msg.quickSuggestions && msg.quickSuggestions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {msg.quickSuggestions.map((chip) => (
                          <button
                            key={chip}
                            type="button"
                            onClick={() => sendMessage(chip)}
                            className="px-2.5 py-1 rounded-full bg-white border border-naita-border hover:border-naita-maroon hover:text-naita-maroon text-[11px] font-semibold text-naita-ink transition"
                          >
                            {chip}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {msg.role === 'user' && (
                    <div className="w-7 h-7 rounded-full bg-stone-700 text-white flex items-center justify-center shrink-0 mt-1">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex gap-2.5 items-center">
                  <div className="w-7 h-7 rounded-full bg-naita-maroon text-white flex items-center justify-center">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="px-4 py-2.5 rounded-2xl bg-white border border-naita-border text-xs text-naita-muted">
                    Thinking...
                  </div>
                </div>
              )}
              <div ref={scrollEndRef} />
            </div>

            {/* Chat Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3 bg-white border-t border-naita-border flex gap-2 shrink-0"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('ai.placeholder')}
                className="flex-1 px-3.5 py-2.5 text-xs border border-naita-border rounded-xl focus:border-naita-maroon focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="px-4 py-2.5 rounded-xl bg-naita-maroon hover:bg-naita-maroon-dark text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 shrink-0 transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t('ai.send')}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
