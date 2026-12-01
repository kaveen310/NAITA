import { Router } from 'express';
import { getDb } from '../db/database.js';

const router = Router();

function parseJsonField<T>(val: unknown, fallback: T): T {
  if (typeof val !== 'string' || !val) return fallback;
  try {
    return JSON.parse(val) as T;
  } catch {
    return fallback;
  }
}

function hydrateCourse(row: any) {
  return {
    id: row.id,
    category_id: row.category_id,
    category_name: row.category_name,
    category_name_si: row.category_name_si,
    category_name_ta: row.category_name_ta,
    title: row.title,
    title_en: row.title_en,
    title_si: row.title_si,
    title_ta: row.title_ta,
    code: row.code,
    description: row.description,
    description_en: row.description_en,
    description_si: row.description_si,
    description_ta: row.description_ta,
    nvq_level: row.nvq_level,
    training_type: row.training_type,
    study_mode: row.study_mode,
    is_free: Boolean(row.is_free),
    fee_verified: Boolean(row.fee_verified),
    fee_amount: row.fee_amount,
    fee_display: row.fee_display,
    registration_fee_amount: row.registration_fee_amount,
    registration_fee_display: row.registration_fee_display,
    exam_fee_display: row.exam_fee_display,
    materials_fee_display: row.materials_fee_display,
    installment_info: row.installment_info,
    duration_display: row.duration_display,
    nvq3_duration: row.nvq3_duration,
    nvq3_duration_unit: row.nvq3_duration_unit,
    nvq4_duration: row.nvq4_duration,
    nvq4_duration_unit: row.nvq4_duration_unit,
    available_districts: parseJsonField<string[]>(row.available_districts_json, ['All Districts']),
    institution_ids: parseJsonField<number[]>(row.institution_ids_json, []),
    thumbnail: row.thumbnail,
    background_image: row.background_image,
    certification: row.certification,
    certification_en: row.certification_en,
    certification_si: row.certification_si,
    certification_ta: row.certification_ta,
    features: parseJsonField<string[]>(row.features_json, []),
    features_si: parseJsonField<string[]>(row.features_si_json, []),
    features_ta: parseJsonField<string[]>(row.features_ta_json, []),
    requirements: parseJsonField<string[]>(row.requirements_json, []),
    requirements_si: parseJsonField<string[]>(row.requirements_si_json, []),
    requirements_ta: parseJsonField<string[]>(row.requirements_ta_json, []),
    syllabus_modules: parseJsonField<any[]>(row.syllabus_modules_json, []),
    syllabus_url: row.syllabus_url,
    local_careers: parseJsonField<string[]>(row.local_careers_json, []),
    international_careers: parseJsonField<string[]>(row.international_careers_json, []),
    career_development: parseJsonField<string[]>(row.career_development_json, []),
    faqs: parseJsonField<any[]>(row.faqs_json, []),
    application_open: Boolean(row.application_open),
    current_intake: row.current_intake,
    verification_status: row.verification_status,
    verification_notes: parseJsonField<string[]>(row.verification_notes_json, []),
    is_active: Boolean(row.is_active),
    updated_at: row.updated_at,
  };
}

// Homepage & Global Settings Bundle
router.get('/home', (_req, res) => {
  const db = getDb();
  const settingsRows = db.prepare('SELECT key, value_json FROM website_settings').all() as any[];
  const settings: Record<string, any> = {};
  for (const r of settingsRows) {
    settings[r.key] = parseJsonField(r.value_json, {});
  }

  const categories = db.prepare('SELECT * FROM course_categories ORDER BY id ASC').all();
  const popularCourses = db
    .prepare(
      `SELECT c.*, cat.name as category_name, cat.name_si as category_name_si, cat.name_ta as category_name_ta
       FROM courses c LEFT JOIN course_categories cat ON c.category_id = cat.id
       WHERE c.is_active = 1 ORDER BY c.id ASC LIMIT 8`
    )
    .all()
    .map(hydrateCourse);

  const news = db
    .prepare(`SELECT * FROM news_posts WHERE status = 'published' ORDER BY published_date DESC LIMIT 6`)
    .all();
  const events = db.prepare(`SELECT * FROM events ORDER BY event_date DESC LIMIT 6`).all();
  const testimonials = db.prepare(`SELECT * FROM testimonials WHERE is_active = 1`).all();
  const partners = db.prepare(`SELECT * FROM industry_partners WHERE is_active = 1`).all();
  const advertisements = db.prepare(`SELECT * FROM advertisements WHERE is_active = 1`).all();
  const faqs = db.prepare(`SELECT * FROM faqs ORDER BY display_order ASC`).all();

  res.json({
    settings,
    categories,
    popularCourses,
    news,
    events,
    testimonials,
    partners,
    advertisements,
    faqs,
  });
});

