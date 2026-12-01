import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Printer, Clock } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { SocialIcons } from '../common/SocialIcons';
import { api } from '../../services/api';

export const Footer: React.FC = () => {
  const { t } = useLanguage();
  const [contact, setContact] = useState({
    address: 'No. 971, Sri Jayewardenepura Mawatha, Welikada, Rajagiriya, Sri Lanka.',
    telephone: '011 288 8782',
    telephone_alt: '011 288 8785',
    fax: '011 288 8783',
    email: 'info@naita.gov.lk',
    working_hours: 'WEEKDAYS: 8:30 AM – 4:15 PM',
  });

  useEffect(() => {
    api
      .getHome()
      .then((d) => {
        if (d?.settings?.contact_info) {
          setContact((prev) => ({ ...prev, ...d.settings.contact_info }));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="bg-[#181514] text-stone-300 border-t-4 border-naita-maroon mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Institutional Identity */}
          <div>
            <div className="bg-white inline-block p-3 rounded-xl mb-4 shadow-sm">
              <img
                src="/naita-assets/images/naita-logo.png"
                alt="NAITA Official Logo"
                className="h-10 w-auto object-contain"
              />
            </div>
            <p className="text-sm text-stone-400 leading-relaxed mb-4">
              {t('footer.about')}
            </p>
            <SocialIcons size="sm" />
          </div>

          {/* Institutional Links (Capitalized) */}
          <div>
            <h3 className="text-white font-extrabold text-xs uppercase tracking-widest mb-4 border-b border-stone-700 pb-2">
              {t('footer.quickLinks')}
            </h3>
            <ul className="space-y-2.5 text-xs font-bold uppercase tracking-wider">
              <li><Link to="/about" className="hover:text-naita-gold transition">{t('nav.aboutOverview')}</Link></li>
              <li><Link to="/board-of-management" className="hover:text-naita-gold transition">{t('nav.board')}</Link></li>
              <li><Link to="/management" className="hover:text-naita-gold transition">{t('nav.management')}</Link></li>
              <li><Link to="/institutions" className="hover:text-naita-gold transition">{t('nav.institutions')}</Link></li>
              <li><Link to="/news" className="hover:text-naita-gold transition">{t('nav.news')}</Link></li>
              <li><Link to="/downloads" className="hover:text-naita-gold transition">{t('nav.downloads')}</Link></li>
            </ul>
          </div>

          {/* Training & Services (Capitalized) */}
          <div>
            <h3 className="text-white font-extrabold text-xs uppercase tracking-widest mb-4 border-b border-stone-700 pb-2">
              {t('footer.services')}
            </h3>
            <ul className="space-y-2.5 text-xs font-bold uppercase tracking-wider">
              <li><Link to="/courses" className="hover:text-naita-gold transition">{t('nav.courses')}</Link></li>
              <li><Link to="/training" className="hover:text-naita-gold transition">{t('nav.training')}</Link></li>
              <li><Link to="/rpl" className="hover:text-naita-gold transition">{t('nav.rpl')}</Link></li>
              <li><Link to="/register" className="hover:text-naita-gold transition">{t('nav.register')}</Link></li>
              <li><Link to="/application-status" className="hover:text-naita-gold transition">{t('nav.trackStatus')}</Link></li>
              <li><Link to="/careers" className="hover:text-naita-gold transition">{t('nav.careers')}</Link></li>
              <li><Link to="/certificate-validation" className="hover:text-naita-gold transition">{t('nav.certValidation')}</Link></li>
            </ul>
          </div>

          {/* Head Office Contact */}
          <div>
            <h3 className="text-white font-extrabold text-xs uppercase tracking-widest mb-4 border-b border-stone-700 pb-2">
              {t('footer.contact')}
            </h3>
            <ul className="space-y-3 text-xs uppercase tracking-wide">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-naita-gold shrink-0 mt-0.5" />
                <span>{contact.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-naita-gold shrink-0" />
                <a href={`tel:${contact.telephone.replace(/\s+/g, '')}`} className="hover:text-naita-gold font-bold transition">
                  {contact.telephone}{contact.telephone_alt ? ` / ${contact.telephone_alt}` : ''}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Printer className="w-4 h-4 text-naita-gold shrink-0" />
                <span>{contact.fax} (FAX)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-naita-gold shrink-0" />
                <a href={`mailto:${contact.email}`} className="hover:text-naita-gold font-bold transition">{contact.email.toUpperCase()}</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-naita-gold shrink-0" />
                <span>{contact.working_hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-stone-800 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] uppercase tracking-wider text-stone-400">
          <p>{t('footer.rights')}</p>
          <div className="flex flex-wrap items-center gap-4 font-bold">
            <Link to="/rti" className="hover:text-naita-gold transition">{t('nav.rti')}</Link>
            <Link to="/privacy-policy" className="hover:text-naita-gold transition">{t('footer.privacy')}</Link>
            <Link to="/terms-of-use" className="hover:text-naita-gold transition">{t('footer.terms')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
