import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { getDb } from '../db/database.js';
import { requireAuth, requirePermission, requireSuperAdmin } from '../middleware/auth.js';
import { adminImageUpload, validateImageMagicBytes } from '../middleware/upload.js';
import { recordAuditLog } from '../utils/audit.js';
import { generateApplicationReference } from '../utils/reference.js';
import { sanitizeText } from '../utils/sanitize.js';
import { env } from '../config/env.js';

const router = Router();
router.use(requireAuth);

function parseJsonSafe<T>(val: unknown, fallback: T): T {
  if (Array.isArray(val)) return val as T;
  if (typeof val !== 'string' || !val) return fallback;
  try {
    return JSON.parse(val) as T;
  } catch {
    return fallback;
  }
}

function toStringArray(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val.map((item) => sanitizeText(item, 300)).filter(Boolean);
  }
  if (typeof val === 'string') {
    return val
      .split(/\r?\n|,/)
      .map((s) => sanitizeText(s, 300))
      .filter(Boolean);
  }
  return [];
}

// 0. Secure Image Upload for Profiles, Courses, and Institutions
router.post('/upload-image', adminImageUpload.single('image'), (req, res) => {
  const perms = req.user?.permissions || [];
  const canUpload =
    perms.includes('*') ||
    perms.some((p) => p.endsWith(':write') || p.endsWith(':*'));
  if (!canUpload) {
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(403).json({ error: 'Insufficient permissions to upload images.' });
    return;
  }
  if (!req.file) {
    res.status(400).json({ error: 'Please select a JPG, PNG, or WEBP image file.' });
    return;
  }
  if (!validateImageMagicBytes(req.file.path)) {
    fs.unlinkSync(req.file.path);
    res.status(400).json({ error: 'Invalid or corrupted image file signature.' });
    return;
  }

  const publicUrl = `/naita-uploads/${path.basename(req.file.filename)}`;
  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'UPLOAD_ADMIN_IMAGE',
    resourceType: 'media',
    resourceId: path.basename(req.file.filename),
    ipAddress: req.ip,
  });
  res.status(201).json({ url: publicUrl, filename: req.file.filename });
});

const VALID_APP_STATUSES = [
  'Submitted',
  'Under Review',
  'Additional Information Required',
  'Shortlisted',
  'Selected',
  'Rejected',
  'Approved',
  'Enrolled',
] as const;

export const PORTAL_PERMISSION_AREAS = [
  { key: 'applications:read', label: 'View Student Applications & Documents', area: 'Students & Applications' },
  { key: 'applications:write', label: 'Add / Edit / Assign / Verify / Remove Students', area: 'Students & Applications' },
  { key: 'courses:read', label: 'View Courses Catalogue (Admin)', area: 'Courses & Fees' },
  { key: 'courses:write', label: 'Create / Edit / Verify / Archive Courses', area: 'Courses & Fees' },
  { key: 'institutions:read', label: 'View Training Institutes & Offices', area: 'Institutes & Offices' },
  { key: 'institutions:write', label: 'Create / Edit / Delete Training Institutes', area: 'Institutes & Offices' },
  { key: 'profiles:write', label: 'Edit / Add / Verify / Remove Board & Management Profiles', area: 'Oversight, Board & Mgmt' },
  { key: 'news:read', label: 'View News & Downloads CMS', area: 'News & Downloads' },
  { key: 'news:write', label: 'Publish / Delete News, Notices & Vacancies', area: 'News & Downloads' },
  { key: 'downloads:write', label: 'Upload Official Downloadable Documents', area: 'News & Downloads' },
  { key: 'settings:write', label: 'Edit Live Portal Statistics, Contact & Quality Policy', area: 'Portal Stats & Settings' },
  { key: 'translations:write', label: 'Edit Multilingual Translations (EN / SI / TA)', area: 'Multilingual CMS' },
  { key: 'audit:read', label: 'View Institutional Audit Logs', area: 'Audit Logs' },
] as const;

function isDistrictScopedUser(user: NonNullable<Express.Request['user']>): boolean {
  if (user.permissions.includes('*')) return false;
  return (
    user.role === 'District Student Manager' ||
    Boolean(user.assignedDistrict) ||
    Boolean(user.assignedInstitutionId)
  );
}

function matchesUserAssignment(appRow: any, user: NonNullable<Express.Request['user']>): boolean {
  if (!isDistrictScopedUser(user)) return true;
  const appDistrict = String(appRow.assigned_district || appRow.district || '').trim().toLowerCase();
  const userDistrict = String(user.assignedDistrict || '').trim().toLowerCase();
  const appInstId = Number(appRow.assigned_institution_id || appRow.institution_id || 0);
  const userInstId = Number(user.assignedInstitutionId || 0);

  if (Number(appRow.assigned_manager_id || 0) === Number(user.id)) return true;
  if (userInstId > 0 && appInstId === userInstId) return true;
  if (userDistrict && appDistrict === userDistrict) return true;
  return false;
}

// 1. Admin Dashboard Overview & Analytics
router.get('/overview', (req, res) => {
  const db = getDb();
  const scoped = isDistrictScopedUser(req.user!);
  const allApps = db
    .prepare(
      'SELECT id, reference_number, full_name, course_title, district, institution_id, institution_name, assigned_district, assigned_institution_id, assigned_institution_name, assigned_manager_id, assigned_manager_name, status, submitted_at FROM course_applications ORDER BY submitted_at DESC'
    )
    .all() as any[];

  const visibleApps = scoped ? allApps.filter((a) => matchesUserAssignment(a, req.user!)) : allApps;
  const recentApplications = visibleApps.slice(0, 8);
  const statusMap = new Map<string, number>();
  for (const a of visibleApps) {
    statusMap.set(a.status, (statusMap.get(a.status) || 0) + 1);
  }
  const applicationsByStatus = Array.from(statusMap.entries()).map(([status, count]) => ({ status, count }));

  const totalCourses = (db.prepare('SELECT COUNT(*) as c FROM courses WHERE is_active = 1').get() as any).c;
  const pendingVerificationCourses = (db.prepare(`SELECT COUNT(*) as c FROM courses WHERE verification_status != 'verified'`).get() as any).c;
  const totalInstitutions = (db.prepare('SELECT COUNT(*) as c FROM training_institutions WHERE is_active = 1').get() as any).c;
  const totalApplications = visibleApps.length;
  const totalNews = (db.prepare('SELECT COUNT(*) as c FROM news_posts').get() as any).c;
  const totalDownloads = (db.prepare('SELECT COUNT(*) as c FROM downloads').get() as any).c;
  const openInquiries = (db.prepare(`SELECT COUNT(*) as c FROM contact_inquiries WHERE status = 'Open'`).get() as any).c;
  const partnerInquiries = (db.prepare('SELECT COUNT(*) as c FROM partner_inquiries').get() as any).c;
  const recentAuditLogs = req.user!.permissions.includes('*') || req.user!.permissions.includes('audit:read')
    ? db.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 12').all()
    : [];

  res.json({
    scopedDistrict: scoped ? (req.user!.assignedDistrict || 'Assigned Centre') : null,
    counts: {
      totalCourses,
      pendingVerificationCourses,
      totalInstitutions,
      totalApplications,
      totalNews,
      totalDownloads,
      openInquiries,
      partnerInquiries,
    },
    applicationsByStatus,
    recentApplications,
    recentAuditLogs,
  });
});

