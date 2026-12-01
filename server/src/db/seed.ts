import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { getDb } from './database.js';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DISTRICT_COORDS: Record<string, [number, number]> = {
  Colombo: [6.9271, 79.8612],
  Gampaha: [7.084, 80.0098],
  Kalutara: [6.5854, 79.9607],
  Kandy: [7.2906, 80.6337],
  Matale: [7.4675, 80.6234],
  'Nuwara Eliya': [6.9497, 80.7891],
  Galle: [6.0535, 80.221],
  Matara: [5.9549, 80.555],
  Hambantota: [6.1241, 81.1185],
  Jaffna: [9.6615, 80.0255],
  Kilinochchi: [9.3803, 80.377],
  Mannar: [8.981, 79.9044],
  Vavuniya: [8.7542, 80.4982],
  Mullaitivu: [9.2671, 80.8142],
  Batticaloa: [7.717, 81.7],
  Ampara: [7.2975, 81.682],
  Trincomalee: [8.5874, 81.2152],
  Kurunegala: [7.4863, 80.3623],
  Puttalam: [8.0362, 79.8283],
  Anuradhapura: [8.3114, 80.4037],
  Polonnaruwa: [7.9403, 81.0188],
  Badulla: [6.9934, 81.055],
  Monaragala: [6.8728, 81.3507],
  Ratnapura: [6.6828, 80.3992],
  Kegalle: [7.2513, 80.3464],
};

const ROLES_DEF = [
  {
    id: 'super_admin',
    name: 'Super Administrator',
    description: 'Full institutional platform governance, user & role control, settings, and audit inspection.',
    permissions: ['*'],
  },
  {
    id: 'website_admin',
    name: 'Website Administrator',
    description: 'Manages all website content, courses, institutions, applications, and settings.',
    permissions: ['courses:*', 'institutions:*', 'applications:*', 'profiles:*', 'news:*', 'downloads:*', 'careers:*', 'settings:write', 'translations:write', 'audit:read'],
  },
  {
    id: 'content_editor',
    name: 'Content Editor',
    description: 'Edits institutional pages, FAQs, downloads, testimonials, partners, and translations.',
    permissions: ['profiles:write', 'news:write', 'downloads:write', 'careers:write', 'faqs:write', 'translations:write'],
  },
  {
    id: 'course_manager',
    name: 'Course Manager',
    description: 'Manages course catalogue, fees, entry requirements, durations, categories, and intakes.',
    permissions: ['courses:read', 'courses:write', 'categories:write'],
  },
  {
    id: 'institute_manager',
    name: 'Training Institute Manager',
    description: 'Manages National Training Institutes, District Offices, and local facility profiles.',
    permissions: ['institutions:read', 'institutions:write', 'applications:read'],
  },
  {
    id: 'application_officer',
    name: 'Application Officer',
    description: 'Reviews online course applications, updates verification statuses, and checks applicant documents.',
    permissions: ['applications:read', 'applications:write', 'inquiries:read', 'inquiries:write'],
  },
  {
    id: 'district_student_manager',
    name: 'District Student Manager',
    description: 'District office representative who inspects and manages students assigned to their District Office.',
    permissions: ['applications:read', 'applications:write', 'courses:read', 'institutions:read'],
  },
  {
    id: 'news_editor',
    name: 'News and Media Editor',
    description: 'Publishes news, announcements, events, advertisements, and media assets.',
    permissions: ['news:read', 'news:write', 'events:write', 'testimonials:write'],
  },
  {
    id: 'read_only_officer',
    name: 'Read-Only Officer',
    description: 'Audits dashboard statistics, applications, and logs without write privileges.',
    permissions: ['courses:read', 'institutions:read', 'applications:read', 'news:read', 'audit:read'],
  },
];

function inferDownloadMeta(title: string, categoryId: number): { category: string; language: string } {
  const lower = title.toLowerCase();
  let language = 'English';
  if (lower.includes('sinhala')) language = 'Sinhala';
  else if (lower.includes('tamil')) language = 'Tamil';

  if (lower.includes('annual report') || categoryId === 4) return { category: 'Annual Reports', language };
  if (lower.includes('rpl') || lower.includes('trade test') || categoryId === 7) return { category: 'NVQ-RPL & Trade Tests', language };
  if (lower.includes('application') || categoryId === 9) return { category: 'Application Forms', language };
  if (lower.includes('act') || categoryId === 10) return { category: 'Legislation & Acts', language };
  if (lower.includes('supplier') || lower.includes('construction') || lower.includes('discarded') || categoryId === 13 || categoryId === 17) {
    return { category: 'Procurement & Tenders', language: lower.includes('discarded') ? 'Sinhala' : language };
  }
  return { category: 'Publications & Notices', language };
}