// Course Categories
router.get('/courses/categories', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT cat.*, COUNT(c.id) as course_count
       FROM course_categories cat
       LEFT JOIN courses c ON c.category_id = cat.id AND c.is_active = 1
       GROUP BY cat.id ORDER BY cat.id ASC`
    )
    .all();
  res.json(rows);
});

// Complete Course Directory with multi-filter
router.get('/courses', (req, res) => {
  const db = getDb();
  const search = String(req.query.q || '').trim().toLowerCase();
  const categoryId = req.query.category ? Number(req.query.category) : null;
  const nvq = String(req.query.nvq || '').trim().toLowerCase();
  const district = String(req.query.district || '').trim().toLowerCase();
  const trainingType = String(req.query.training_type || '').trim().toLowerCase();
  const studyMode = String(req.query.study_mode || '').trim().toLowerCase();
  const durationFilter = String(req.query.duration || '').trim().toLowerCase();
  const feeFilter = String(req.query.fee || '').trim().toLowerCase();
  const availability = String(req.query.availability || '').trim().toLowerCase();
  const institutionId = req.query.institution ? Number(req.query.institution) : null;

  let rows = db
    .prepare(
      `SELECT c.*, cat.name as category_name, cat.name_si as category_name_si, cat.name_ta as category_name_ta
       FROM courses c LEFT JOIN course_categories cat ON c.category_id = cat.id
       WHERE c.is_active = 1 ORDER BY c.id ASC`
    )
    .all()
    .map(hydrateCourse);

  if (search) {
    rows = rows.filter(
      (c) =>
        c.title.toLowerCase().includes(search) ||
        c.description.toLowerCase().includes(search) ||
        c.code.toLowerCase().includes(search) ||
        (c.category_name || '').toLowerCase().includes(search)
    );
  }
  if (categoryId) {
    rows = rows.filter((c) => c.category_id === categoryId);
  }
  if (nvq && nvq !== 'all') {
    rows = rows.filter((c) => c.nvq_level.toLowerCase() === nvq || c.nvq_level.toLowerCase() === 'both');
  }
  if (trainingType && trainingType !== 'all') {
    rows = rows.filter((c) => c.training_type.toLowerCase() === trainingType);
  }
  if (studyMode && studyMode !== 'all') {
    rows = rows.filter((c) => c.study_mode.toLowerCase().includes(studyMode));
  }
  if (district && district !== 'all' && district !== 'all districts') {
    rows = rows.filter(
      (c) =>
        c.available_districts.some((d) => d.toLowerCase() === 'all districts' || d.toLowerCase() === district)
    );
  }
  if (institutionId) {
    rows = rows.filter((c) => c.institution_ids.length === 0 || c.institution_ids.includes(institutionId));
  }
  if (feeFilter === 'verified') {
    rows = rows.filter((c) => c.fee_verified);
  } else if (feeFilter === 'pending') {
    rows = rows.filter((c) => !c.fee_verified);
  }
  if (durationFilter === 'short') {
    rows = rows.filter((c) => (c.nvq3_duration || 12) <= 6);
  } else if (durationFilter === 'medium') {
    rows = rows.filter((c) => (c.nvq3_duration || 12) > 6 && (c.nvq3_duration || 12) <= 18);
  } else if (durationFilter === 'long') {
    rows = rows.filter((c) => (c.nvq4_duration || c.nvq3_duration || 0) > 18);
  }
  if (availability === 'open') {
    rows = rows.filter((c) => c.application_open);
  } else if (availability === 'closed') {
    rows = rows.filter((c) => !c.application_open);
  }

  res.json({ total: rows.length, results: rows });
});

// Single Course Detail
router.get('/courses/:id', (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const row = db
    .prepare(
      `SELECT c.*, cat.name as category_name, cat.name_si as category_name_si, cat.name_ta as category_name_ta
       FROM courses c LEFT JOIN course_categories cat ON c.category_id = cat.id
       WHERE c.id = ? AND c.is_active = 1`
    )
    .get(id);

  if (!row) {
    res.status(404).json({ error: 'Course not found' });
    return;
  }

  const course = hydrateCourse(row);
  const institutions = db.prepare('SELECT id, name, institution_type, district, city, address, phone1, email, google_map_link FROM training_institutions WHERE is_active = 1 ORDER BY display_order ASC, name ASC').all();
  res.json({ ...course, available_institutions: institutions });
});

// Institutions & District Offices
router.get('/institutions', (req, res) => {
  const db = getDb();
  const type = String(req.query.type || '').trim().toLowerCase();
  const district = String(req.query.district || '').trim().toLowerCase();
  const search = String(req.query.q || '').trim().toLowerCase();

  let rows = db
    .prepare('SELECT * FROM training_institutions WHERE is_active = 1 ORDER BY display_order ASC, id ASC')
    .all()
    .map((r: any) => ({
      ...r,
      facilities: parseJsonField<string[]>(r.facilities_json, []),
    }));

  if (type && type !== 'all') {
    rows = rows.filter((r: any) => r.institution_type.toLowerCase().includes(type));
  }
  if (district && district !== 'all') {
    rows = rows.filter((r: any) => r.district.toLowerCase() === district);
  }
  if (search) {
    rows = rows.filter(
      (r: any) =>
        r.name.toLowerCase().includes(search) ||
        r.district.toLowerCase().includes(search) ||
        r.address.toLowerCase().includes(search)
    );
  }

  const districts = db.prepare('SELECT * FROM districts ORDER BY name ASC').all().map((d: any) => ({
    ...d,
    ds_divisions: parseJsonField(d.ds_divisions_json, []),
  }));

  res.json({ total: rows.length, results: rows, districts });
});

router.get('/institutions/:id', (req, res) => {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM training_institutions WHERE id = ? AND is_active = 1')
    .get(Number(req.params.id)) as any;

  if (!row) {
    res.status(404).json({ error: 'Institution not found' });
    return;
  }
  const courses = db
    .prepare('SELECT id, title, code, nvq_level, duration_display, fee_display, fee_verified, thumbnail FROM courses WHERE is_active = 1 ORDER BY id ASC')
    .all();

  res.json({
    ...row,
    facilities: parseJsonField<string[]>(row.facilities_json, []),
    courses,
  });
});

// Board of Management & Senior Management & Organizational Structure
router.get('/governance', (_req, res) => {
  const db = getDb();
  const profiles = db
    .prepare('SELECT * FROM governance_profiles ORDER BY display_order ASC, id ASC')
    .all();
  const departments = db
    .prepare('SELECT * FROM departments ORDER BY display_order ASC, id ASC')
    .all();
  res.json({ profiles, departments });
});

// About Us & Institutional Content
router.get('/about', (_req, res) => {
  const db = getDb();
  const settingsRows = db.prepare('SELECT key, value_json FROM website_settings').all() as any[];
  const settings: Record<string, any> = {};
  for (const r of settingsRows) {
    settings[r.key] = parseJsonField(r.value_json, {});
  }
  const annualReports = db
    .prepare(`SELECT * FROM downloads WHERE category = 'Annual Reports' ORDER BY published_date DESC`)
    .all();
  res.json({ settings, annualReports });
});

// News, Announcements, Vacancies & Events
router.get('/news', (req, res) => {
  const db = getDb();
  const type = String(req.query.type || '').trim().toUpperCase();
  const search = String(req.query.q || '').trim().toLowerCase();

  let rows = db
    .prepare(`SELECT * FROM news_posts WHERE status = 'published' ORDER BY published_date DESC`)
    .all();

  if (type && type !== 'ALL') {
    rows = rows.filter((r: any) => r.post_type === type);
  }
  if (search) {
    rows = rows.filter(
      (r: any) =>
        r.title.toLowerCase().includes(search) ||
        r.summary.toLowerCase().includes(search) ||
        r.category_name.toLowerCase().includes(search)
    );
  }

  const events = db.prepare(`SELECT * FROM events ORDER BY event_date DESC`).all();
  const advertisements = db.prepare(`SELECT * FROM advertisements WHERE is_active = 1`).all();

  res.json({ posts: rows, events, advertisements });
});

router.get('/news/:slug', (req, res) => {
  const db = getDb();
  const post = db
    .prepare(`SELECT * FROM news_posts WHERE slug = ? AND status = 'published'`)
    .get(req.params.slug) as any;

  if (!post) {
    res.status(404).json({ error: 'Article not found' });
    return;
  }
  db.prepare(`UPDATE news_posts SET views = views + 1 WHERE id = ?`).run(post.id);
  const related = db
    .prepare(`SELECT id, title, slug, post_type, published_date, featured_image FROM news_posts WHERE id != ? AND status = 'published' ORDER BY published_date DESC LIMIT 3`)
    .all(post.id);
  res.json({ ...post, views: (post.views || 0) + 1, gallery: parseJsonField(post.gallery_json, []), related });
});

// Downloads & Publications
router.get('/downloads', (req, res) => {
  const db = getDb();
  const category = String(req.query.category || '').trim();
  const language = String(req.query.language || '').trim();
  const search = String(req.query.q || '').trim().toLowerCase();

  let rows = db.prepare('SELECT * FROM downloads ORDER BY published_date DESC, id DESC').all();
  if (category && category !== 'All') {
    rows = rows.filter((r: any) => r.category.toLowerCase() === category.toLowerCase());
  }
  if (language && language !== 'All') {
    rows = rows.filter((r: any) => r.language.toLowerCase() === language.toLowerCase());
  }
  if (search) {
    rows = rows.filter((r: any) => r.title.toLowerCase().includes(search) || r.category.toLowerCase().includes(search));
  }
  res.json({ total: rows.length, results: rows });
});

// Career Opportunities & Partners
router.get('/careers', (_req, res) => {
  const db = getDb();
  const opportunities = db
    .prepare(`SELECT * FROM career_opportunities WHERE status = 'active' ORDER BY created_at DESC`)
    .all();
  const partners = db.prepare(`SELECT * FROM industry_partners WHERE is_active = 1`).all();
  res.json({ opportunities, partners });
});

// FAQs & Translations overrides
router.get('/faqs', (_req, res) => {
  const db = getDb();
  res.json(db.prepare('SELECT * FROM faqs ORDER BY display_order ASC').all());
});

router.get('/translations', (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT lang, ns_key, value FROM translations').all() as any[];
  const out: Record<string, Record<string, string>> = { en: {}, si: {}, ta: {} };
  for (const r of rows) {
    if (!out[r.lang]) out[r.lang] = {};
    out[r.lang][r.ns_key] = r.value;
  }
  res.json(out);
});

// Dynamic XML Sitemap for SEO
router.get('/sitemap.xml', (req, res) => {
  const db = getDb();
  const origin = `${req.protocol}://${req.get('host')}`;
  const courses = db.prepare('SELECT id, updated_at FROM courses WHERE is_active = 1').all() as any[];
  const news = db.prepare(`SELECT slug, published_date FROM news_posts WHERE status = 'published'`).all() as any[];
  const institutions = db.prepare('SELECT id FROM training_institutions WHERE is_active = 1').all() as any[];

  const staticPaths = [
    '/',
    '/about',
    '/board-of-management',
    '/management',
    '/training',
    '/rpl',
    '/courses',
    '/institutions',
    '/register',
    '/application-status',
    '/careers',
    '/news',
    '/downloads',
    '/contact',
    '/rti',
    '/certificate-validation',
    '/privacy-policy',
    '/terms-of-use',
  ];

  const urls = [
    ...staticPaths.map((p) => `<url><loc>${origin}${p}</loc><changefreq>weekly</changefreq></url>`),
    ...courses.map((c) => `<url><loc>${origin}/courses/${c.id}</loc><changefreq>weekly</changefreq></url>`),
    ...institutions.map((i) => `<url><loc>${origin}/institutions/${i.id}</loc><changefreq>monthly</changefreq></url>`),
    ...news.map((n) => `<url><loc>${origin}/news/${encodeURIComponent(n.slug)}</loc><changefreq>monthly</changefreq></url>`),
  ];

  res.header('Content-Type', 'application/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`);
});

export default router;