// 2. Courses Management
router.get('/courses', requirePermission('courses:read'), (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT c.*, cat.name as category_name FROM courses c
       LEFT JOIN course_categories cat ON c.category_id = cat.id ORDER BY c.id DESC`
    )
    .all() as any[];
  res.json(
    rows.map((r) => ({
      ...r,
      available_districts: parseJsonSafe<string[]>(r.available_districts_json, ['All Districts']),
      features: parseJsonSafe<string[]>(r.features_json, []),
      requirements: parseJsonSafe<string[]>(r.requirements_json, []),
      local_careers: parseJsonSafe<string[]>(r.local_careers_json, []),
      international_careers: parseJsonSafe<string[]>(r.international_careers_json, []),
      career_development: parseJsonSafe<string[]>(r.career_development_json, []),
    }))
  );
});

router.post('/courses', requirePermission('courses:write'), (req, res) => {
  const b = req.body;
  if (!b.title || !b.code) {
    res.status(400).json({ error: 'Course title and code are required' });
    return;
  }
  const db = getDb();
  const feeAmount = b.fee_amount !== undefined && b.fee_amount !== '' && b.fee_amount !== null ? Number(b.fee_amount) : null;
  const feeVerified = b.fee_verified ? 1 : 0;
  const districts = toStringArray(b.available_districts);
  const result = db
    .prepare(
      `INSERT INTO courses (
        category_id, title, title_en, title_si, title_ta, code, description, description_en,
        description_si, description_ta, nvq_level, training_type, study_mode, is_free,
        fee_verified, fee_amount, fee_display, registration_fee_display, exam_fee_display,
        materials_fee_display, installment_info, duration_display, available_districts_json,
        thumbnail, background_image, syllabus_url, certification, features_json, requirements_json,
        local_careers_json, international_careers_json, application_open, current_intake,
        verification_status, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      Number(b.category_id || 1),
      sanitizeText(b.title, 200),
      sanitizeText(b.title_en || b.title, 200),
      sanitizeText(b.title_si || '', 200),
      sanitizeText(b.title_ta || '', 200),
      sanitizeText(b.code, 40),
      sanitizeText(b.description || '', 4000),
      sanitizeText(b.description_en || b.description || '', 4000),
      sanitizeText(b.description_si || '', 4000),
      sanitizeText(b.description_ta || '', 4000),
      sanitizeText(b.nvq_level || 'nvq4', 20),
      sanitizeText(b.training_type || 'ebt', 20),
      sanitizeText(b.study_mode || 'Full-time', 60),
      b.is_free ? 1 : 0,
      feeVerified,
      feeAmount,
      sanitizeText(b.fee_display || (feeVerified && feeAmount !== null ? `Rs. ${feeAmount.toLocaleString()}` : 'Course fee information is currently being updated. Please contact the relevant NAITA training centre.'), 300),
      sanitizeText(b.registration_fee_display || '', 100),
      sanitizeText(b.exam_fee_display || '', 100),
      sanitizeText(b.materials_fee_display || '', 100),
      sanitizeText(b.installment_info || '', 300),
      sanitizeText(b.duration_display || 'Duration pending official confirmation', 100),
      JSON.stringify(districts.length > 0 ? districts : ['All Districts']),
      sanitizeText(b.thumbnail || '', 500),
      sanitizeText(b.background_image || '', 500),
      sanitizeText(b.syllabus_url || '', 500),
      sanitizeText(b.certification || '', 300),
      JSON.stringify(toStringArray(b.features)),
      JSON.stringify(toStringArray(b.requirements)),
      JSON.stringify(toStringArray(b.local_careers)),
      JSON.stringify(toStringArray(b.international_careers)),
      b.application_open === false ? 0 : 1,
      sanitizeText(b.current_intake || '2026 Intake', 100),
      feeVerified ? 'verified' : 'pending_verification',
      b.is_active === false ? 0 : 1
    );

  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'CREATE_COURSE',
    resourceType: 'courses',
    resourceId: Number(result.lastInsertRowid),
    details: { title: b.title, code: b.code },
    ipAddress: req.ip,
  });

  res.status(201).json({ id: Number(result.lastInsertRowid), success: true });
});

