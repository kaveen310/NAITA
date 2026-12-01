import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileUp,
  ShieldCheck,
  AlertCircle,
  Printer,
  ChevronDown,
  X,
  Sparkles,
  Building2,
  MapPin,
  BookOpen,
  FileDown,
  ExternalLink,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { api } from '../services/api';
import { Course, TrainingInstitution } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getLocalizedCourse,
  localizeCourseRequirements,
  localizeDuration,
} from '../i18n/contentTranslations';
import {
  REG_STEP_LABELS,
  REG_UI,
  localizeDistrictName,
} from '../i18n/registrationTranslations';

/** Converts ASCII lowercase a-z to UPPERCASE while leaving Sinhala & Tamil script intact. */
function toUpperEnglish(val: string): string {
  return val.replace(/[a-z]/g, (c) => c.toUpperCase());
}

export const OnlineRegistrationPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const [searchParams] = useSearchParams();
  const ui = REG_UI[lang] || REG_UI.en;
  const stepLabels = REG_STEP_LABELS[lang] || REG_STEP_LABELS.en;
  const formatDisplay = (txt: string) => (lang === 'en' ? toUpperEnglish(txt) : txt);

  const [step, setStep] = useState(1);
  const [courses, setCourses] = useState<Course[]>([]);
  const [institutions, setInstitutions] = useState<TrainingInstitution[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);

  const [selectedDistrict, setSelectedDistrict] = useState(searchParams.get('district') || '');
  const [selectedInstitutionId, setSelectedInstitutionId] = useState(searchParams.get('institutionId') || '');
  const [courseSearch, setCourseSearch] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState(searchParams.get('courseId') || '');

  // Personal, Education & Contact
  const [fullName, setFullName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [nationality, setNationality] = useState('SRI LANKAN');
  const [nicOrPassport, setNicOrPassport] = useState('');
  const [gender, setGender] = useState('');
  const [educationLevel, setEducationLevel] = useState('G.C.E. O/L Passed');
  const [olResults, setOlResults] = useState('');
  const [alResults, setAlResults] = useState('');
  const [relevantExperience, setRelevantExperience] = useState('');
  const [preferredSchedule, setPreferredSchedule] = useState('Full-time (Weekdays)');
  const [permanentAddress, setPermanentAddress] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<any>(null);
  const [pdfDownloaded, setPdfDownloaded] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    if (!confirmation || pdfDownloaded) return;
    const warnBeforeLeave = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warnBeforeLeave);
    return () => window.removeEventListener('beforeunload', warnBeforeLeave);
  }, [confirmation, pdfDownloaded]);

  useEffect(() => {
    Promise.all([api.getCourses({ availability: 'open' }), api.getInstitutions()])
      .then(([cRes, iRes]) => {
        setCourses(cRes.results);
        setInstitutions(iRes.results);
        setDistricts(iRes.districts.map((d: any) => d.name));

        const preCourseId = searchParams.get('courseId');
        if (preCourseId) {
          setSelectedCourseId(preCourseId);
        }
      })
      .catch(console.error);
  }, [searchParams]);

  const selectedCourse = courses.find((c) => String(c.id) === String(selectedCourseId));
  const selectedCourseLoc = selectedCourse ? getLocalizedCourse(selectedCourse, lang) : null;
  const districtInstitutions = institutions.filter(
    (ins) => !selectedDistrict || ins.district.toLowerCase() === selectedDistrict.toLowerCase()
  );
  const activeInstList = districtInstitutions.length > 0 ? districtInstitutions : institutions.slice(0, 6);
  const selectedInstitution =
    institutions.find((ins) => String(ins.id) === String(selectedInstitutionId)) ||
    activeInstList[0];

  const browsedCourses = courses.filter((c) => {
    const q = courseSearch.trim().toLowerCase();
    const loc = getLocalizedCourse(c, lang);
    return (
      !q ||
      c.title.toLowerCase().includes(q) ||
      loc.title.toLowerCase().includes(q) ||
      c.category_name.toLowerCase().includes(q) ||
      loc.sector.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q)
    );
  });

  const validateCurrentStep = (): string | null => {
    if (step === 1 && !selectedDistrict) return ui.errDistrict;
    if (step === 2 && !selectedInstitution) return ui.errInst;
    if (step === 4 && !selectedCourse) return ui.errCourse;
    if (step === 6) {
      if (fullName.trim().length < 3) return ui.errName;
      if (!dateOfBirth) return ui.errDob;
    }
    if (step === 7 && !educationLevel) return ui.errEd;
    if (step === 8) {
      if (permanentAddress.trim().length < 5) return ui.errAddress;
      if (mobile.trim().length < 9) return ui.errMobile;
      if (!email.includes('@')) return ui.errEmail;
    }
    return null;
  };

  const nextStep = () => {
    const err = validateCurrentStep();
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setStep((s) => Math.min(10, s + 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!privacyAccepted) {
      setError(ui.errPrivacy);
      return;
    }
    if (!selectedCourse || !selectedInstitution) {
      setError(ui.errCourseInstReq);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('courseId', String(selectedCourse.id));
      fd.append('district', toUpperEnglish(selectedDistrict));
      fd.append('institutionId', String(selectedInstitution.id));
      fd.append('institutionName', selectedInstitution.name);
      fd.append('fullName', toUpperEnglish(fullName.trim()));
      fd.append('dateOfBirth', dateOfBirth);
      fd.append('nationality', toUpperEnglish(nationality.trim()));
      fd.append('nicOrPassport', toUpperEnglish(nicOrPassport.trim()));
      fd.append('gender', gender);
      fd.append('permanentAddress', toUpperEnglish(permanentAddress.trim()));
      fd.append('mobile', mobile.trim());
      fd.append('email', email.trim().toLowerCase());
      fd.append('educationLevel', educationLevel);
      fd.append('olResults', toUpperEnglish(olResults.trim()));
      fd.append('alResults', toUpperEnglish(alResults.trim()));
      fd.append('relevantExperience', toUpperEnglish(relevantExperience.trim()));
      fd.append('preferredSchedule', preferredSchedule);
      fd.append('additionalInfo', toUpperEnglish(additionalInfo.trim()));
      fd.append('privacyAccepted', 'true');
      files.forEach((f) => fd.append('documents', f));

      const res = await api.submitApplication(fd);
      setConfirmation(res);
    } catch (err: any) {
      setError(err.message || ui.errSubmitFail);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadOfficialPdf = async () => {
    if (!confirmation?.referenceNumber || !confirmation?.pdfDownloadToken) return;
    setDownloadingPdf(true);
    try {
      const url = api.getApplicationPdfUrl(confirmation.referenceNumber, confirmation.pdfDownloadToken);
      const res = await fetch(url);
      if (!res.ok) throw new Error('Unable to generate PDF document.');
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objUrl;
      link.download = `NAITA-Application-${confirmation.referenceNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objUrl);
      setPdfDownloaded(true);
    } catch (err: any) {
      setError(err.message || 'Failed to download Official Application PDF.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  if (confirmation) {
    const previewPdfUrl = confirmation.pdfDownloadToken
      ? api.getApplicationPdfUrl(confirmation.referenceNumber, confirmation.pdfDownloadToken, true)
      : '#';

    return (
      <Layout breadcrumbs={[{ label: formatDisplay(t('nav.register')) }]}>
        <SeoHead title="Application Submitted — NAITA Online Registration" canonicalPath="/register" />
        <div className="max-w-3xl mx-auto px-4 py-14 animate-fade-up">
          <div className="institutional-card border-2 border-emerald-600 p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                  {ui.receiptTag}
                </span>
                <h1 className="text-2xl font-extrabold text-naita-ink">{ui.receiptTitle}</h1>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50/70 border border-emerald-200 text-center">
              <p className="text-xs font-bold text-emerald-900 uppercase">{ui.refLabel}</p>
              <p className="text-3xl font-mono font-extrabold text-naita-maroon mt-1 select-all tracking-wider">
                {confirmation.referenceNumber}
              </p>
              <p className="text-xs text-emerald-800 mt-2 max-w-xl mx-auto">{ui.refSaveNote}</p>
            </div>

            {/* MANDATORY DOWNLOAD OFFICIAL PDF CARD */}
            <div
              className={`rounded-2xl border-2 p-5 sm:p-6 transition-all ${
                pdfDownloaded
                  ? 'bg-emerald-50/80 border-emerald-500'
                  : 'bg-gradient-to-br from-amber-50 via-orange-50/70 to-rose-50/60 border-naita-maroon shadow-md'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wide ${
                    pdfDownloaded
                      ? 'bg-emerald-700 text-white'
                      : 'bg-naita-maroon text-white animate-pulse'
                  }`}
                >
                  {pdfDownloaded ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                  {pdfDownloaded ? ui.pdfDoneBadge : ui.pdfPendingBadge}
                </span>
              </div>

              <h2 className="text-base sm:text-lg font-extrabold text-naita-ink mb-1.5">
                {ui.pdfMustDoTitle}
              </h2>
              <p className="text-xs sm:text-sm text-naita-ink/80 leading-relaxed mb-4">
                {ui.pdfMustDoDesc}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleDownloadOfficialPdf}
                  disabled={downloadingPdf}
                  className="btn-shimmer inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-naita-maroon to-rose-800 text-white text-sm font-extrabold shadow-lg hover:shadow-xl cursor-pointer disabled:opacity-60"
                >
                  <FileDown className="w-4 h-4" />
                  <span>{downloadingPdf ? ui.pdfDownloadingBtn : ui.pdfDownloadBtn}</span>
                </button>
                {confirmation.pdfDownloadToken && (
                  <a
                    href={previewPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setPdfDownloaded(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-naita-border text-xs sm:text-sm font-bold text-naita-ink hover:border-naita-maroon"
                  >
                    <ExternalLink className="w-4 h-4 text-naita-maroon" />
                    <span>{ui.pdfPreviewBtn}</span>
                  </a>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-y border-naita-border py-4">
              <div>
                <span className="text-naita-muted">{ui.recApplicant}</span>{' '}
                <strong>{toUpperEnglish(fullName)}</strong>
              </div>
              <div>
                <span className="text-naita-muted">{ui.recCourse}</span>{' '}
                <strong>{selectedCourseLoc ? formatDisplay(selectedCourseLoc.title) : confirmation.courseTitle}</strong>
              </div>
              <div>
                <span className="text-naita-muted">{ui.recCentre}</span>{' '}
                <strong>
                  {localizeDistrictName(selectedDistrict, lang)} — {confirmation.institutionName}
                </strong>
              </div>
              <div>
                <span className="text-naita-muted">{ui.recStatus}</span>{' '}
                <strong className="text-emerald-700 uppercase">{confirmation.status}</strong>
              </div>
              <div>
                <span className="text-naita-muted">{ui.recDocs}</span>{' '}
                <strong>{confirmation.documentsCount} FILE(S)</strong>
              </div>
              <div>
                <span className="text-naita-muted">{ui.recTime}</span>{' '}
                <strong>{new Date(confirmation.submittedAt).toLocaleString()}</strong>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-naita-border text-sm font-bold text-naita-ink hover:border-naita-maroon cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>{ui.printBtn}</span>
              </button>
              <Link
                to={`/application-status?ref=${encodeURIComponent(confirmation.referenceNumber)}`}
                onClick={(e) => {
                  if (!pdfDownloaded && !window.confirm('Please download your Official Application PDF before leaving, or click OK to continue to status tracking.')) {
                    e.preventDefault();
                  }
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-naita-maroon text-white text-sm font-bold hover:bg-naita-maroon-dark"
              >
                <span>{ui.trackBtn}</span>
              </Link>
              <Link
                to="/"
                onClick={(e) => {
                  if (!pdfDownloaded && !window.confirm('You have not downloaded your Official Application PDF yet. Continue to home page anyway?')) {
                    e.preventDefault();
                  }
                }}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-naita-muted hover:text-naita-ink"
              >
                {ui.homeBtn}
              </Link>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout breadcrumbs={[{ label: formatDisplay(t('nav.register')) }]}>
      <SeoHead
        title="Online Course Application & Registration — NAITA Sri Lanka"
        description="Apply online for NAITA vocational training courses, apprenticeships, and NVQ programmes across Sri Lanka."
        canonicalPath="/register"
      />

      {/* Vibrant Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#580F18] via-naita-maroon to-[#0068A8] gradient-animate text-white py-10 sm:py-12">
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-naita-gold/20 blur-3xl animate-float-slow pointer-events-none" />
        <div className="relative z-10 max-w-5xl mx-auto px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-naita-gold text-naita-ink text-[11px] font-extrabold mb-2 shadow">
              <Sparkles className="w-3.5 h-3.5" /> {ui.badge}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mb-1 drop-shadow">{ui.title}</h1>
            <p className="text-xs sm:text-sm text-white/90 max-w-2xl">{ui.subtitle}</p>
          </div>
          <div className="bg-white/15 border border-white/25 rounded-2xl px-4 py-3 text-xs backdrop-blur-md shrink-0 shadow-lg">
            <p className="font-extrabold text-naita-gold">{ui.stepOf(step)}</p>
            <div className="w-40 h-2.5 bg-white/20 rounded-full mt-2 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-naita-gold to-amber-300 rounded-full transition-all duration-300"
                style={{ width: `${step * 10}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      <div className={`max-w-5xl mx-auto px-4 py-8 ${lang === 'en' ? 'uppercase' : ''}`}>
        {/* Live Selection Summary Chip Bar */}
        {(selectedDistrict || selectedInstitution || selectedCourse) && (
          <div className="mb-5 p-3.5 rounded-2xl bg-gradient-to-r from-amber-50 via-white to-sky-50 border border-naita-gold/50 flex flex-wrap items-center gap-2.5 text-xs text-naita-ink shadow-xs animate-fade-up">
            <span className="font-extrabold text-naita-maroon">{ui.yourSelection}</span>
            {selectedDistrict && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-naita-border font-bold shadow-2xs">
                <MapPin className="w-3 h-3 text-naita-maroon" />
                {ui.districtChip} {localizeDistrictName(selectedDistrict, lang)}
              </span>
            )}
            {selectedInstitution && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-naita-border font-bold shadow-2xs">
                <Building2 className="w-3 h-3 text-naita-blue" />
                {ui.centreChip} {formatDisplay(selectedInstitution.name)}
              </span>
            )}
            {selectedCourse && selectedCourseLoc && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-naita-maroon text-white font-bold shadow-2xs">
                <BookOpen className="w-3 h-3 text-naita-gold" />
                {ui.courseChip} {formatDisplay(selectedCourseLoc.title)}
              </span>
            )}
          </div>
        )}

        {/* Responsive Step Navigation: Dropdown Menu ONLY on Mobile View (md:hidden), Interactive Stepper on Desktop (hidden md:block) */}
        <div className="mb-6">
          {/* MOBILE-ONLY DROPDOWN MENU */}
          <div className="md:hidden bg-white/95 border border-naita-border rounded-2xl p-3.5 shadow-sm">
            <label htmlFor="mobile-step-select" className="block text-[11px] font-extrabold text-naita-maroon mb-1.5">
              {ui.mobileStepLabel} ({step}/10)
            </label>
            <div className="relative">
              <select
                id="mobile-step-select"
                value={step}
                onChange={(e) => {
                  const targetStep = Number(e.target.value);
                  if (targetStep <= step) {
                    setError('');
                    setStep(targetStep);
                  }
                }}
                className={`w-full appearance-none pl-3.5 pr-10 py-3 rounded-xl border-2 border-naita-maroon/30 bg-naita-surface text-xs font-extrabold text-naita-ink focus:border-naita-maroon focus:outline-none ${
                  lang === 'en' ? 'uppercase' : ''
                }`}
              >
                {stepLabels.map((label, idx) => {
                  const sNum = idx + 1;
                  return (
                    <option key={label} value={sNum} disabled={sNum > step}>
                      {sNum < step ? `✓ ${label}` : label}
                    </option>
                  );
                })}
              </select>
              <ChevronDown className="w-4 h-4 text-naita-maroon absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* DESKTOP 10-STEP PILL BAR */}
          <div className="hidden md:block institutional-card p-3.5">
            <div className="grid grid-cols-10 gap-1.5">
              {stepLabels.map((label, idx) => {
                const stepNum = idx + 1;
                const active = step === stepNum;
                const done = step > stepNum;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      if (stepNum < step) {
                        setError('');
                        setStep(stepNum);
                      }
                    }}
                    disabled={stepNum > step}
                    className={`py-2.5 px-1.5 rounded-xl text-[10px] font-extrabold transition-all text-center cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-naita-maroon to-rose-700 text-white shadow-md scale-[1.03]'
                        : done
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-naita-surface text-naita-muted opacity-65 cursor-not-allowed'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs sm:text-sm font-bold flex items-center gap-2 shadow-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="institutional-card border-t-4 border-t-naita-maroon p-5 sm:p-8 shadow-lg">
          {/* Step 1: Select District */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg sm:text-xl font-extrabold text-naita-ink">{ui.step1Title}</h2>
              <p className="text-xs sm:text-sm text-naita-muted">{ui.step1Desc}</p>

              {/* Mobile Only Dropdown Menu */}
              <div className="sm:hidden relative">
                <select
                  value={selectedDistrict}
                  onChange={(e) => {
                    setSelectedDistrict(e.target.value);
                    setSelectedInstitutionId('');
                  }}
                  className={`w-full appearance-none pl-4 pr-10 py-3.5 text-sm font-bold border-2 border-naita-border rounded-xl bg-naita-surface focus:border-naita-maroon focus:outline-none ${
                    lang === 'en' ? 'uppercase' : ''
                  }`}
                >
                  <option value="">{ui.selectDistrictOpt}</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {localizeDistrictName(d, lang)}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-naita-maroon absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Desktop / Tablet Visual District Grid */}
              <div className="hidden sm:grid sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                {districts.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setSelectedDistrict(d);
                      setSelectedInstitutionId('');
                    }}
                    className={`p-3 rounded-xl border text-xs font-extrabold transition-all cursor-pointer ${
                      selectedDistrict === d
                        ? 'border-naita-maroon bg-gradient-to-br from-naita-maroon to-rose-700 text-white shadow-md scale-[1.02]'
                        : 'border-naita-border bg-naita-surface hover:border-naita-maroon hover:bg-white text-naita-ink'
                    }`}
                  >
                    {localizeDistrictName(d, lang)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Select Training Institution */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg sm:text-xl font-extrabold text-naita-ink">{ui.step2Title}</h2>
              <p className="text-xs sm:text-sm text-naita-muted">
                {ui.step2DescPrefix} <strong>{localizeDistrictName(selectedDistrict, lang)}</strong>
              </p>

              {/* Mobile Only Dropdown Menu */}
              <div className="sm:hidden space-y-3">
                <div className="relative">
                  <select
                    value={String(selectedInstitution?.id || '')}
                    onChange={(e) => setSelectedInstitutionId(e.target.value)}
                    className={`w-full appearance-none pl-4 pr-10 py-3.5 text-sm font-bold border-2 border-naita-border rounded-xl bg-naita-surface focus:border-naita-maroon focus:outline-none ${
                      lang === 'en' ? 'uppercase' : ''
                    }`}
                  >
                    <option value="">{ui.selectInstOpt}</option>
                    {activeInstList.map((ins) => (
                      <option key={ins.id} value={ins.id}>
                        {formatDisplay(ins.name)} ({formatDisplay(ins.institution_type)})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-naita-maroon absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                {selectedInstitution && (
                  <div className="p-4 rounded-xl border border-naita-maroon bg-naita-maroon-tint/40 text-xs space-y-1">
                    <p className="font-extrabold text-naita-maroon">{formatDisplay(selectedInstitution.institution_type)}</p>
                    <p className="text-sm font-bold text-naita-ink">{formatDisplay(selectedInstitution.name)}</p>
                    <p className="text-naita-muted">
                      {formatDisplay(selectedInstitution.email || '')} • {selectedInstitution.phone1 || '011 288 8782'}
                    </p>
                  </div>
                )}
              </div>

              {/* Desktop / Tablet Visual Cards */}
              <div className="hidden sm:grid sm:grid-cols-2 gap-3">
                {activeInstList.map((ins) => (
                  <button
                    key={ins.id}
                    type="button"
                    onClick={() => setSelectedInstitutionId(String(ins.id))}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                      String(selectedInstitution?.id) === String(ins.id)
                        ? 'border-naita-maroon bg-naita-maroon-tint ring-2 ring-naita-maroon/25 shadow-sm'
                        : 'border-naita-border bg-naita-surface hover:border-naita-maroon hover:bg-white'
                    }`}
                  >
                    <p className="text-[11px] font-extrabold text-naita-maroon">{formatDisplay(ins.institution_type)}</p>
                    <p className="text-sm font-bold text-naita-ink mt-0.5">{formatDisplay(ins.name)}</p>
                    <p className="text-xs text-naita-muted mt-1">
                      {formatDisplay(ins.email || '')} • {ins.phone1 || '011 288 8782'}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Browse Available Courses */}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-lg sm:text-xl font-extrabold text-naita-ink">{ui.step3Title}</h2>
              <input
                type="text"
                value={courseSearch}
                onChange={(e) => setCourseSearch(toUpperEnglish(e.target.value))}
                placeholder={ui.searchCoursePlaceholder}
                className={`w-full px-4 py-3 text-sm border border-naita-border rounded-xl bg-naita-surface focus:bg-white focus:border-naita-maroon focus:outline-none ${
                  lang === 'en' ? 'uppercase' : ''
                }`}
              />

              {/* Mobile Only Dropdown Menu */}
              <div className="sm:hidden relative">
                <select
                  value={selectedCourseId}
                  onChange={(e) => {
                    setSelectedCourseId(e.target.value);
                    if (e.target.value) setStep(4);
                  }}
                  className={`w-full appearance-none pl-4 pr-10 py-3.5 text-sm font-bold border-2 border-naita-border rounded-xl bg-naita-surface focus:border-naita-maroon focus:outline-none ${
                    lang === 'en' ? 'uppercase' : ''
                  }`}
                >
                  <option value="">{ui.selectCourseMobOpt}</option>
                  {browsedCourses.map((c) => {
                    const cLoc = getLocalizedCourse(c, lang);
                    return (
                      <option key={c.id} value={c.id}>
                        {formatDisplay(cLoc.title)} ({localizeDuration(c.duration_display, lang)})
                      </option>
                    );
                  })}
                </select>
                <ChevronDown className="w-4 h-4 text-naita-maroon absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Desktop / Tablet Interactive Course Cards */}
              <div className="hidden sm:grid sm:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
                {browsedCourses.map((c) => {
                  const cLoc = getLocalizedCourse(c, lang);
                  return (
                    <div
                      key={c.id}
                      onClick={() => {
                        setSelectedCourseId(String(c.id));
                        setStep(4);
                      }}
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${
                        String(selectedCourseId) === String(c.id)
                          ? 'border-naita-maroon bg-naita-maroon-tint ring-2 ring-naita-maroon/20'
                          : 'border-naita-border bg-naita-surface hover:border-naita-maroon hover:bg-white'
                      }`}
                    >
                      <p className="text-[11px] font-bold text-naita-maroon">{formatDisplay(cLoc.sector)}</p>
                      <p className="text-sm font-bold text-naita-ink">{formatDisplay(cLoc.title)}</p>
                      <p className="text-xs text-naita-muted mt-1">
                        {formatDisplay(localizeDuration(c.duration_display, lang))} • {c.code}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 4: Select Preferred Course */}
          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-lg sm:text-xl font-extrabold text-naita-ink">{ui.step4Title}</h2>
              <div>
                <label className="block text-xs font-bold text-naita-ink mb-1.5">{ui.selectedCourseLabel}</label>
                <select
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className={`w-full px-4 py-3 text-sm font-semibold border border-naita-border rounded-xl bg-naita-surface focus:bg-white focus:border-naita-maroon focus:outline-none ${
                    lang === 'en' ? 'uppercase' : ''
                  }`}
                >
                  <option value="">{ui.selectCourseOpt}</option>
                  {courses.map((c) => {
                    const cLoc = getLocalizedCourse(c, lang);
                    return (
                      <option key={c.id} value={c.id}>
                        {formatDisplay(cLoc.title)} ({c.code}) — {formatDisplay(localizeDuration(c.duration_display, lang))}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-naita-ink mb-1.5">{ui.scheduleLabel}</label>
                <select
                  value={preferredSchedule}
                  onChange={(e) => setPreferredSchedule(e.target.value)}
                  className={`w-full px-4 py-3 text-sm font-semibold border border-naita-border rounded-xl bg-naita-surface focus:bg-white focus:border-naita-maroon focus:outline-none ${
                    lang === 'en' ? 'uppercase' : ''
                  }`}
                >
                  {ui.schedules.map((sch: any) => (
                    <option key={sch.value} value={sch.value}>
                      {sch.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Step 5: Review Eligibility Requirements */}
          {step === 5 && (
            <div className="space-y-4">
              <h2 className="text-lg sm:text-xl font-extrabold text-naita-ink">{ui.step5Title}</h2>
              {selectedCourse && selectedCourseLoc ? (
                <div className="p-5 rounded-2xl bg-gradient-to-br from-naita-surface to-white border border-naita-border space-y-3 text-sm shadow-xs">
                  <p className="text-base font-extrabold text-naita-maroon">{formatDisplay(selectedCourseLoc.title)}</p>
                  <p className="text-xs text-naita-muted leading-relaxed">{formatDisplay(selectedCourseLoc.description)}</p>
                  <div>
                    <p className="font-bold text-xs text-naita-ink mb-1.5">{ui.entryQualHeading}</p>
                    <ul className="list-disc list-inside text-xs text-naita-muted space-y-1">
                      {localizeCourseRequirements(selectedCourse.requirements || [], lang).map((r, i) => (
                        <li key={i}>{formatDisplay(r)}</li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-xs pt-2 border-t border-naita-border">
                    <strong>{ui.durationLabel}</strong> {formatDisplay(localizeDuration(selectedCourse.duration_display, lang))} |{' '}
                    <strong>{ui.feeStatusLabel}</strong>{' '}
                    {selectedCourse.fee_verified ? formatDisplay(selectedCourse.fee_display) : formatDisplay(t('course.feePending'))}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-amber-800 font-semibold">{ui.returnStep4}</p>
              )}
            </div>
          )}

          {/* Step 6: Personal Information */}
          {step === 6 && (
            <div className="space-y-4">
              <h2 className="text-lg sm:text-xl font-extrabold text-naita-ink">{ui.step6Title}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-naita-ink mb-1.5">{ui.fullNameLabel}</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(toUpperEnglish(e.target.value))}
                    placeholder={ui.fullNamePlaceholder}
                    className={`w-full px-3.5 py-2.5 text-sm font-semibold border border-naita-border rounded-xl focus:border-naita-maroon focus:outline-none ${
                      lang === 'en' ? 'uppercase' : ''
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-naita-ink mb-1.5">{ui.dobLabel}</label>
                  <input
                    type="date"
                    required
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-semibold border border-naita-border rounded-xl focus:border-naita-maroon focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-naita-ink mb-1.5">{ui.nationalityLabel}</label>
                  <input
                    type="text"
                    required
                    value={nationality}
                    onChange={(e) => setNationality(toUpperEnglish(e.target.value))}
                    className={`w-full px-3.5 py-2.5 text-sm font-semibold border border-naita-border rounded-xl focus:border-naita-maroon focus:outline-none ${
                      lang === 'en' ? 'uppercase' : ''
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-naita-ink mb-1.5">{ui.nicLabel}</label>
                  <input
                    type="text"
                    value={nicOrPassport}
                    onChange={(e) => setNicOrPassport(toUpperEnglish(e.target.value))}
                    placeholder={ui.nicPlaceholder}
                    className={`w-full px-3.5 py-2.5 text-sm font-mono font-semibold border border-naita-border rounded-xl focus:border-naita-maroon focus:outline-none ${
                      lang === 'en' ? 'uppercase' : ''
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-naita-ink mb-1.5">{ui.genderLabel}</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className={`w-full px-3.5 py-2.5 text-sm font-semibold border border-naita-border rounded-xl bg-white focus:border-naita-maroon focus:outline-none ${
                      lang === 'en' ? 'uppercase' : ''
                    }`}
                  >
                    {ui.genderOptions.map((opt: any) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Step 7: Educational Qualifications */}
          {step === 7 && (
            <div className="space-y-4">
              <h2 className="text-lg sm:text-xl font-extrabold text-naita-ink">{ui.step7Title}</h2>
              <div>
                <label className="block text-xs font-bold text-naita-ink mb-1.5">{ui.highestEdLabel}</label>
                <select
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value)}
                  className={`w-full px-3.5 py-2.5 text-sm font-semibold border border-naita-border rounded-xl bg-white focus:border-naita-maroon focus:outline-none ${
                    lang === 'en' ? 'uppercase' : ''
                  }`}
                >
                  {ui.educationOptions.map((opt: any) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              {educationLevel.includes('O/L') || educationLevel.includes('A/L') ? (
                <div>
                  <label className="block text-xs font-bold text-naita-ink mb-1.5">{ui.olLabel}</label>
                  <input
                    type="text"
                    value={olResults}
                    onChange={(e) => setOlResults(toUpperEnglish(e.target.value))}
                    placeholder={ui.olPlaceholder}
                    className={`w-full px-3.5 py-2.5 text-sm font-semibold border border-naita-border rounded-xl focus:border-naita-maroon focus:outline-none ${
                      lang === 'en' ? 'uppercase' : ''
                    }`}
                  />
                </div>
              ) : null}
              {educationLevel.includes('A/L') && (
                <div>
                  <label className="block text-xs font-bold text-naita-ink mb-1.5">{ui.alLabel}</label>
                  <input
                    type="text"
                    value={alResults}
                    onChange={(e) => setAlResults(toUpperEnglish(e.target.value))}
                    placeholder={ui.alPlaceholder}
                    className={`w-full px-3.5 py-2.5 text-sm font-semibold border border-naita-border rounded-xl focus:border-naita-maroon focus:outline-none ${
                      lang === 'en' ? 'uppercase' : ''
                    }`}
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-naita-ink mb-1.5">{ui.expLabel}</label>
                <textarea
                  rows={3}
                  value={relevantExperience}
                  onChange={(e) => setRelevantExperience(toUpperEnglish(e.target.value))}
                  placeholder={ui.expPlaceholder}
                  className={`w-full px-3.5 py-2.5 text-sm font-semibold border border-naita-border rounded-xl focus:border-naita-maroon focus:outline-none ${
                    lang === 'en' ? 'uppercase' : ''
                  }`}
                />
              </div>
            </div>
          )}

          {/* Step 8: Contact Details */}
          {step === 8 && (
            <div className="space-y-4">
              <h2 className="text-lg sm:text-xl font-extrabold text-naita-ink">{ui.step8Title}</h2>
              <div>
                <label className="block text-xs font-bold text-naita-ink mb-1.5">{ui.addressLabel}</label>
                <textarea
                  rows={2}
                  required
                  value={permanentAddress}
                  onChange={(e) => setPermanentAddress(toUpperEnglish(e.target.value))}
                  placeholder={ui.addressPlaceholder}
                  className={`w-full px-3.5 py-2.5 text-sm font-semibold border border-naita-border rounded-xl focus:border-naita-maroon focus:outline-none ${
                    lang === 'en' ? 'uppercase' : ''
                  }`}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-naita-ink mb-1.5">{ui.mobileLabel}</label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder={ui.mobilePlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm font-semibold border border-naita-border rounded-xl focus:border-naita-maroon focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-naita-ink mb-1.5">{ui.emailLabel}</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="applicant@example.com"
                    className="w-full px-3.5 py-2.5 text-sm font-semibold border border-naita-border rounded-xl focus:border-naita-maroon focus:outline-none normal-case"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-naita-ink mb-1.5">{ui.additionalLabel}</label>
                <input
                  type="text"
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(toUpperEnglish(e.target.value))}
                  placeholder={ui.additionalPlaceholder}
                  className={`w-full px-3.5 py-2.5 text-sm font-semibold border border-naita-border rounded-xl focus:border-naita-maroon focus:outline-none ${
                    lang === 'en' ? 'uppercase' : ''
                  }`}
                />
              </div>
            </div>
          )}

          {/* Step 9: Upload Supporting Documents */}
          {step === 9 && (
            <div className="space-y-4">
              <h2 className="text-lg sm:text-xl font-extrabold text-naita-ink">{ui.step9Title}</h2>
              <p className="text-xs sm:text-sm text-naita-muted">{ui.step9Desc}</p>
              <label className="block border-2 border-dashed border-naita-border hover:border-naita-maroon rounded-2xl p-8 text-center cursor-pointer bg-naita-surface hover:bg-naita-maroon-tint/20 transition">
                <FileUp className="w-9 h-9 text-naita-maroon mx-auto mb-2" />
                <p className="text-sm font-bold text-naita-ink">{ui.uploadClick}</p>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 5))}
                  className="hidden"
                />
              </label>
              {files.length > 0 && (
                <ul className="space-y-2 text-xs">
                  {files.map((f, i) => (
                    <li
                      key={i}
                      className="p-3 rounded-xl bg-naita-surface border border-naita-border flex items-center justify-between gap-2"
                    >
                      <span className="font-bold truncate">{toUpperEnglish(f.name)}</span>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-naita-muted">{(f.size / 1024).toFixed(1)} KB</span>
                        <button
                          type="button"
                          onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                          className="p-1 rounded-lg text-red-700 hover:bg-red-50 cursor-pointer"
                          title={ui.removeFile}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Step 10: Review & Privacy Consent */}
          {step === 10 && (
            <div className="space-y-5">
              <h2 className="text-lg sm:text-xl font-extrabold text-naita-ink flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-naita-maroon" />
                <span>{ui.step10Title}</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-naita-surface border border-naita-border text-xs">
                <div>
                  <span className="text-naita-muted">{ui.revCourse}</span>{' '}
                  <strong>{selectedCourseLoc ? formatDisplay(selectedCourseLoc.title) : ''}</strong>
                </div>
                <div>
                  <span className="text-naita-muted">{ui.revDistrict}</span>{' '}
                  <strong>
                    {localizeDistrictName(selectedDistrict, lang)} — {formatDisplay(selectedInstitution?.name || '')}
                  </strong>
                </div>
                <div>
                  <span className="text-naita-muted">{ui.revName}</span>{' '}
                  <strong>{toUpperEnglish(fullName)}</strong>
                </div>
                <div>
                  <span className="text-naita-muted">{ui.revDob}</span> <strong>{dateOfBirth}</strong>
                </div>
                <div>
                  <span className="text-naita-muted">{ui.revContact}</span>{' '}
                  <strong>
                    {mobile} / <span className="normal-case">{email.trim().toLowerCase()}</span>
                  </strong>
                </div>
                <div>
                  <span className="text-naita-muted">{ui.revQual}</span>{' '}
                  <strong>
                    {ui.educationOptions.find((o: any) => o.value === educationLevel)?.label || formatDisplay(educationLevel)}
                  </strong>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
                <strong>{ui.noFeeNoticeTitle}</strong> {ui.noFeeNoticeBody}
              </div>

              <label className="flex items-start gap-3 text-xs sm:text-sm text-naita-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacyAccepted}
                  onChange={(e) => setPrivacyAccepted(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-naita-maroon"
                />
                <span>
                  {ui.privacyText}{' '}
                  <Link to="/privacy-policy" className="text-naita-maroon underline font-bold" target="_blank">
                    {ui.readPrivacy}
                  </Link>
                </span>
              </label>
            </div>
          )}

          {/* Wizard Navigation Footer */}
          <div className="mt-8 pt-5 border-t border-naita-border flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setError('');
                setStep((s) => Math.max(1, s - 1));
              }}
              disabled={step === 1}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-naita-border text-xs sm:text-sm font-bold text-naita-ink disabled:opacity-40 cursor-pointer hover:bg-stone-50"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{ui.prevBtn}</span>
            </button>

            {step < 10 ? (
              <button
                type="button"
                onClick={nextStep}
                className="btn-shimmer inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-gradient-to-r from-naita-maroon to-rose-700 text-white text-xs sm:text-sm font-extrabold transition cursor-pointer shadow"
              >
                <span>{ui.nextBtn}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="btn-shimmer inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-700 to-teal-700 text-white text-xs sm:text-sm font-extrabold transition disabled:opacity-60 cursor-pointer shadow"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{submitting ? ui.submittingBtn : ui.submitBtn}</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </Layout>
  );
};
