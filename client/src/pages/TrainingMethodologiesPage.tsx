import React from 'react';
import { Link } from 'react-router-dom';
import { Award, Building2, CheckCircle2, Factory, Layers, Users, ArrowRight, Wrench } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { SeoHead } from '../components/layout/SeoHead';
import { useLanguage } from '../i18n/LanguageContext';

interface Methodology {
  id: string;
  title: string;
  badge: string;
  meaning: string;
  howItWorks: string;
  eligibility: string;
  structure: string;
  practical: string;
  industry: string;
  assessment: string;
  certification: string;
  benefits: string;
}

const METHODOLOGIES: Methodology[] = [
  {
    id: 'ebt',
    title: 'Enterprise-Based Apprenticeship Training (EBT)',
    badge: 'Flagship Dual System',
    meaning: 'NAITA’s core dual training model where apprentices acquire practical competencies directly inside approved private or public sector enterprises while receiving related theoretical instruction.',
    howItWorks: 'Apprentices enter a formal tri-partite training contract overseen by NAITA District Offices between the apprentice, the enterprise, and NAITA.',
    eligibility: 'Sri Lankan youth meeting trade-specific educational qualifications (typically Grade 8, G.C.E. O/L, or A/L depending on the occupation).',
    structure: 'Combines structured workplace rotation (On-the-Job Training) with institutional block release or weekend theoretical classes.',
    practical: 'Supervised daily by experienced industry craftspeople and monitored periodically by NAITA Training Officers.',
    industry: 'Over thousands of partner workshops, factories, hotels, garages, and engineering enterprises participate island-wide.',
    assessment: 'Continuous workplace logbook evaluation followed by competency-based assessment under TVEC/NAITA standards.',
    certification: 'National Vocational Qualification (NVQ Level 3 / Level 4) or NAITA National Apprenticeship Certificate.',
    benefits: 'Real workplace readiness, monthly apprentice allowance where applicable, and strong post-training job retention.',
  },
  {
    id: 'clat',
    title: 'Craft Level Apprenticeship Training (CLAT)',
    badge: 'NITAC Standards',
    meaning: 'Structured craft-level training established by formal agreement between an industry employer and an apprentice in accordance with National Training and Industrial Advisory Committee (NITAC) guidelines.',
    howItWorks: 'Training standards prepared for each industrial sector by NITAC guide the apprentice through progressive occupational competencies.',
    eligibility: 'School leavers and youth aged 16+ meeting trade entry requirements.',
    structure: 'Typically 1 to 4 years depending on the complexity of the craft trade.',
    practical: 'Executed at approved host establishments with scheduled theoretical reinforcement.',
    industry: 'Guided directly by industry specialists sitting on sector NITAC advisory panels.',
    assessment: 'Trade-specific practical and theoretical assessments conducted at training completion.',
    certification: 'NAITA Craft Level Apprenticeship Certificate / aligned NVQ accreditation.',
    benefits: 'Deep mastery of traditional and modern industrial crafts recognized nationwide.',
  },
  {
    id: 'nvq',
    title: 'National Vocational Qualification (NVQ) Framework Programmes',
    badge: '51+ Accredited Trades',
    meaning: 'Competency-Based Training (CBT) aligned with Sri Lanka’s national NVQ framework (introduced across 51 trades since 2016 and continuously expanded) ensuring international comparability.',
    howItWorks: 'Learners progress through clearly defined Competency Standards rather than time-only attendance, verified by TVEC-certified assessors.',
    eligibility: 'Open to youth and trainees who meet the respective NVQ Level 3 or Level 4 entry criteria.',
    structure: 'Modular competency units covering core technical tasks, workplace safety, and soft skills.',
    practical: 'Delivered through National Institutes or accredited OJT workplaces with mandatory practical logbooks.',
    industry: 'Competency standards are co-developed with industry bodies to match current labour market technologies.',
    assessment: 'Independent assessment by TVEC-certified evaluators combining practical demonstrations and oral/written checks.',
    certification: 'Nationally and internationally recognized NVQ Certificate (Levels 1–4, plus pathways to Level 5/6 Diploma via UNIVOTEC/Colleges of Technology).',
    benefits: 'Supports academic progression to higher vocational diplomas and enhances credibility for local and overseas employment.',
  },
  {
    id: 'sat',
    title: 'Situational Apprenticeship Training (SAT)',
    badge: 'Regional Demand Focus',
    meaning: 'Flexible apprenticeship model referring trainees to enterprises aligned with specific regional or emerging industry needs in each district.',
    howItWorks: 'Training standards are collaboratively formulated by the host establishment and NAITA to address specialized local occupational shortages.',
    eligibility: 'Local youth registered through NAITA District Offices matching employer screening criteria.',
    structure: 'Tailored duration determined by the collaborative training syllabus.',
    practical: '100% contextualized practical training inside the regional enterprise.',
    industry: 'Direct co-design of training competencies with local employers.',
    assessment: 'Joint institutional and NAITA monitoring culminating in competency evaluation.',
    certification: 'NAITA Certificate of Competence / Trade Recognition.',
    benefits: 'Rapid alignment to regional employment opportunities without relocating away from home districts.',
  },
  {
    id: 'vlat',
    title: 'Village-Level Apprenticeship Training (VLAT)',
    badge: 'Community Empowerment',
    meaning: 'Accessible community-based vocational training connecting rural youth with skilled master craftspeople and local workshops in their own villages.',
    howItWorks: 'NAITA District Officers identify qualified local artisans and formalizes supervised apprenticeship placements near the trainee’s residence.',
    eligibility: 'Rural and regional youth seeking accessible entry into practical trades.',
    structure: 'Flexible 6 to 18 month trade-specific training schedules.',
    practical: 'Daily hands-on mentoring by master craftspeople in carpentry, masonry, tailoring, agriculture, and rural trades.',
    industry: 'Supports micro, small, and medium enterprises (MSMEs) in rural economies.',
    assessment: 'Periodic field supervision by NAITA officers and final trade testing.',
    certification: 'NAITA Apprenticeship / Trade Certification.',
    benefits: 'Reduces travel barriers, preserves traditional livelihoods, and fosters rural entrepreneurship.',
  },
  {
    id: 'ibt-ojt',
    title: 'Institution-Based (IBT), Industry-Based & On-the-Job Training (OJT)',
    badge: 'Dual Hybrid Delivery',
    meaning: 'Specialized full-time technical instruction at NAITA National Institutes (AETI, IETI, IET, INHT) paired with structured industrial On-the-Job Training (OJT) and in-plant placements.',
    howItWorks: 'Students complete intensive workshop and laboratory training inside NAITA institutes (e.g., 12 months institutional + 6–24 months OJT in major engineering corporations).',
    eligibility: 'G.C.E. O/L or A/L qualified applicants selected via competitive aptitude testing and interviews.',
    structure: 'Multi-phase curriculum integrating classroom engineering theory, workshop labs, and supervised corporate OJT.',
    practical: 'Modern automotive bays, CNC/welding labs, electrical testing benches, and hospital/hotel placements.',
    industry: 'Strong employer partnerships including leading automotive, manufacturing, hospitality, and healthcare providers.',
    assessment: 'Semester examinations, workshop practicals, OJT employer reports, and final NVQ assessment.',
    certification: 'NVQ Level 4 National Craft / Technician Certificate.',
    benefits: 'Highest industry prestige and pathways into supervisory, technical, and higher engineering education.',
  },
];