router.put('/courses/:id', requirePermission('courses:write'), (req, res) => {
  const id = Number(req.params.id);
  const b = req.body;
  const db = getDb();
  const existing = db.prepare('SELECT id FROM courses WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Course not found' });
    return;
  }

  const feeVerified = b.fee_verified ? 1 : 0;
  const feeAmount = b.fee_amount !== undefined && b.fee_amount !== '' && b.fee_amount !== null ? Number(b.fee_amount) : null;

  db.prepare(
    `UPDATE courses SET
      code = COALESCE(?, code),
      title = COALESCE(?, title),
      title_en = COALESCE(?, title_en),
      title_si = COALESCE(?, title_si),
      title_ta = COALESCE(?, title_ta),
      category_id = COALESCE(?, category_id),
      nvq_level = COALESCE(?, nvq_level),
      training_type = COALESCE(?, training_type),
      study_mode = COALESCE(?, study_mode),
      duration_display = COALESCE(?, duration_display),
      is_free = COALESCE(?, is_free),
      fee_verified = ?,
      fee_amount = ?,
      fee_display = COALESCE(?, fee_display),
      registration_fee_display = COALESCE(?, registration_fee_display),
      exam_fee_display = COALESCE(?, exam_fee_display),
      materials_fee_display = COALESCE(?, materials_fee_display),
      installment_info = COALESCE(?, installment_info),
      certification = COALESCE(?, certification),
      description = COALESCE(?, description),
      description_en = COALESCE(?, description_en),
      description_si = COALESCE(?, description_si),
      description_ta = COALESCE(?, description_ta),
      thumbnail = COALESCE(?, thumbnail),
      background_image = COALESCE(?, background_image),
      syllabus_url = COALESCE(?, syllabus_url),
      available_districts_json = COALESCE(?, available_districts_json),
      features_json = COALESCE(?, features_json),
      requirements_json = COALESCE(?, requirements_json),
      local_careers_json = COALESCE(?, local_careers_json),
      international_careers_json = COALESCE(?, international_careers_json),
      application_open = COALESCE(?, application_open),
      current_intake = COALESCE(?, current_intake),
      verification_status = ?,
      is_active = COALESCE(?, is_active),
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    b.code ? sanitizeText(b.code, 40) : null,
    b.title ? sanitizeText(b.title, 200) : null,
    b.title_en !== undefined ? sanitizeText(b.title_en || b.title, 200) : (b.title ? sanitizeText(b.title, 200) : null),
    b.title_si !== undefined ? sanitizeText(b.title_si, 200) : null,
    b.title_ta !== undefined ? sanitizeText(b.title_ta, 200) : null,
    b.category_id ? Number(b.category_id) : null,
    b.nvq_level ? sanitizeText(b.nvq_level, 20) : null,
    b.training_type ? sanitizeText(b.training_type, 20) : null,
    b.study_mode ? sanitizeText(b.study_mode, 60) : null,
    b.duration_display ? sanitizeText(b.duration_display, 100) : null,
    b.is_free !== undefined ? (b.is_free ? 1 : 0) : null,
    feeVerified,
    feeAmount,
    b.fee_display ? sanitizeText(b.fee_display, 300) : null,
    b.registration_fee_display !== undefined ? sanitizeText(b.registration_fee_display, 100) : null,
    b.exam_fee_display !== undefined ? sanitizeText(b.exam_fee_display, 100) : null,
    b.materials_fee_display !== undefined ? sanitizeText(b.materials_fee_display, 100) : null,
    b.installment_info !== undefined ? sanitizeText(b.installment_info, 300) : null,
    b.certification !== undefined ? sanitizeText(b.certification, 300) : null,
    b.description !== undefined ? sanitizeText(b.description, 4000) : null,
    b.description !== undefined ? sanitizeText(b.description, 4000) : null,
    b.description_si !== undefined ? sanitizeText(b.description_si, 4000) : null,
    b.description_ta !== undefined ? sanitizeText(b.description_ta, 4000) : null,
    b.thumbnail !== undefined ? sanitizeText(b.thumbnail, 500) : null,
    b.background_image !== undefined ? sanitizeText(b.background_image, 500) : null,
    b.syllabus_url !== undefined ? sanitizeText(b.syllabus_url, 500) : null,
    b.available_districts !== undefined ? JSON.stringify(toStringArray(b.available_districts)) : null,
    b.features !== undefined ? JSON.stringify(toStringArray(b.features)) : null,
    b.requirements !== undefined ? JSON.stringify(toStringArray(b.requirements)) : null,
    b.local_careers !== undefined ? JSON.stringify(toStringArray(b.local_careers)) : null,
    b.international_careers !== undefined ? JSON.stringify(toStringArray(b.international_careers)) : null,
    b.application_open !== undefined ? (b.application_open ? 1 : 0) : null,
    b.current_intake !== undefined ? sanitizeText(b.current_intake, 100) : null,
    b.verification_status || (feeVerified ? 'verified' : 'pending_verification'),
    b.is_active !== undefined ? (b.is_active ? 1 : 0) : null,
    id
  );

  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'UPDATE_COURSE',
    resourceType: 'courses',
    resourceId: id,
    details: { fee_verified: Boolean(feeVerified), duration_display: b.duration_display },
    ipAddress: req.ip,
  });

  res.json({ success: true });
});

router.delete('/courses/:id', requirePermission('courses:write'), (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT id, title FROM courses WHERE id = ?').get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Course not found' });
    return;
  }
  const appCount = (db.prepare('SELECT COUNT(*) as c FROM course_applications WHERE course_id = ?').get(id) as any).c;
  if (appCount > 0) {
    db.prepare(`UPDATE courses SET is_active = 0, application_open = 0, updated_at = datetime('now') WHERE id = ?`).run(id);
    recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'ARCHIVE_COURSE',
      resourceType: 'courses',
      resourceId: id,
      details: { title: existing.title, reason: 'Referenced by student applications' },
      ipAddress: req.ip,
    });
    res.json({ success: true, archived: true });
    return;
  }
  db.prepare('DELETE FROM courses WHERE id = ?').run(id);
  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'DELETE_COURSE',
    resourceType: 'courses',
    resourceId: id,
    details: { title: existing.title },
    ipAddress: req.ip,
  });
  res.json({ success: true, archived: false });
});

// 3. Online Applications, District Office Assignment & Student Records Workflow
router.get('/district-managers', requirePermission('applications:read'), (_req, res) => {
  const db = getDb();
  const managers = db
    .prepare(
      `SELECT id, username, full_name, email, role_name, department, assigned_district, assigned_institution_id
       FROM users WHERE is_active = 1 AND (role_name = 'District Student Manager' OR assigned_district != '')
       ORDER BY assigned_district ASC, full_name ASC`
    )
    .all();
  res.json(managers);
});

router.get('/applications', requirePermission('applications:read'), (req, res) => {
  const db = getDb();
  const status = String(req.query.status || '').trim();
  const search = String(req.query.q || '').trim().toLowerCase();

  let rows = db.prepare('SELECT * FROM course_applications ORDER BY submitted_at DESC').all() as any[];
  if (isDistrictScopedUser(req.user!)) {
    rows = rows.filter((r) => matchesUserAssignment(r, req.user!));
  }
  if (status && status !== 'All') {
    rows = rows.filter((r) => r.status === status);
  }
  if (search) {
    rows = rows.filter(
      (r) =>
        r.reference_number.toLowerCase().includes(search) ||
        r.full_name.toLowerCase().includes(search) ||
        r.course_title.toLowerCase().includes(search) ||
        r.district.toLowerCase().includes(search)
    );
  }

  const docs = db.prepare('SELECT id, application_id, original_name, mime_type, size_bytes, uploaded_at FROM application_documents').all() as any[];
  const docsMap = new Map<number, any[]>();
  for (const d of docs) {
    const arr = docsMap.get(d.application_id) || [];
    arr.push(d);
    docsMap.set(d.application_id, arr);
  }

  res.json(rows.map((r) => ({ ...r, documents: docsMap.get(r.id) || [] })));
});

router.post('/applications', requirePermission('applications:write'), (req, res) => {
  const b = req.body;
  const courseId = Number(b.courseId || b.course_id);
  const rawDistrict = isDistrictScopedUser(req.user!) && req.user!.assignedDistrict ? req.user!.assignedDistrict : b.district;
  if (!courseId || !b.fullName || !b.email || !b.mobile || !rawDistrict) {
    res.status(400).json({ error: 'Course, full name, district, mobile, and email are required' });
    return;
  }

  const db = getDb();
  const course = db.prepare('SELECT id, title FROM courses WHERE id = ?').get(courseId) as any;
  if (!course) {
    res.status(404).json({ error: 'Selected course does not exist' });
    return;
  }

  const ref = generateApplicationReference();
  const institutionId = b.institutionId ? Number(b.institutionId) : null;
  const institutionName = sanitizeText(b.institutionName || b.institution_name || 'NAITA Head Office / Regional Centre', 200);
  const assignedDistrict = sanitizeText(b.assignedDistrict || rawDistrict, 100);
  const assignedInstId = b.assignedInstitutionId ? Number(b.assignedInstitutionId) : institutionId;
  const assignedInstName = sanitizeText(b.assignedInstitutionName || institutionName, 200);
  const matchedMgr = b.assignedManagerId
    ? (db.prepare('SELECT id, full_name FROM users WHERE id = ?').get(Number(b.assignedManagerId)) as any)
    : (db
        .prepare(
          `SELECT id, full_name FROM users
           WHERE is_active = 1 AND role_name = 'District Student Manager'
             AND (LOWER(assigned_district) = LOWER(?) OR assigned_institution_id = ?)
           ORDER BY id ASC LIMIT 1`
        )
        .get(assignedDistrict, assignedInstId ?? -1) as any);

  const status = VALID_APP_STATUSES.includes(b.status) ? b.status : 'Submitted';

  const result = db
    .prepare(
      `INSERT INTO course_applications (
        reference_number, course_id, course_title, district, institution_id, institution_name,
        full_name, date_of_birth, nationality, nic_or_passport, gender, permanent_address,
        mobile, email, education_level, ol_results, al_results, relevant_experience,
        preferred_schedule, additional_info, assigned_district, assigned_institution_id,
        assigned_institution_name, assigned_manager_id, assigned_manager_name,
        privacy_accepted, status, status_notes, reviewed_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`
    )
    .run(
      ref,
      course.id,
      course.title,
      sanitizeText(rawDistrict, 100),
      institutionId,
      institutionName,
      sanitizeText(b.fullName, 200),
      sanitizeText(b.dateOfBirth || '2000-01-01', 30),
      sanitizeText(b.nationality || 'Sri Lankan', 80),
      sanitizeText(b.nicOrPassport || '', 40),
      sanitizeText(b.gender || '', 30),
      sanitizeText(b.permanentAddress || 'Recorded by NAITA Staff Portal', 500),
      sanitizeText(b.mobile, 25),
      sanitizeText(b.email, 160),
      sanitizeText(b.educationLevel || 'G.C.E. O/L', 160),
      sanitizeText(b.olResults || '', 500),
      sanitizeText(b.alResults || '', 500),
      sanitizeText(b.relevantExperience || '', 1000),
      sanitizeText(b.preferredSchedule || 'Full-time (Weekdays)', 120),
      sanitizeText(b.additionalInfo || '', 1000),
      assignedDistrict,
      assignedInstId,
      assignedInstName,
      matchedMgr?.id ?? null,
      matchedMgr?.full_name || '',
      status,
      sanitizeText(b.statusNotes || 'Registered via Staff Portal', 1000),
      req.user!.email
    );

  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'CREATE_APPLICATION_ADMIN',
    resourceType: 'course_applications',
    resourceId: ref,
    details: { fullName: b.fullName, courseTitle: course.title, assignedDistrict },
    ipAddress: req.ip,
  });

  res.status(201).json({ id: Number(result.lastInsertRowid), referenceNumber: ref, success: true });
});

router.patch('/applications/:id/assign', requirePermission('applications:write'), (req, res) => {
  const id = Number(req.params.id);
  const b = req.body;
  const db = getDb();
  const existing = db.prepare('SELECT * FROM course_applications WHERE id = ?').get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Student application not found' });
    return;
  }
  if (!matchesUserAssignment(existing, req.user!)) {
    res.status(403).json({ error: 'You are only authorized to manage students assigned to your district.' });
    return;
  }

  const assignedDistrict = sanitizeText(b.assignedDistrict || existing.district, 100);
  let assignedInstId: number | null = b.assignedInstitutionId ? Number(b.assignedInstitutionId) : null;
  let assignedInstName = sanitizeText(b.assignedInstitutionName || '', 200);
  if (assignedInstId) {
    const inst = db.prepare('SELECT id, name FROM training_institutions WHERE id = ?').get(assignedInstId) as any;
    if (inst) assignedInstName = inst.name;
  } else if (!assignedInstName) {
    assignedInstName = existing.institution_name;
    assignedInstId = existing.institution_id ?? null;
  }

  let assignedMgrId: number | null = b.assignedManagerId ? Number(b.assignedManagerId) : null;
  let assignedMgrName = '';
  if (assignedMgrId) {
    const mgr = db.prepare('SELECT id, full_name FROM users WHERE id = ?').get(assignedMgrId) as any;
    if (mgr) assignedMgrName = mgr.full_name;
  } else {
    const autoMgr = db
      .prepare(
        `SELECT id, full_name FROM users
         WHERE is_active = 1 AND role_name = 'District Student Manager'
           AND (LOWER(assigned_district) = LOWER(?) OR assigned_institution_id = ?)
         ORDER BY id ASC LIMIT 1`
      )
      .get(assignedDistrict, assignedInstId ?? -1) as any;
    if (autoMgr) {
      assignedMgrId = autoMgr.id;
      assignedMgrName = autoMgr.full_name;
    }
  }

  db.prepare(
    `UPDATE course_applications SET
      assigned_district = ?,
      assigned_institution_id = ?,
      assigned_institution_name = ?,
      assigned_manager_id = ?,
      assigned_manager_name = ?,
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(assignedDistrict, assignedInstId, assignedInstName, assignedMgrId, assignedMgrName, id);

  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'ASSIGN_STUDENT_DISTRICT',
    resourceType: 'course_applications',
    resourceId: existing.reference_number,
    details: { assignedDistrict, assignedInstName, assignedMgrName },
    ipAddress: req.ip,
  });

  res.json({
    success: true,
    assigned_district: assignedDistrict,
    assigned_institution_id: assignedInstId,
    assigned_institution_name: assignedInstName,
    assigned_manager_id: assignedMgrId,
    assigned_manager_name: assignedMgrName,
  });
});

