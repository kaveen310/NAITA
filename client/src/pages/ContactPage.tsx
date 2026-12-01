import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone, Printer, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { api } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';

export const ContactPage: React.FC = () => {
  const { t } = useLanguage();
  const [departments, setDepartments] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [contactInfo, setContactInfo] = useState({
    organization: 'National Apprentice and Industrial Training Authority',
    address: 'No. 971, Sri Jayewardenepura Mawatha, Welikada, Rajagiriya, Sri Lanka.',
    telephone: '011 288 8782',
    telephone_alt: '011 288 8785',
    fax: '011 288 8783',
    email: 'info@naita.gov.lk',
    working_hours: 'Weekdays: 8:30 AM - 4:15 PM (Closed on Weekends & Public Holidays)',
  });

  const [inquiryType, setInquiryType] = useState('General Inquiry');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [ticketId, setTicketId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.getGovernance().then((g) => setDepartments(g.departments)).catch(console.error);
    api.getInstitutions().then((i) => setDistricts(i.districts)).catch(console.error);
    api
      .getHome()
      .then((h) => {
        if (h?.settings?.contact_info) {
          setContactInfo((prev) => ({ ...prev, ...h.settings.contact_info }));
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.submitContactInquiry({
        inquiryType,
        fullName,
        email,
        phone,
        district,
        subject,
        message,
      });
      setTicketId(res.ticketId);
      setFullName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err: any) {
      setError(err.message || 'Unable to submit inquiry.');
    }
  };

  return (
    <Layout breadcrumbs={[{ label: t('nav.contact') }]}>
      <SeoHead
        title="Contact Us — NAITA Head Office & Departmental Directory"
        description="Contact NAITA Head Office at Welikada, Rajagiriya (011 288 8782 / info@naita.gov.lk), view working hours, departmental contacts, and submit training inquiries."
        canonicalPath="/contact"
      />

      <section className="bg-gradient-to-r from-naita-maroon via-naita-maroon-dark to-[#00558B] text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-2">{t('contact.title')}</h1>
          <p className="text-sm sm:text-base text-white/90 max-w-3xl">{t('contact.subtitle')}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
        {/* Head Office Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="institutional-card p-6">
            <MapPin className="w-7 h-7 text-naita-maroon mb-3" />
            <h2 className="text-lg font-bold text-naita-ink mb-2">Head Office Address</h2>
            <p className="text-sm text-naita-muted leading-relaxed">
              {contactInfo.organization}<br />
              {contactInfo.address}
            </p>
          </div>
          <div className="institutional-card p-6">
            <Phone className="w-7 h-7 text-naita-maroon mb-3" />
            <h2 className="text-lg font-bold text-naita-ink mb-2">Official Contact Channels</h2>
            <div className="space-y-2 text-sm text-naita-muted">
              <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-naita-maroon" /> <span>{contactInfo.telephone}{contactInfo.telephone_alt ? ` / ${contactInfo.telephone_alt}` : ''}</span></p>
              <p className="flex items-center gap-2"><Printer className="w-4 h-4 text-naita-maroon" /> <span>{contactInfo.fax} (Fax)</span></p>
              <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-naita-maroon" /> <a href={`mailto:${contactInfo.email}`} className="hover:underline">{contactInfo.email}</a></p>
            </div>
          </div>
          <div className="institutional-card p-6">
            <Clock className="w-7 h-7 text-naita-maroon mb-3" />
            <h2 className="text-lg font-bold text-naita-ink mb-2">Official Working Hours</h2>
            <div className="space-y-1.5 text-sm text-naita-muted">
              <p>{contactInfo.working_hours}</p>
            </div>
          </div>
        </div>

        {/* Map & Inquiry Form */}
        <div id="inquiry" className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-6">
            <div className="bg-white border border-naita-border rounded-2xl p-5">
              <h2 className="text-lg font-bold text-naita-ink mb-3">NAITA Head Office Location Map</h2>
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.8614470002162!2d79.8973663747569!3d6.907166393092213!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae259f3ab3fa7d5%3A0xc3409952860d743c!2sNational%20Apprentice%20and%20Industrial%20Training%20Authority!5e0!3m2!1sen!2slk!4v1759455951437!5m2!1sen!2slk"
                title="NAITA Head Office Map"
                className="w-full h-72 rounded-xl border border-naita-border"
                loading="lazy"
              />
            </div>

            <div className="bg-white border border-naita-border rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-naita-ink">Departmental Directory</h2>
                <Link to="/institutions" className="text-xs font-bold text-naita-maroon hover:underline">
                  District Offices →
                </Link>
              </div>
              <div className="space-y-2.5 text-xs">
                {departments.map((d) => (
                  <div key={d.id} className="p-3 rounded-lg bg-naita-surface border border-naita-border flex flex-wrap justify-between gap-2">
                    <div>
                      <p className="font-bold text-naita-ink">{d.name}</p>
                      <p className="text-naita-muted">{d.head_role}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-naita-maroon">{d.email}</p>
                      <p className="text-naita-muted">{d.phone}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="bg-white border border-naita-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-xl font-bold text-naita-ink">Submit an Inquiry or Support Request</h2>
            <p className="text-xs text-naita-muted">
              Select the appropriate inquiry category so your message routes directly to the relevant NAITA support desk.
            </p>

            {ticketId && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Your inquiry has been logged! Ticket Reference: <strong>{ticketId}</strong></span>
              </div>
            )}
            {error && (
              <div className="p-3 rounded-lg bg-red-50 text-xs text-red-900 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold mb-1">Inquiry Type *</label>
              <select
                value={inquiryType}
                onChange={(e) => setInquiryType(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-naita-border rounded-lg bg-white"
              >
                <option value="General Inquiry">General Inquiry</option>
                <option value="Training Inquiry">Training-Related Inquiry</option>
                <option value="Registration Support">Course Registration Support</option>
                <option value="Public Feedback / Complaint">Public Feedback / Complaint</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Full Name *</label>
                <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 text-sm border border-naita-border rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Email Address *</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 text-sm border border-naita-border rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Telephone / Mobile</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 text-sm border border-naita-border rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">District (Optional)</label>
                <select value={district} onChange={(e) => setDistrict(e.target.value)} className="w-full px-3 py-2 text-sm border border-naita-border rounded-lg bg-white">
                  <option value="">Select District</option>
                  {districts.map((d) => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Subject *</label>
              <input required value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full px-3 py-2 text-sm border border-naita-border rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Message *</label>
              <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-3 py-2 text-sm border border-naita-border rounded-lg" />
            </div>

            <button type="submit" className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-naita-maroon hover:bg-naita-maroon-dark text-white text-sm font-bold transition">
              <Send className="w-4 h-4" />
              <span>Submit Inquiry</span>
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
};