export const TrainingMethodologiesPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <Layout breadcrumbs={[{ label: t('nav.training') }]}>
      <SeoHead
        title="Training & Apprenticeship Methodologies — NAITA Sri Lanka"
        description="Explore NAITA's official training systems: Enterprise-Based Apprenticeship, Craft Level, NVQ, Situational, Village-Level, Institution-Based and OJT programmes."
        canonicalPath="/training"
      />

      <section className="bg-naita-maroon text-white py-14">
        <div className="max-w-7xl mx-auto px-4">
          <span className="inline-block px-3 py-1 rounded bg-naita-gold text-naita-ink text-xs font-bold mb-3">
            DUAL TRAINING ARCHITECTURE
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-3">
            Training & Apprenticeship Methodologies
          </h1>
          <p className="text-base text-white/90 max-w-3xl">
            NAITA combines Sri Lanka’s national competency standards with authentic industry workplaces so trainees graduate with verified practical mastery.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/courses" className="px-5 py-2.5 rounded-lg bg-naita-gold text-naita-ink text-sm font-bold hover:bg-amber-400 transition">
              Browse Training Courses
            </Link>
            <Link to="/rpl" className="px-5 py-2.5 rounded-lg bg-white/10 border border-white/25 text-white text-sm font-semibold hover:bg-white/20 transition">
              Explore NVQ-RPL & Trade Tests
            </Link>
          </div>
        </div>
      </section>

      {/* Dual Training Process Flow Diagram */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="bg-white border border-naita-border rounded-2xl p-6 sm:p-8 mb-12">
          <h2 className="text-xl font-bold text-naita-ink mb-2">How the NAITA Apprenticeship Lifecycle Works</h2>
          <p className="text-sm text-naita-muted mb-6">
            From online registration to TVEC-accredited NVQ certification and career placement
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              [Users, '1. Registration & Selection', 'Apply online or at a District Office; attend aptitude screening & interview.'],
              [Building2, '2. Institutional Foundation', 'Learn core theory, safety, and tool fundamentals at NAITA centres.'],
              [Factory, '3. Industrial OJT Placement', 'Gain paid or supervised hands-on experience inside partner enterprises.'],
              [Wrench, '4. Monitoring & Logbooks', 'NAITA Training Officers track workplace competency completion.'],
              [Award, '5. NVQ / Trade Assessment', 'Certified evaluators issue nationally & globally recognized certificates.'],
            ].map(([IconComp, stepTitle, stepDesc]: any, i) => (
              <div key={i} className="p-4 rounded-xl bg-naita-surface border border-naita-border flex flex-col">
                <div className="w-10 h-10 rounded-lg bg-naita-maroon-tint text-naita-maroon flex items-center justify-center mb-3">
                  <IconComp className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-naita-ink mb-1">{stepTitle}</h3>
                <p className="text-xs text-naita-muted leading-relaxed">{stepDesc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Methodologies */}
        <div className="space-y-8">
          {METHODOLOGIES.map((m) => (
            <article key={m.id} id={m.id} className="bg-white border border-naita-border rounded-2xl p-6 sm:p-8 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-4 border-b border-naita-border">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded bg-naita-maroon-tint text-naita-maroon text-xs font-bold mb-1">
                    {m.badge}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-naita-ink">{m.title}</h2>
                </div>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-naita-maroon text-white text-xs font-semibold hover:bg-naita-maroon-dark transition"
                >
                  <span>Apply Under This Scheme</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sm">
                <div>
                  <p className="font-bold text-naita-ink mb-1 flex items-center gap-1.5"><Layers className="w-4 h-4 text-naita-maroon" /> What It Means</p>
                  <p className="text-naita-muted leading-relaxed">{m.meaning}</p>
                </div>
                <div>
                  <p className="font-bold text-naita-ink mb-1">How It Works</p>
                  <p className="text-naita-muted leading-relaxed">{m.howItWorks}</p>
                </div>
                <div>
                  <p className="font-bold text-naita-ink mb-1">Who Can Participate</p>
                  <p className="text-naita-muted leading-relaxed">{m.eligibility}</p>
                </div>
                <div>
                  <p className="font-bold text-naita-ink mb-1">Training Structure</p>
                  <p className="text-naita-muted leading-relaxed">{m.structure}</p>
                </div>
                <div>
                  <p className="font-bold text-naita-ink mb-1">Practical Training & Industry Role</p>
                  <p className="text-naita-muted leading-relaxed">{m.practical} {m.industry}</p>
                </div>
                <div>
                  <p className="font-bold text-naita-ink mb-1 flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-700" /> Assessment, Certification & Benefits</p>
                  <p className="text-naita-muted leading-relaxed">{m.assessment} <strong>Certification:</strong> {m.certification}. {m.benefits}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </Layout>
  );
};