router.put('/applications/:id', requirePermission('applications:write'), (req, res) => {
  const id = Number(req.params.id);
  const b = req.body;
  const db = getDb();
  const existing = db.prepare('SELECT * FROM course_applications WHERE id = ?').get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Student application not found' });
    return;
  }
  if (!matchesUserAssignment(existing, req.user!)) {
    res.status(403).json({ error: 'Access denied: this student belongs to another district.' });
    return;
  }

  let courseTitle = b.course_title;
  const courseId = b.course_id ? Number(b.course_id) : null;
  if (courseId) {
    const c = db.prepare('SELECT title FROM courses WHERE id = ?').get(courseId) as any;
    if (c) courseTitle = c.title;
  }

  db.prepare(
    `UPDATE course_applications SET
      course_id = COALESCE(?, course_id),
      course_title = COALESCE(?, course_title),
      district = COALESCE(?, district),
      institution_name = COALESCE(?, institution_name),
      full_name = COALESCE(?, full_name),
      date_of_birth = COALESCE(?, date_of_birth),
      nationality = COALESCE(?, nationality),
      nic_or_passport = COALESCE(?, nic_or_passport),
      gender = COALESCE(?, gender),
      permanent_address = COALESCE(?, permanent_address),
      mobile = COALESCE(?, mobile),
      email = COALESCE(?, email),
      education_level = COALESCE(?, education_level),
      ol_results = COALESCE(?, ol_results),
      al_results = COALESCE(?, al_results),
      relevant_experience = COALESCE(?, relevant_experience),
      preferred_schedule = COALESCE(?, preferred_schedule),
      additional_info = COALESCE(?, additional_info),
      status = COALESCE(?, status),
      status_notes = COALESCE(?, status_notes),
      reviewed_by = ?,
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    courseId,
    courseTitle ? sanitizeText(courseTitle, 200) : null,
    b.district ? sanitizeText(b.district, 100) : null,
    b.institution_name ? sanitizeText(b.institution_name, 200) : null,
    b.full_name ? sanitizeText(b.full_name, 200) : null,
    b.date_of_birth ? sanitizeText(b.date_of_birth, 30) : null,
    b.nationality ? sanitizeText(b.nationality, 80) : null,
    b.nic_or_passport !== undefined ? sanitizeText(b.nic_or_passport, 40) : null,
    b.gender !== undefined ? sanitizeText(b.gender, 30) : null,
    b.permanent_address ? sanitizeText(b.permanent_address, 500) : null,
    b.mobile ? sanitizeText(b.mobile, 25) : null,
    b.email ? sanitizeText(b.email, 160) : null,
    b.education_level ? sanitizeText(b.education_level, 160) : null,
    b.ol_results !== undefined ? sanitizeText(b.ol_results, 500) : null,
    b.al_results !== undefined ? sanitizeText(b.al_results, 500) : null,
    b.relevant_experience !== undefined ? sanitizeText(b.relevant_experience, 1000) : null,
    b.preferred_schedule ? sanitizeText(b.preferred_schedule, 120) : null,
    b.additional_info !== undefined ? sanitizeText(b.additional_info, 1000) : null,
    VALID_APP_STATUSES.includes(b.status) ? b.status : null,
    b.status_notes !== undefined ? sanitizeText(b.status_notes, 1000) : null,
    req.user!.email,
    id
  );

  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'UPDATE_APPLICATION_DETAILS',
    resourceType: 'course_applications',
    resourceId: existing.reference_number,
    ipAddress: req.ip,
  });

  res.json({ success: true });
});

router.patch('/applications/:id/status', requirePermission('applications:write'), (req, res) => {
  const id = Number(req.params.id);
  const parsed = z
    .object({
      status: z.enum(VALID_APP_STATUSES),
      statusNotes: z.string().max(1000).optional().default(''),
    })
    .safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid status transition' });
    return;
  }

  const db = getDb();
  const existing = db.prepare('SELECT * FROM course_applications WHERE id = ?').get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Application not found' });
    return;
  }
  if (!matchesUserAssignment(existing, req.user!)) {
    res.status(403).json({ error: 'Access denied: student assigned to another district.' });
    return;
  }

  db.prepare(
    `UPDATE course_applications SET status = ?, status_notes = ?, reviewed_by = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(parsed.data.status, sanitizeText(parsed.data.statusNotes, 1000), req.user!.email, id);

  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'UPDATE_APPLICATION_STATUS',
    resourceType: 'course_applications',
    resourceId: existing.reference_number,
    details: { from: existing.status, to: parsed.data.status, notes: parsed.data.statusNotes },
    ipAddress: req.ip,
  });

  res.json({ success: true });
});