function classifyGovernanceGroup(role: string): string {
  const r = role.toLowerCase();
  if (r.includes('president') || r.includes('minister')) return 'oversight';
  if (r.includes('chairman')) return 'board';
  if (r.includes('director general')) return 'executive';
  if (r === 'director') return 'director';
  if (r.includes('assistant director')) return 'assistant_director';
  return 'officer';
}

export function seedDatabaseIfEmpty(): void {
  const db = getDb();
  const existingCourses = db.prepare('SELECT COUNT(*) as cnt FROM courses').get() as { cnt: number };

  // Seed roles idempotently
  const insertRole = db.prepare(`
    INSERT OR IGNORE INTO roles (id, name, description, permissions_json) VALUES (?, ?, ?, ?)
  `);
  for (const r of ROLES_DEF) {
    insertRole.run(r.id, r.name, r.description, JSON.stringify(r.permissions));
  }

  // Seed initial officer accounts idempotently (sole Super Administrator is @naita)
  const existingUsers = db.prepare('SELECT COUNT(*) as cnt FROM users').get() as { cnt: number };
  if (existingUsers.cnt === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (username, email, full_name, password_hash, role_name, department, is_active)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `);
    const adminHash = bcrypt.hashSync(env.adminDefaultPassword, 10);
    insertUser.run('admin', env.adminDefaultEmail, 'NAITA System Administrator', adminHash, 'Website Administrator', 'Information Technology Division');
    insertUser.run('course.manager', 'course.manager@naita.gov.lk', 'NAITA Course Manager', bcrypt.hashSync('CourseMgr@2026!', 10), 'Course Manager', 'Training & Curriculum Division');
    insertUser.run('app.officer', 'app.officer@naita.gov.lk', 'NAITA Admissions Officer', bcrypt.hashSync('Admissions@2026!', 10), 'Application Officer', 'Apprenticeship Registration Unit');
  } else {
    // Ensure seeded directory usernames exist cleanly and only @naita holds Super Administrator by default
    db.prepare(`UPDATE users SET username = 'admin', role_name = 'Website Administrator' WHERE LOWER(email) = ? AND full_name = 'NAITA System Administrator'`).run(env.adminDefaultEmail.toLowerCase());
    db.prepare(`UPDATE users SET username = 'course.manager' WHERE LOWER(email) = 'course.manager@naita.gov.lk' AND (username IS NULL OR username = '')`).run();
    db.prepare(`UPDATE users SET username = 'app.officer' WHERE LOWER(email) = 'app.officer@naita.gov.lk' AND (username IS NULL OR username = '')`).run();
  }

  // Ensure sole master portal Super Administrator account (username: naita) exists idempotently
  const naitaMaster = db.prepare(`SELECT id FROM users WHERE LOWER(username) = 'naita' OR LOWER(email) = 'naita@naita.gov.lk'`).get();
  if (!naitaMaster) {
    db.prepare(`
      INSERT INTO users (username, email, full_name, password_hash, role_name, department, is_active)
      VALUES ('naita', 'naita@naita.gov.lk', 'NAITA Portal Master Admin', ?, 'Super Administrator', 'Head Office — Digital Operations', 1)
    `).run(bcrypt.hashSync('naita123', 10));
  }

  // Ensure default Colombo District Student Manager account exists idempotently
  const colomboMgr = db.prepare(`SELECT id FROM users WHERE LOWER(username) = 'colombo.manager' OR LOWER(email) = 'colombo.manager@naita.gov.lk'`).get();
  if (!colomboMgr) {
    db.prepare(`
      INSERT INTO users (username, email, full_name, password_hash, role_name, department, assigned_district, is_active)
      VALUES ('colombo.manager', 'colombo.manager@naita.gov.lk', 'Colombo District Student Manager', ?, 'District Student Manager', 'Colombo District Office', 'Colombo', 1)
    `).run(bcrypt.hashSync('DistrictMgr@2026!', 10));
  }

  if (existingCourses.cnt > 0) {
    return;
  }

  const seedPath = path.join(__dirname, 'naita_seed_data.json');
  const raw = JSON.parse(fs.readFileSync(seedPath, 'utf-8'));

  db.exec('BEGIN TRANSACTION;');
  try {
  // 1. Website Settings (Stats, Hero, Quality Policy, Objectives, Services, Contact)
  const upsertSetting = db.prepare(`INSERT OR REPLACE INTO website_settings (key, value_json) VALUES (?, ?)`);
  upsertSetting.run('dashboard_stats', JSON.stringify(raw.dashboard_stats));
  upsertSetting.run('hero_content', JSON.stringify(raw.hero_content));
  upsertSetting.run('quality_policy', JSON.stringify(raw.quality_policy));
  upsertSetting.run('objectives', JSON.stringify(raw.objectives));
  upsertSetting.run('services', JSON.stringify(raw.services));
  upsertSetting.run('contact_info', JSON.stringify({
    organization: 'National Apprentice and Industrial Training Authority (NAITA)',
    address: 'No. 971, Sri Jayewardenepura Mawatha, Welikada, Rajagiriya, Sri Lanka.',
    telephone: '011 288 8782',
    telephone_alt: '011 288 8785',
    fax: '011 288 8783',
    email: 'info@naita.gov.lk',
    working_hours: 'Weekdays: 8:30 AM - 4:15 PM (Closed on Weekends & Public Holidays)',
    youtube_video_id: 'tXtwmSuvKMY',
    social: {
      facebook: 'https://www.facebook.com/naitaSL',
      youtube: 'https://www.youtube.com/@naitaSL',
      instagram: 'https://www.instagram.com/naitasrilanka/',
      tiktok: 'https://www.tiktok.com/@naitasrilanka',
      x: 'https://x.com/sri_naita',
    },
  }));

  // 2. Course Categories
  const insertCat = db.prepare(`
    INSERT INTO course_categories (id, name, name_en, name_si, name_ta, description, description_en, description_si, icon)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const cat of raw.course_categories) {
    insertCat.run(
      cat.id,
      cat.name,
      cat.name_en || cat.name,
      cat.name_si || '',
      '',
      cat.description || '',
      cat.description_en || cat.description || '',
      cat.description_si || '',
      cat.icon || ''
    );
  }

  // 3. Courses
  const insertCourse = db.prepare(`
    INSERT INTO courses (
      id, category_id, title, title_en, title_si, title_ta, code,
      description, description_en, description_si, nvq_level, training_type,
      study_mode, is_free, fee_verified, fee_amount, fee_display,
      registration_fee_amount, registration_fee_display, duration_display,
      nvq3_duration, nvq3_duration_unit, nvq4_duration, nvq4_duration_unit,
      non_nvq_duration, non_nvq_duration_unit, available_districts_json,
      thumbnail, background_image, certification, certification_en, certification_si,
      features_json, requirements_json, syllabus_url, verification_status, verification_notes_json, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const c of raw.courses) {
    const feeVerified = c.fee_verified ? 1 : 0;
    const feeDisplay = feeVerified
      ? `Rs. ${Number(c.fee).toLocaleString()}`
      : 'Course fee information is currently being updated. Please contact the relevant NAITA training centre.';
    const regFeeNum = c.registration_fee ? Number(c.registration_fee) : null;
    insertCourse.run(
      c.id,
      c.category?.id || 1,
      c.title,
      c.title_en || c.title,
      c.title_si || '',
      '',
      c.code || '',
      c.description || '',
      c.description_en || c.description || '',
      c.description_si || '',
      c.nvq_level || 'both',
      c.training_type || 'ebt',
      c.training_type === 'ibt' ? 'Full-time (Institution-Based)' : 'Full-time (Apprenticeship / OJT)',
      c.is_free ? 1 : 0,
      feeVerified,
      feeVerified ? Number(c.fee) : null,
      feeDisplay,
      regFeeNum,
      c.registration_fee_display || '',
      c.duration_display || 'Duration pending official confirmation',
      c.nvq3_duration ?? null,
      c.nvq3_duration_unit ?? null,
      c.nvq4_duration ?? null,
      c.nvq4_duration_unit ?? null,
      c.non_nvq_duration ?? null,
      c.non_nvq_duration_unit ?? null,
      JSON.stringify(c.available_districts || ['All Districts']),
      c.thumbnail_local || c.thumbnail || '',
      c.background_local || c.background_image || '',
      c.certification || '',
      c.certification_en || c.certification || '',
      c.certification_si || '',
      JSON.stringify(c.features || []),
      JSON.stringify(c.requirements || []),
      c.syllabus || '',
      feeVerified ? 'verified' : 'pending_verification',
      JSON.stringify(c.verification_notes || []),
      c.is_active ? 1 : 0
    );
  }

  // 4. Districts
  const insertDist = db.prepare(`INSERT INTO districts (id, name, province, ds_divisions_json) VALUES (?, ?, ?, ?)`);
  for (const d of raw.districts) {
    if (d.name === 'All Districts') continue;
    insertDist.run(d.id, d.name, '', JSON.stringify(d.ds_divisions || []));
  }

  // 5. Training Institutions & District Offices
  const insertInst = db.prepare(`
    INSERT INTO training_institutions (
      id, name, name_en, name_si, institution_type, district, city,
      address, address_en, address_si, email, website, phone1, phone2,
      google_map_link, latitude, longitude, head_name, head_position,
      image_url, verification_status, display_order, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const ins of raw.institutions) {
    const distName = ins.district?.name || 'Colombo';
    const coords = DISTRICT_COORDS[distName] || [6.9271, 79.8612];
    const hasMissingHead = !ins.head_name || ins.head_name === 'Not Appointed';
    insertInst.run(
      ins.id,
      ins.name,
      ins.name_en || ins.name,
      ins.name_si || '',
      ins.institution_type?.name || ins.type || 'District Offices',
      distName,
      ins.city || '',
      ins.address || '',
      ins.address_en || ins.address || '',
      ins.address_si || '',
      ins.email || '',
      ins.website || '',
      ins.phone1 || '',
      ins.phone2 || '',
      ins.google_map_link || '',
      coords[0],
      coords[1],
      ins.head_name || '',
      ins.head_position || '',
      ins.image_local || ins.image_url || '',
      hasMissingHead || !ins.address ? 'pending_verification' : 'verified',
      ins.display_order || 0,
      ins.is_active ? 1 : 0
    );
  }

  // 6. Governance Profiles (Board & Senior Management)
  const insertGov = db.prepare(`
    INSERT INTO governance_profiles (
      id, group_type, role_title, name, designation, department,
      responsibilities, email, phone1, profile_pic_url, is_vacant, verification_status, display_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const m of raw.board_members) {
    const group = classifyGovernanceGroup(m.role || '');
    const isVacant = String(m.name || '').toUpperCase().includes('VACANT') ? 1 : 0;
    const rawEmail = String(m.email || '');
    const emailMalformed = rawEmail.includes('lkgmail');
    const cleanEmail = emailMalformed ? 'dirfinance@naita.gov.lk' : rawEmail;
    insertGov.run(
      m.id,
      group,
      m.role || '',
      m.name || '',
      m.designation || m.role || '',
      m.role.includes('Director') ? 'NAITA Head Office Directorate' : 'NAITA Governance & Administration',
      '',
      cleanEmail,
      m.phone1 && m.phone1 !== '_' ? m.phone1 : '',
      m.profile_pic_local || m.profile_pic_url || '',
      isVacant,
      isVacant || emailMalformed || !m.designation ? 'pending_verification' : 'verified',
      group === 'oversight' ? 1 : group === 'board' ? 2 : group === 'executive' ? 3 : group === 'director' ? 4 : 5
    );
  }

  // 7. Departments & Organizational Structure
  const insertDept = db.prepare(`
    INSERT INTO departments (name, code, parent_id, head_role, description, email, phone, display_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const depts = [
    ['Office of the Chairman & Board of Management', 'GOV-01', null, 'Chairman', 'Statutory governance under Tertiary and Vocational Education Act No. 20 of 1990.', 'chairman@naita.gov.lk', '011 286 6901', 1],
    ['Office of the Director General', 'EXEC-01', 1, 'Director General', 'Chief executive oversight of NAITA national operations, policy execution, and institutional delivery.', 'dg@naita.gov.lk', '011 287 2294', 2],
    ['Training Division', 'DIV-TRN', 2, 'Director (Training) - VACANT', 'National apprenticeship delivery, curriculum implementation, OJT coordination, and National Training Institutes.', 'dirtraining@naita.gov.lk', '011 288 8782', 3],
    ['Administration & Human Resources Division', 'DIV-ADM', 2, 'Director (Administration & HR)', 'Human resource management, institutional administration, and district office coordination.', 'diradmin@naita.gov.lk', '011 287 2042', 4],
    ['Finance Division', 'DIV-FIN', 2, 'Director (Finance)', 'Budget management, trainee allowances, procurement compliance, and financial reporting.', 'dirfinance@naita.gov.lk', '011 288 8761', 5],
    ['Planning & Monitoring Division', 'DIV-IPM', 2, 'Director (Planning & Monitoring)', 'Strategic planning, statistical reporting, enterprise outreach, and industrial training placement monitoring.', 'dripm@naita.gov.lk', '011 287 6387', 6],
    ['Quality Assurance & Accreditation Division', 'DIV-QAD', 2, 'Director (Quality)', 'NVQ compliance, Trade Testing, Recognition of Prior Learning (RPL), RTI, and ISO quality standards.', 'dirquality@naita.gov.lk', '011 286 8216', 7],
  ];
  for (const d of depts) {
    insertDept.run(...d);
  }

  // 8. News, Announcements & Vacancies
  const insertNews = db.prepare(`
    INSERT INTO news_posts (
      id, title, slug, post_type, category_name, summary, content,
      featured_image, attachment_url, has_vacancy, views, status, published_date
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?)
  `);
  for (const n of raw.news_posts) {
    const plain = String(n.content || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const imgLocal = n.image_local || n.featured_image || '';
    const attachment = n.vacancy_advertisement_en || n.vacancy_advertisement_si || n.attachment || '';
    insertNews.run(
      n.id,
      n.title,
      n.slug || `post-${n.id}`,
      n.post_type || 'NW',
      n.category?.name || (n.post_type === 'VC' ? 'Vacancies' : n.post_type === 'AN' ? 'Announcements' : 'Latest News'),
      plain.slice(0, 220) + (plain.length > 220 ? '...' : ''),
      n.content || '',
      imgLocal,
      attachment,
      n.post_type === 'VC' || n.has_vacancy ? 1 : 0,
      n.views || 0,
      n.published_date || n.created_at || new Date().toISOString()
    );
  }

  // Populate verified NAITA vacancies from official VC news posts into career_opportunities
  const insertCareer = db.prepare(`
    INSERT INTO career_opportunities (
      employer, job_title, industry, required_qualifications, relevant_skills,
      location, deadline, application_link, source_of_opportunity, is_verified, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'active')
  `);
  for (const n of raw.news_posts) {
    if (n.post_type === 'VC') {
      insertCareer.run(
        'National Apprentice and Industrial Training Authority (NAITA)',
        n.title,
        'Vocational Education & Public Administration',
        'Refer to official NAITA recruitment advertisement PDF for exact eligibility & grade requirements.',
        'Technical instruction / Administrative & trade expertise',
        'Sri Lanka (Head Office / National & District Centres)',
        'Refer to Official Notice',
        `/news/${n.slug}`,
        'Official NAITA Recruitment Notice',
      );
    }
  }

  // 9. Events
  const insertEvent = db.prepare(`
    INSERT INTO events (id, title, description, event_date, image_url) VALUES (?, ?, ?, ?, ?)
  `);
  for (const e of raw.events) {
    insertEvent.run(e.id, e.title, e.description || '', e.event_date || '', e.image_local || e.image || '');
  }

  // 10. Downloads
  const insertDl = db.prepare(`
    INSERT INTO downloads (id, title, category, language, file_url, file_format, published_date)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const dl of raw.downloads) {
    const meta = inferDownloadMeta(dl.title || '', Number(dl.category || 0));
    insertDl.run(
      dl.id,
      dl.title,
      meta.category,
      meta.language,
      dl.file,
      'PDF',
      (dl.uploaded_at || '').slice(0, 10)
    );
  }

  // 11. Partners, Testimonials, FAQs, Advertisements
  const insertPartner = db.prepare(`
    INSERT INTO industry_partners (id, name, description, logo_url, website) VALUES (?, ?, ?, ?, ?)
  `);
  for (const p of raw.partners) {
    insertPartner.run(p.id, p.name, p.description || '', p.logo_local || p.logo || '', p.website || '');
  }

  const insertTestimonial = db.prepare(`
    INSERT INTO testimonials (id, name, role, avatar_url, quote) VALUES (?, ?, ?, ?, ?)
  `);
  for (const t of raw.testimonials) {
    insertTestimonial.run(t.id, t.name, t.role || 'Student', t.avatar_local || t.avatar_url || '', t.quote || '');
  }

  const insertFaq = db.prepare(`
    INSERT INTO faqs (id, question, answer, category, display_order) VALUES (?, ?, ?, ?, ?)
  `);
  raw.faqs.forEach((f: any, idx: number) => {
    insertFaq.run(f.id, f.question, f.answer, f.category || 'General', idx + 1);
  });

  const insertAd = db.prepare(`
    INSERT INTO advertisements (id, title, image_url, link_url, category) VALUES (?, ?, ?, ?, ?)
  `);
  for (const a of raw.advertisements) {
    insertAd.run(a.id, a.title, a.image_local || a.image || '', a.link || '', 'Official Notice');
  }
  db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}
