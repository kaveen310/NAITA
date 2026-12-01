import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, Award, ArrowRight, AlertCircle, GraduationCap, GitCompare, Bookmark } from 'lucide-react';
import { Course } from '../../types';
import { useLanguage } from '../../i18n/LanguageContext';
import { useSavedCourses } from '../../context/SavedCoursesContext';
import { getSectorVisual } from './SectorTheme';
import {
  getLocalizedCourse,
  localizeCourseRequirements,
  localizeDistricts,
  localizeDuration,
  localizeNvqLevel,
} from '../../i18n/contentTranslations';

interface CourseCardProps {
  course: Course;
  isCompared?: boolean;
  onToggleCompare?: (course: Course) => void;
}

export function formatNvqBadge(nvq: string): string {
  return localizeNvqLevel(nvq, 'en');
}

export const CourseCard: React.FC<CourseCardProps> = ({ course, isCompared, onToggleCompare }) => {
  const { lang, t } = useLanguage();
  const { isSaved, toggleSaved } = useSavedCourses();
  const saved = isSaved(course.id);
  const loc = getLocalizedCourse(course, lang);
  const visual = getSectorVisual(course.category_name || course.category_id);
  const SectorIcon = visual.icon;
  const localizedReqs = localizeCourseRequirements(course.requirements || [], lang);
  const firstReq = localizedReqs[0] || '';
  const localizedDuration = localizeDuration(course.duration_display, lang);
  const localizedDistricts = localizeDistricts(course.available_districts || [], lang);

  return (
    <article className={`institutional-card overflow-hidden flex flex-col h-full group relative ${visual.glowHover}`}>
      <div className={`h-2 w-full bg-gradient-to-r ${visual.topBorder}`} />
      <div className="pointer-events-none absolute -inset-px rounded-[1.15rem] opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-naita-gold/15 via-transparent to-naita-blue/15 z-0" />

      <div className="relative h-44 bg-stone-200 overflow-hidden z-10">
        <img
          src={course.thumbnail || '/naita-assets/Training1.jpg'}
          alt={loc.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = '/naita-assets/Training1.jpg';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15 pointer-events-none" />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-naita-maroon text-white shadow-sm">
            {localizeNvqLevel(course.nvq_level, lang)}
          </span>
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-sm ${
              course.application_open ? 'bg-emerald-600 text-white' : 'bg-stone-700 text-white'
            }`}
          >
            {course.application_open ? t('course.open') : t('course.closed')}
          </span>
        </div>

        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleSaved(course.id)}
            title={saved ? 'Remove from saved courses' : 'Save course to shortlist'}
            aria-label={saved ? 'Remove from saved courses' : 'Save course to shortlist'}
            className={`p-1.5 rounded-full shadow transition ${
              saved ? 'bg-rose-600 text-white' : 'bg-black/55 text-white hover:bg-black/80'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
          </button>
          {onToggleCompare && (
            <button
              type="button"
              onClick={() => onToggleCompare(course)}
              title="Compare course"
              className={`p-1.5 rounded-full text-[11px] font-bold shadow transition ${
                isCompared
                  ? 'bg-naita-gold text-naita-ink'
                  : 'bg-black/55 text-white hover:bg-black/80'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {course.code && (
          <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-sm text-white text-[10px] font-mono">
            {course.code}
          </span>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-1.5 mb-2">
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${visual.badgeBg} ${visual.badgeText}`}>
            <SectorIcon className="w-3 h-3 shrink-0" />
            <span className="line-clamp-1">{loc.sector}</span>
          </span>
        </div>

        <h3 className="text-base font-bold text-naita-ink mb-2 line-clamp-2 leading-snug">
          <Link to={`/courses/${course.id}`} className="hover:text-naita-maroon transition-colors">
            {loc.title}
          </Link>
        </h3>

        <div className="space-y-1.5 text-xs text-naita-muted mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-naita-maroon shrink-0" />
            <span>
              <strong>{t('course.duration')}:</strong> {localizedDuration}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-naita-blue shrink-0" />
            <span className="line-clamp-1">
              <strong>{t('course.locations')}:</strong>{' '}
              {localizedDistricts.join(', ')}
            </span>
          </div>
          {firstReq && (
            <div className="flex items-start gap-2">
              <GraduationCap className="w-3.5 h-3.5 text-naita-gold-dark shrink-0 mt-0.5" />
              <span className="line-clamp-1">{firstReq}</span>
            </div>
          )}
          <div className="flex items-start gap-2">
            {course.fee_verified ? (
              <>
                <Award className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                <span className="font-semibold text-emerald-900">
                  {lang === 'si' ? 'ගාස්තුව:' : lang === 'ta' ? 'கட்டணம்:' : 'Tuition:'} {course.fee_display}
                </span>
              </>
            ) : (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span className="text-amber-900">
                  {lang === 'si'
                    ? `ගාස්තු යාවත්කාලීන වේ • ලියාපදිංචි: ${course.registration_fee_display || 'විමසන්න'}`
                    : lang === 'ta'
                    ? `கட்டணம் புதுப்பிக்கப்படுகிறது • பதிவு: ${course.registration_fee_display || 'தொடர்பு கொள்க'}`
                    : `Fee updating • Reg: ${course.registration_fee_display || 'Contact centre'}`}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="mt-auto pt-3 border-t border-naita-border flex items-center gap-2">
          <Link
            to={`/courses/${course.id}`}
            className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-naita-border text-xs font-semibold text-naita-ink hover:border-naita-maroon hover:text-naita-maroon hover:bg-naita-maroon-tint/40 transition-all duration-200"
          >
            <span>{t('course.viewDetails')}</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
          {course.application_open && (
            <Link
              to={`/register?courseId=${course.id}`}
              className="btn-shimmer flex-1 inline-flex items-center justify-center px-3 py-2 rounded-lg bg-gradient-to-r from-naita-maroon to-naita-maroon-light text-white text-xs font-bold"
            >
              {t('course.applyOnline')}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
};