router.delete('/applications/:id', requirePermission('applications:write'), (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM course_applications WHERE id = ?').get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Student application not found' });
    return;
  }
  if (!matchesUserAssignment(existing, req.user!)) {
    res.status(403).json({ error: 'Access denied: student assigned to another district.' });
    return;
  }

  const docs = db.prepare('SELECT stored_filename FROM application_documents WHERE application_id = ?').all(id) as any[];
  for (const d of docs) {
    const fp = path.join(env.uploadDir, 'applications', path.basename(d.stored_filename));
    if (fs.existsSync(fp)) {
      try {
        fs.unlinkSync(fp);
      } catch {
        // ignore missing file cleanup errors
      }
    }
  }

  db.prepare('DELETE FROM course_applications WHERE id = ?').run(id);
  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'DELETE_APPLICATION',
    resourceType: 'course_applications',
    resourceId: existing.reference_number,
    details: { full_name: existing.full_name },
    ipAddress: req.ip,
  });
  res.json({ success: true });
});

// Protected Applicant Document Download (never exposed publicly!)
router.get('/applications/documents/:docId', requirePermission('applications:read'), (req, res) => {
  const db = getDb();
  const doc = db.prepare('SELECT * FROM application_documents WHERE id = ?').get(Number(req.params.docId)) as any;
  if (!doc) {
    res.status(404).json({ error: 'Document not found' });
    return;
  }
  const appRow = db.prepare('SELECT * FROM course_applications WHERE id = ?').get(doc.application_id) as any;
  if (appRow && !matchesUserAssignment(appRow, req.user!)) {
    res.status(403).json({ error: 'Access denied to applicant documents outside your assigned district.' });
    return;
  }
  const filePath = path.join(env.uploadDir, 'applications', path.basename(doc.stored_filename));
  if (!fs.existsSync(filePath)) {
    res.status(404).json({ error: 'Stored file missing' });
    return;
  }
  res.download(filePath, doc.original_name);
});

// 4. Institutions & District Offices Management
router.get('/institutions', requirePermission('institutions:read'), (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM training_institutions ORDER BY display_order ASC, id ASC').all() as any[];
  res.json(
    rows.map((r) => ({
      ...r,
      facilities: parseJsonSafe<string[]>(r.facilities_json, []),
    }))
  );
});

router.post('/institutions', requirePermission('institutions:write'), (req, res) => {
  const b = req.body;
  if (!b.name || !b.district) {
    res.status(400).json({ error: 'Institution name and district are required' });
    return;
  }
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO training_institutions (
        name, name_en, name_si, name_ta, institution_type, district, city,
        address, address_en, address_si, address_ta, email, website, phone1, phone2,
        google_map_link, latitude, longitude, head_name, head_position, opening_hours,
        facilities_json, image_url, verification_status, display_order, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      sanitizeText(b.name, 200),
      sanitizeText(b.name_en || b.name, 200),
      sanitizeText(b.name_si || '', 200),
      sanitizeText(b.name_ta || '', 200),
      sanitizeText(b.institution_type || 'Training Centre', 100),
      sanitizeText(b.district, 100),
      sanitizeText(b.city || '', 100),
      sanitizeText(b.address || '', 500),
      sanitizeText(b.address_en || b.address || '', 500),
      sanitizeText(b.address_si || '', 500),
      sanitizeText(b.address_ta || '', 500),
      sanitizeText(b.email || '', 160),
      sanitizeText(b.website || '', 300),
      sanitizeText(b.phone1 || '', 40),
      sanitizeText(b.phone2 || '', 40),
      sanitizeText(b.google_map_link || '', 500),
      b.latitude !== undefined && b.latitude !== '' && b.latitude !== null ? Number(b.latitude) : null,
      b.longitude !== undefined && b.longitude !== '' && b.longitude !== null ? Number(b.longitude) : null,
      sanitizeText(b.head_name || '', 160),
      sanitizeText(b.head_position || 'Officer in Charge', 160),
      sanitizeText(b.opening_hours || 'Weekdays: 8:30 AM - 4:15 PM', 160),
      JSON.stringify(toStringArray(b.facilities)),
      sanitizeText(b.image_url || '', 500),
      sanitizeText(b.verification_status || 'verified', 40),
      Number(b.display_order || 99),
      b.is_active === false ? 0 : 1
    );

  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'CREATE_INSTITUTION',
    resourceType: 'training_institutions',
    resourceId: Number(result.lastInsertRowid),
    details: { name: b.name, district: b.district },
    ipAddress: req.ip,
  });
  res.status(201).json({ id: Number(result.lastInsertRowid), success: true });
});

router.put('/institutions/:id', requirePermission('institutions:write'), (req, res) => {
  const id = Number(req.params.id);
  const b = req.body;
  const db = getDb();
  const existing = db.prepare('SELECT id FROM training_institutions WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Institution not found' });
    return;
  }

  db.prepare(
    `UPDATE training_institutions SET
      name = COALESCE(?, name),
      name_en = COALESCE(?, name_en),
      name_si = COALESCE(?, name_si),
      name_ta = COALESCE(?, name_ta),
      institution_type = COALESCE(?, institution_type),
      district = COALESCE(?, district),
      city = COALESCE(?, city),
      address = COALESCE(?, address),
      address_en = COALESCE(?, address_en),
      email = COALESCE(?, email),
      website = COALESCE(?, website),
      phone1 = COALESCE(?, phone1),
      phone2 = COALESCE(?, phone2),
      google_map_link = COALESCE(?, google_map_link),
      latitude = COALESCE(?, latitude),
      longitude = COALESCE(?, longitude),
      head_name = COALESCE(?, head_name),
      head_position = COALESCE(?, head_position),
      opening_hours = COALESCE(?, opening_hours),
      facilities_json = COALESCE(?, facilities_json),
      image_url = COALESCE(?, image_url),
      verification_status = COALESCE(?, verification_status),
      display_order = COALESCE(?, display_order),
      is_active = COALESCE(?, is_active)
     WHERE id = ?`
  ).run(
    b.name ? sanitizeText(b.name, 200) : null,
    b.name_en !== undefined ? sanitizeText(b.name_en || b.name, 200) : (b.name ? sanitizeText(b.name, 200) : null),
    b.name_si !== undefined ? sanitizeText(b.name_si, 200) : null,
    b.name_ta !== undefined ? sanitizeText(b.name_ta, 200) : null,
    b.institution_type ? sanitizeText(b.institution_type, 100) : null,
    b.district ? sanitizeText(b.district, 100) : null,
    b.city !== undefined ? sanitizeText(b.city, 100) : null,
    b.address !== undefined ? sanitizeText(b.address, 500) : null,
    b.address !== undefined ? sanitizeText(b.address, 500) : null,
    b.email !== undefined ? sanitizeText(b.email, 160) : null,
    b.website !== undefined ? sanitizeText(b.website, 300) : null,
    b.phone1 !== undefined ? sanitizeText(b.phone1, 40) : null,
    b.phone2 !== undefined ? sanitizeText(b.phone2, 40) : null,
    b.google_map_link !== undefined ? sanitizeText(b.google_map_link, 500) : null,
    b.latitude !== undefined && b.latitude !== '' && b.latitude !== null ? Number(b.latitude) : null,
    b.longitude !== undefined && b.longitude !== '' && b.longitude !== null ? Number(b.longitude) : null,
    b.head_name !== undefined ? sanitizeText(b.head_name, 160) : null,
    b.head_position !== undefined ? sanitizeText(b.head_position, 160) : null,
    b.opening_hours !== undefined ? sanitizeText(b.opening_hours, 160) : null,
    b.facilities !== undefined ? JSON.stringify(toStringArray(b.facilities)) : null,
    b.image_url !== undefined ? sanitizeText(b.image_url, 500) : null,
    b.verification_status ? sanitizeText(b.verification_status, 40) : null,
    b.display_order !== undefined && b.display_order !== '' ? Number(b.display_order) : null,
    b.is_active !== undefined ? (b.is_active ? 1 : 0) : null,
    id
  );

  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'UPDATE_INSTITUTION',
    resourceType: 'training_institutions',
    resourceId: id,
    ipAddress: req.ip,
  });
  res.json({ success: true });
});

router.delete('/institutions/:id', requirePermission('institutions:write'), (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT id, name FROM training_institutions WHERE id = ?').get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Institution not found' });
    return;
  }
  db.prepare('DELETE FROM training_institutions WHERE id = ?').run(id);
  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'DELETE_INSTITUTION',
    resourceType: 'training_institutions',
    resourceId: id,
    details: { name: existing.name },
    ipAddress: req.ip,
  });
  res.json({ success: true });
});

// 5. Governance / Ministerial Oversight / Board & Director Profiles
router.get('/profiles', (_req, res) => {
  const db = getDb();
  res.json(db.prepare('SELECT * FROM governance_profiles ORDER BY display_order ASC, id ASC').all());
});

router.post('/profiles', requirePermission('profiles:write'), (req, res) => {
  const b = req.body;
  if (!b.name || !b.role_title) {
    res.status(400).json({ error: 'Member name and role title are required' });
    return;
  }
  const db = getDb();
  const validGroups = new Set(['oversight', 'board', 'executive', 'director', 'assistant_director', 'officer']);
  const groupType = validGroups.has(b.group_type) ? b.group_type : 'board';
  const result = db
    .prepare(
      `INSERT INTO governance_profiles (
        group_type, role_title, name, designation, department, responsibilities,
        email, phone1, phone2, profile_pic_url, bio, appointment_info,
        is_vacant, verification_status, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      groupType,
      sanitizeText(b.role_title, 200),
      sanitizeText(b.name, 200),
      sanitizeText(b.designation || '', 200),
      sanitizeText(b.department || '', 200),
      sanitizeText(b.responsibilities || '', 1000),
      sanitizeText(b.email || '', 160),
      sanitizeText(b.phone1 || '', 40),
      sanitizeText(b.phone2 || '', 40),
      sanitizeText(b.profile_pic_url || '', 500),
      sanitizeText(b.bio || '', 2000),
      sanitizeText(b.appointment_info || '', 500),
      b.is_vacant ? 1 : 0,
      sanitizeText(b.verification_status || 'verified', 40),
      Number(b.display_order ?? 50)
    );

  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'CREATE_GOVERNANCE_PROFILE',
    resourceType: 'governance_profiles',
    resourceId: Number(result.lastInsertRowid),
    details: { name: b.name, role_title: b.role_title, group_type: groupType },
    ipAddress: req.ip,
  });
  res.status(201).json({ id: Number(result.lastInsertRowid), success: true });
});

router.put('/profiles/:id', requirePermission('profiles:write'), (req, res) => {
  const id = Number(req.params.id);
  const b = req.body;
  const db = getDb();
  const existing = db.prepare('SELECT id FROM governance_profiles WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Profile not found' });
    return;
  }
  const validGroups = new Set(['oversight', 'board', 'executive', 'director', 'assistant_director', 'officer']);
  const groupType = b.group_type && validGroups.has(b.group_type) ? b.group_type : null;

  db.prepare(
    `UPDATE governance_profiles SET
      group_type = COALESCE(?, group_type),
      name = COALESCE(?, name),
      role_title = COALESCE(?, role_title),
      designation = COALESCE(?, designation),
      department = COALESCE(?, department),
      responsibilities = COALESCE(?, responsibilities),
      email = COALESCE(?, email),
      phone1 = COALESCE(?, phone1),
      phone2 = COALESCE(?, phone2),
      profile_pic_url = COALESCE(?, profile_pic_url),
      bio = COALESCE(?, bio),
      appointment_info = COALESCE(?, appointment_info),
      is_vacant = COALESCE(?, is_vacant),
      verification_status = COALESCE(?, verification_status),
      display_order = COALESCE(?, display_order)
     WHERE id = ?`
  ).run(
    groupType,
    b.name ? sanitizeText(b.name, 200) : null,
    b.role_title ? sanitizeText(b.role_title, 200) : null,
    b.designation !== undefined ? sanitizeText(b.designation, 200) : null,
    b.department !== undefined ? sanitizeText(b.department, 200) : null,
    b.responsibilities !== undefined ? sanitizeText(b.responsibilities, 1000) : null,
    b.email !== undefined ? sanitizeText(b.email, 160) : null,
    b.phone1 !== undefined ? sanitizeText(b.phone1, 40) : null,
    b.phone2 !== undefined ? sanitizeText(b.phone2, 40) : null,
    b.profile_pic_url !== undefined ? sanitizeText(b.profile_pic_url, 500) : null,
    b.bio !== undefined ? sanitizeText(b.bio, 2000) : null,
    b.appointment_info !== undefined ? sanitizeText(b.appointment_info, 500) : null,
    b.is_vacant !== undefined ? (b.is_vacant ? 1 : 0) : null,
    b.verification_status ? sanitizeText(b.verification_status, 40) : null,
    b.display_order !== undefined && b.display_order !== '' ? Number(b.display_order) : null,
    id
  );

  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'UPDATE_GOVERNANCE_PROFILE',
    resourceType: 'governance_profiles',
    resourceId: id,
    ipAddress: req.ip,
  });
  res.json({ success: true });
});

router.delete('/profiles/:id', requirePermission('profiles:write'), (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT id, name, role_title FROM governance_profiles WHERE id = ?').get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Profile not found' });
    return;
  }
  db.prepare('DELETE FROM governance_profiles WHERE id = ?').run(id);
  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'DELETE_GOVERNANCE_PROFILE',
    resourceType: 'governance_profiles',
    resourceId: id,
    details: { name: existing.name, role_title: existing.role_title },
    ipAddress: req.ip,
  });
  res.json({ success: true });
});

// 6. News, Notices & Events Management
router.get('/news', requirePermission('news:read'), (_req, res) => {
  const db = getDb();
  res.json(db.prepare('SELECT * FROM news_posts ORDER BY published_date DESC').all());
});

router.post('/news', requirePermission('news:write'), (req, res) => {
  const b = req.body;
  if (!b.title || !b.content) {
    res.status(400).json({ error: 'Headline and article content are required' });
    return;
  }
  const slug =
    sanitizeText(b.slug || b.title, 120)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') +
    '-' +
    Date.now().toString().slice(-4);

  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO news_posts (title, slug, post_type, category_name, summary, content, author_department, featured_image, status, published_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      sanitizeText(b.title, 250),
      slug,
      sanitizeText(b.post_type || 'NW', 10),
      sanitizeText(b.category_name || 'Institutional News', 100),
      sanitizeText(b.summary || String(b.content).replace(/<[^>]+>/g, ' ').slice(0, 220), 300),
      sanitizeText(b.content, 20000),
      sanitizeText(b.author_department || 'NAITA Media Unit', 160),
      sanitizeText(b.featured_image || '/naita-assets/media/news_images/start_the_work.jpg', 500),
      sanitizeText(b.status || 'published', 30),
      b.published_date || new Date().toISOString()
    );

  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'CREATE_NEWS',
    resourceType: 'news_posts',
    resourceId: Number(result.lastInsertRowid),
    details: { title: b.title, post_type: b.post_type },
    ipAddress: req.ip,
  });
  res.status(201).json({ id: Number(result.lastInsertRowid), slug, success: true });
});

// 7. Downloads Management
router.post('/downloads', requirePermission('downloads:write'), (req, res) => {
  const b = req.body;
  if (!b.title || !b.file_url) {
    res.status(400).json({ error: 'Title and document URL are required' });
    return;
  }
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO downloads (title, category, language, file_url, file_format, file_size, published_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      sanitizeText(b.title, 200),
      sanitizeText(b.category || 'Publications & Notices', 80),
      sanitizeText(b.language || 'English', 40),
      sanitizeText(b.file_url, 500),
      sanitizeText(b.file_format || 'PDF', 20),
      sanitizeText(b.file_size || 'Official Document', 40),
      b.published_date || new Date().toISOString().slice(0, 10)
    );

  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'CREATE_DOWNLOAD',
    resourceType: 'downloads',
    resourceId: Number(result.lastInsertRowid),
    ipAddress: req.ip,
  });
  res.status(201).json({ id: Number(result.lastInsertRowid), success: true });
});

// 8. Inquiries & Employer Partnerships
router.get('/inquiries', requirePermission('applications:read'), (_req, res) => {
  const db = getDb();
  const contactInquiries = db.prepare('SELECT * FROM contact_inquiries ORDER BY created_at DESC').all();
  const partnerInquiries = db.prepare('SELECT * FROM partner_inquiries ORDER BY created_at DESC').all();
  res.json({ contactInquiries, partnerInquiries });
});

// 9. Multilingual Translation Overrides
router.post('/translations', requirePermission('translations:write'), (req, res) => {
  const parsed = z
    .object({
      lang: z.enum(['en', 'si', 'ta']),
      nsKey: z.string().min(2).max(120),
      value: z.string().min(1).max(2000),
    })
    .safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid translation entry' });
    return;
  }
  const db = getDb();
  db.prepare(
    `INSERT INTO translations (lang, ns_key, value) VALUES (?, ?, ?)
     ON CONFLICT(lang, ns_key) DO UPDATE SET value = excluded.value`
  ).run(parsed.data.lang, parsed.data.nsKey, sanitizeText(parsed.data.value, 2000));

  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'UPSERT_TRANSLATION',
    resourceType: 'translations',
    resourceId: `${parsed.data.lang}:${parsed.data.nsKey}`,
    ipAddress: req.ip,
  });
  res.json({ success: true });
});

// 10. Staff & Dynamic Role/Permission Area Management (Strictly Restricted to Super Administrator)
router.get('/users', requireSuperAdmin, (_req, res) => {
  const db = getDb();
  const users = db
    .prepare(
      'SELECT id, username, email, full_name, role_name, department, assigned_district, assigned_institution_id, is_active, created_at, last_login_at FROM users ORDER BY id ASC'
    )
    .all();
  const roles = db.prepare('SELECT * FROM roles ORDER BY rowid ASC').all();
  res.json({ users, roles, permissionAreas: PORTAL_PERMISSION_AREAS });
});

router.get('/roles', requireSuperAdmin, (_req, res) => {
  const db = getDb();
  const roles = db.prepare('SELECT * FROM roles ORDER BY rowid ASC').all();
  res.json({ roles, permissionAreas: PORTAL_PERMISSION_AREAS });
});

router.post('/roles', requireSuperAdmin, (req, res) => {
  const parsed = z
    .object({
      name: z.string().min(2).max(80),
      description: z.string().min(2).max(300),
      permissions: z.array(z.string().min(1)).default([]),
    })
    .safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid role name, description, and permissions list are required.' });
    return;
  }

  const db = getDb();
  const cleanName = sanitizeText(parsed.data.name, 80);
  const roleId = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  const existing = db.prepare('SELECT id FROM roles WHERE LOWER(name) = LOWER(?) OR id = ?').get(cleanName, roleId);
  if (existing) {
    res.status(400).json({ error: 'A role with this name already exists.' });
    return;
  }

  const validPermSet = new Set<string>(PORTAL_PERMISSION_AREAS.map((a) => a.key));
  const perms = Array.from(new Set(parsed.data.permissions.filter((p) => validPermSet.has(p))));

  db.prepare(`INSERT INTO roles (id, name, description, permissions_json) VALUES (?, ?, ?, ?)`).run(
    roleId,
    cleanName,
    sanitizeText(parsed.data.description, 300),
    JSON.stringify(perms)
  );

  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'CREATE_RBAC_ROLE',
    resourceType: 'roles',
    resourceId: roleId,
    details: { name: cleanName, permissions: perms },
    ipAddress: req.ip,
  });
  res.status(201).json({ id: roleId, name: cleanName, permissions: perms, success: true });
});

router.put('/roles/:id', requireSuperAdmin, (req, res) => {
  const roleId = String(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM roles WHERE id = ?').get(roleId) as any;
  if (!existing) {
    res.status(404).json({ error: 'Role not found' });
    return;
  }
  if (existing.name === 'Super Administrator') {
    res.status(400).json({ error: 'Super Administrator always retains full system permissions.' });
    return;
  }

  const b = req.body;
  const validPermSet = new Set<string>(PORTAL_PERMISSION_AREAS.map((a) => a.key));
  const existingPerms: string[] = parseJsonSafe<string[]>(existing.permissions_json, []);
  const nextPerms = Array.isArray(b.permissions)
    ? Array.from(
        new Set(
          b.permissions.filter(
            (p: string) => validPermSet.has(p) || p.endsWith(':*')
          )
        )
      )
    : existingPerms;

  const nextDesc = b.description !== undefined ? sanitizeText(b.description, 300) : existing.description;

  db.prepare(`UPDATE roles SET description = ?, permissions_json = ? WHERE id = ?`).run(
    nextDesc,
    JSON.stringify(nextPerms),
    roleId
  );

  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'UPDATE_RBAC_ROLE_AREAS',
    resourceType: 'roles',
    resourceId: roleId,
    details: { role: existing.name, permissions: nextPerms },
    ipAddress: req.ip,
  });
  res.json({ success: true, permissions: nextPerms });
});

router.delete('/roles/:id', requireSuperAdmin, (req, res) => {
  const roleId = String(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM roles WHERE id = ?').get(roleId) as any;
  if (!existing) {
    res.status(404).json({ error: 'Role not found' });
    return;
  }
  if (existing.name === 'Super Administrator' || existing.name === 'District Student Manager') {
    res.status(400).json({ error: 'Core institutional roles cannot be deleted.' });
    return;
  }
  const inUse = (db.prepare('SELECT COUNT(*) as c FROM users WHERE role_name = ?').get(existing.name) as any).c;
  if (inUse > 0) {
    res.status(400).json({ error: 'Cannot delete a role currently assigned to active staff members. Reassign them first.' });
    return;
  }
  db.prepare('DELETE FROM roles WHERE id = ?').run(roleId);
  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'DELETE_RBAC_ROLE',
    resourceType: 'roles',
    resourceId: roleId,
    ipAddress: req.ip,
  });
  res.json({ success: true });
});

router.post('/users', requireSuperAdmin, (req, res) => {
  const parsed = z
    .object({
      username: z.string().min(2).max(60).optional().default(''),
      email: z.string().email(),
      fullName: z.string().min(2).max(120),
      password: z.string().min(6),
      roleName: z.string().min(2),
      department: z.string().max(120).optional().default(''),
      assignedDistrict: z.string().max(100).optional().default(''),
      assignedInstitutionId: z.coerce.number().int().positive().optional().nullable(),
    })
    .safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid staff details (valid email and password min 6 chars required)' });
    return;
  }

  const db = getDb();
  const cleanUsername = sanitizeText(parsed.data.username || parsed.data.email.split('@')[0], 60).toLowerCase();
  const existingUsername = db.prepare('SELECT id FROM users WHERE LOWER(username) = ?').get(cleanUsername);
  if (existingUsername) {
    res.status(400).json({ error: 'Username already exists. Choose a different username.' });
    return;
  }

  const hash = bcrypt.hashSync(parsed.data.password, 10);
  try {
    const result = db
      .prepare(
        `INSERT INTO users (username, email, full_name, password_hash, role_name, department, assigned_district, assigned_institution_id, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
      )
      .run(
        cleanUsername,
        parsed.data.email.toLowerCase().trim(),
        sanitizeText(parsed.data.fullName, 120),
        hash,
        parsed.data.roleName,
        sanitizeText(parsed.data.department, 120),
        sanitizeText(parsed.data.assignedDistrict || '', 100),
        parsed.data.assignedInstitutionId ?? null
      );

    recordAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      actorRole: req.user!.role,
      action: 'CREATE_ADMIN_USER',
      resourceType: 'users',
      resourceId: Number(result.lastInsertRowid),
      details: { username: cleanUsername, email: parsed.data.email, role: parsed.data.roleName, assignedDistrict: parsed.data.assignedDistrict },
      ipAddress: req.ip,
    });
    res.status(201).json({ id: Number(result.lastInsertRowid), success: true });
  } catch {
    res.status(400).json({ error: 'Email already exists or invalid role' });
  }
});

router.patch('/users/:id', requireSuperAdmin, (req, res) => {
  const id = Number(req.params.id);
  const b = req.body;
  const db = getDb();
  const existing = db.prepare('SELECT id, email, username, role_name, assigned_institution_id FROM users WHERE id = ?').get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Staff account not found' });
    return;
  }

  if (id === req.user!.id && b.isActive === false) {
    res.status(400).json({ error: 'You cannot deactivate your own active Super Administrator account.' });
    return;
  }
  if (id === req.user!.id && b.roleName && b.roleName !== 'Super Administrator') {
    res.status(400).json({ error: 'You cannot demote your own active Super Administrator account.' });
    return;
  }

  let cleanEmail: string | null = null;
  if (b.email !== undefined && String(b.email).trim() !== '') {
    const emailCandidate = String(b.email).toLowerCase().trim();
    if (!z.string().email().safeParse(emailCandidate).success) {
      res.status(400).json({ error: 'Please provide a valid official email address.' });
      return;
    }
    const dupEmail = db.prepare('SELECT id FROM users WHERE LOWER(email) = ? AND id != ?').get(emailCandidate, id);
    if (dupEmail) {
      res.status(400).json({ error: 'Another staff account already uses that email address.' });
      return;
    }
    cleanEmail = emailCandidate;
  }

  let cleanUsername: string | null = null;
  if (b.username !== undefined && String(b.username).trim() !== '') {
    cleanUsername = sanitizeText(b.username, 60).toLowerCase();
    const dupUser = db.prepare('SELECT id FROM users WHERE LOWER(username) = ? AND id != ?').get(cleanUsername, id);
    if (dupUser) {
      res.status(400).json({ error: 'Another staff account already uses that username.' });
      return;
    }
  }

  const newHash = b.password && String(b.password).length >= 6 ? bcrypt.hashSync(String(b.password), 10) : null;

  db.prepare(
    `UPDATE users SET
      full_name = COALESCE(?, full_name),
      username = COALESCE(?, username),
      email = COALESCE(?, email),
      role_name = COALESCE(?, role_name),
      department = COALESCE(?, department),
      assigned_district = COALESCE(?, assigned_district),
      assigned_institution_id = ?,
      is_active = COALESCE(?, is_active),
      password_hash = COALESCE(?, password_hash)
     WHERE id = ?`
  ).run(
    b.fullName ? sanitizeText(b.fullName, 120) : null,
    cleanUsername,
    cleanEmail,
    b.roleName ? sanitizeText(b.roleName, 80) : null,
    b.department !== undefined ? sanitizeText(b.department, 120) : null,
    b.assignedDistrict !== undefined ? sanitizeText(b.assignedDistrict, 100) : null,
    b.assignedInstitutionId !== undefined
      ? (b.assignedInstitutionId ? Number(b.assignedInstitutionId) : null)
      : existing.assigned_institution_id ?? null,
    b.isActive !== undefined ? (b.isActive ? 1 : 0) : null,
    newHash,
    id
  );

  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'UPDATE_ADMIN_USER',
    resourceType: 'users',
    resourceId: id,
    details: { email: cleanEmail || existing.email, roleName: b.roleName, assignedDistrict: b.assignedDistrict, isActive: b.isActive },
    ipAddress: req.ip,
  });
  res.json({ success: true });
});

router.delete('/users/:id', requireSuperAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user!.id) {
    res.status(400).json({ error: 'You cannot delete your own active administrator account.' });
    return;
  }
  const db = getDb();
  db.prepare('DELETE FROM users WHERE id = ?').run(id);
  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'DELETE_ADMIN_USER',
    resourceType: 'users',
    resourceId: id,
    ipAddress: req.ip,
  });
  res.json({ success: true });
});

router.delete('/news/:id', requirePermission('news:write'), (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  db.prepare('DELETE FROM news_posts WHERE id = ?').run(id);
  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'DELETE_NEWS',
    resourceType: 'news_posts',
    resourceId: id,
    ipAddress: req.ip,
  });
  res.json({ success: true });
});

// 11. Website Settings & FAQs
router.get('/settings/:key', requirePermission('settings:write'), (req, res) => {
  const key = String(req.params.key);
  const db = getDb();
  const row = db.prepare('SELECT value_json FROM website_settings WHERE key = ?').get(key) as any;
  res.json(row ? JSON.parse(row.value_json) : {});
});

router.put('/settings/:key', requirePermission('settings:write'), (req, res) => {
  const key = String(req.params.key);
  const db = getDb();
  db.prepare(`INSERT OR REPLACE INTO website_settings (key, value_json, updated_at) VALUES (?, ?, datetime('now'))`).run(
    sanitizeText(key, 80),
    JSON.stringify(req.body)
  );
  recordAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'UPDATE_SETTING',
    resourceType: 'website_settings',
    resourceId: key,
    ipAddress: req.ip,
  });
  res.json({ success: true });
});

// 12. Audit Logs
router.get('/audit-logs', requirePermission('audit:read'), (_req, res) => {
  const db = getDb();
  res.json(db.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 200').all());
});

export default router;
