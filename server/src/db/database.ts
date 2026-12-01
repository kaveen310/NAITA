import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { env } from '../config/env.js';

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  fs.mkdirSync(path.dirname(env.sqlitePath), { recursive: true });
  const db = new DatabaseSync(env.sqlitePath);
  db.exec(env.dbDriver === 'firestore' ? 'PRAGMA journal_mode = DELETE;' : 'PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  initializeSchema(db);
  const safeAlters = [
    `ALTER TABLE users ADD COLUMN username TEXT DEFAULT '';`,
    `ALTER TABLE users ADD COLUMN assigned_district TEXT DEFAULT '';`,
    `ALTER TABLE users ADD COLUMN assigned_institution_id INTEGER;`,
    `ALTER TABLE course_applications ADD COLUMN assigned_district TEXT DEFAULT '';`,
    `ALTER TABLE course_applications ADD COLUMN assigned_institution_id INTEGER;`,
    `ALTER TABLE course_applications ADD COLUMN assigned_institution_name TEXT DEFAULT '';`,
    `ALTER TABLE course_applications ADD COLUMN assigned_manager_id INTEGER;`,
    `ALTER TABLE course_applications ADD COLUMN assigned_manager_name TEXT DEFAULT '';`,
  ];
  for (const sql of safeAlters) {
    try {
      db.exec(sql);
    } catch {
      // Column already exists
    }
  }
  dbInstance = db;
  return db;
}
export function closeDb(): void {
  if (dbInstance) {
    try {
      (dbInstance as any).close?.();
    } catch {
      // Ignore close errors
    }
    dbInstance = null;
  }
}
function initializeSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS roles (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      description TEXT NOT NULL,
      permissions_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT DEFAULT '',
      email TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role_name TEXT NOT NULL,
      department TEXT DEFAULT '',
      assigned_district TEXT DEFAULT '',
      assigned_institution_id INTEGER,
      is_active INTEGER NOT NULL DEFAULT 1,
      firebase_uid TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      last_login_at TEXT
    );

    CREATE TABLE IF NOT EXISTS course_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      name_en TEXT NOT NULL,
      name_si TEXT DEFAULT '',
      name_ta TEXT DEFAULT '',
      description TEXT DEFAULT '',
      description_en TEXT DEFAULT '',
      description_si TEXT DEFAULT '',
      description_ta TEXT DEFAULT '',
      icon TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER REFERENCES course_categories(id),
      title TEXT NOT NULL,
      title_en TEXT NOT NULL,
      title_si TEXT DEFAULT '',
      title_ta TEXT DEFAULT '',
      code TEXT NOT NULL,
      description TEXT NOT NULL,
      description_en TEXT DEFAULT '',
      description_si TEXT DEFAULT '',
      description_ta TEXT DEFAULT '',
      nvq_level TEXT DEFAULT 'both',
      training_type TEXT DEFAULT 'ebt',
      study_mode TEXT DEFAULT 'Full-time',
      is_free INTEGER NOT NULL DEFAULT 0,
      fee_verified INTEGER NOT NULL DEFAULT 0,
      fee_amount REAL,
      fee_display TEXT DEFAULT 'Fee pending official verification',
      registration_fee_amount REAL,
      registration_fee_display TEXT DEFAULT '',
      exam_fee_display TEXT DEFAULT '',
      materials_fee_display TEXT DEFAULT '',
      installment_info TEXT DEFAULT '',
      duration_display TEXT DEFAULT '',
      nvq3_duration INTEGER,
      nvq3_duration_unit TEXT,
      nvq4_duration INTEGER,
      nvq4_duration_unit TEXT,
      non_nvq_duration INTEGER,
      non_nvq_duration_unit TEXT,
      available_districts_json TEXT DEFAULT '["All Districts"]',
      institution_ids_json TEXT DEFAULT '[]',
      thumbnail TEXT DEFAULT '',
      background_image TEXT DEFAULT '',
      certification TEXT DEFAULT '',
      certification_en TEXT DEFAULT '',
      certification_si TEXT DEFAULT '',
      certification_ta TEXT DEFAULT '',
      features_json TEXT DEFAULT '[]',
      features_si_json TEXT DEFAULT '[]',
      features_ta_json TEXT DEFAULT '[]',
      requirements_json TEXT DEFAULT '[]',
      requirements_si_json TEXT DEFAULT '[]',
      requirements_ta_json TEXT DEFAULT '[]',
      syllabus_modules_json TEXT DEFAULT '[]',
      syllabus_url TEXT DEFAULT '',
      local_careers_json TEXT DEFAULT '[]',
      international_careers_json TEXT DEFAULT '[]',
      career_development_json TEXT DEFAULT '[]',
      faqs_json TEXT DEFAULT '[]',
      application_open INTEGER NOT NULL DEFAULT 1,
      current_intake TEXT DEFAULT '2026 Intake',
      verification_status TEXT DEFAULT 'pending_verification',
      verification_notes_json TEXT DEFAULT '[]',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS districts (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      province TEXT DEFAULT '',
      ds_divisions_json TEXT DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS training_institutions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      name_en TEXT NOT NULL,
      name_si TEXT DEFAULT '',
      name_ta TEXT DEFAULT '',
      institution_type TEXT NOT NULL,
      district TEXT NOT NULL,
      city TEXT DEFAULT '',
      address TEXT DEFAULT '',
      address_en TEXT DEFAULT '',
      address_si TEXT DEFAULT '',
      address_ta TEXT DEFAULT '',
      email TEXT DEFAULT '',
      website TEXT DEFAULT '',
      phone1 TEXT DEFAULT '',
      phone2 TEXT DEFAULT '',
      google_map_link TEXT DEFAULT '',
      latitude REAL,
      longitude REAL,
      head_name TEXT DEFAULT '',
      head_position TEXT DEFAULT '',
      opening_hours TEXT DEFAULT 'Weekdays: 8:30 AM - 4:15 PM',
      facilities_json TEXT DEFAULT '[]',
      image_url TEXT DEFAULT '',
      verification_status TEXT DEFAULT 'verified',
      display_order INTEGER DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS governance_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      group_type TEXT NOT NULL, -- 'oversight' | 'board' | 'executive' | 'director' | 'assistant_director' | 'officer'
      role_title TEXT NOT NULL,
      name TEXT NOT NULL,
      designation TEXT DEFAULT '',
      department TEXT DEFAULT '',
      responsibilities TEXT DEFAULT '',
      email TEXT DEFAULT '',
      phone1 TEXT DEFAULT '',
      phone2 TEXT DEFAULT '',
      profile_pic_url TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      appointment_info TEXT DEFAULT '',
      is_vacant INTEGER NOT NULL DEFAULT 0,
      verification_status TEXT DEFAULT 'verified',
      display_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      code TEXT DEFAULT '',
      parent_id INTEGER,
      head_role TEXT DEFAULT '',
      description TEXT DEFAULT '',
      email TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      display_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS course_applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_number TEXT UNIQUE NOT NULL,
      course_id INTEGER NOT NULL REFERENCES courses(id),
      course_title TEXT NOT NULL,
      district TEXT NOT NULL,
      institution_id INTEGER,
      institution_name TEXT NOT NULL,
      full_name TEXT NOT NULL,
      date_of_birth TEXT NOT NULL,
      nationality TEXT NOT NULL DEFAULT 'Sri Lankan',
      nic_or_passport TEXT DEFAULT '',
      gender TEXT DEFAULT '',
      permanent_address TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT NOT NULL,
      education_level TEXT NOT NULL,
      ol_results TEXT DEFAULT '',
      al_results TEXT DEFAULT '',
      relevant_experience TEXT DEFAULT '',
      preferred_schedule TEXT DEFAULT 'Full-time (Weekdays)',
      additional_info TEXT DEFAULT '',
      assigned_district TEXT DEFAULT '',
      assigned_institution_id INTEGER,
      assigned_institution_name TEXT DEFAULT '',
      assigned_manager_id INTEGER,
      assigned_manager_name TEXT DEFAULT '',
      privacy_accepted INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'Submitted',
      status_notes TEXT DEFAULT '',
      reviewed_by TEXT DEFAULT '',
      submitted_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS application_documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      application_id INTEGER NOT NULL REFERENCES course_applications(id) ON DELETE CASCADE,
      original_name TEXT NOT NULL,
      stored_filename TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      uploaded_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS news_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      post_type TEXT NOT NULL DEFAULT 'NW', -- 'NW' News, 'AN' Announcement, 'VC' Vacancy, 'EV' Event, 'PR' Procurement
      category_name TEXT DEFAULT 'Latest News',
      summary TEXT DEFAULT '',
      content TEXT NOT NULL,
      author_department TEXT DEFAULT 'NAITA Media & Communications Unit',
      featured_image TEXT DEFAULT '',
      gallery_json TEXT DEFAULT '[]',
      attachment_url TEXT DEFAULT '',
      has_vacancy INTEGER NOT NULL DEFAULT 0,
      views INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published',
      published_date TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      event_date TEXT NOT NULL,
      location TEXT DEFAULT 'NAITA Head Office / National Institutes',
      category TEXT DEFAULT 'Institutional Event',
      image_url TEXT DEFAULT '',
      status TEXT DEFAULT 'published'
    );

    CREATE TABLE IF NOT EXISTS downloads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      language TEXT NOT NULL DEFAULT 'English',
      file_url TEXT NOT NULL,
      file_format TEXT NOT NULL DEFAULT 'PDF',
      file_size TEXT DEFAULT 'Official Document',
      published_date TEXT DEFAULT '',
      description TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS career_opportunities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employer TEXT NOT NULL,
      job_title TEXT NOT NULL,
      industry TEXT NOT NULL,
      required_qualifications TEXT NOT NULL,
      relevant_skills TEXT DEFAULT '',
      location TEXT NOT NULL,
      deadline TEXT DEFAULT '',
      application_link TEXT DEFAULT '',
      source_of_opportunity TEXT NOT NULL,
      is_verified INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS industry_partners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      logo_url TEXT DEFAULT '',
      website TEXT DEFAULT '',
      partnership_type TEXT DEFAULT 'Regulatory & Government Partner',
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS partner_inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      organization_name TEXT NOT NULL,
      contact_person TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      industry_sector TEXT NOT NULL,
      collaboration_type TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      inquiry_type TEXT NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      district TEXT DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Open',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      course_or_institute TEXT DEFAULT '',
      avatar_url TEXT DEFAULT '',
      quote TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS faqs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      category TEXT DEFAULT 'General',
      display_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS advertisements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      image_url TEXT NOT NULL,
      link_url TEXT DEFAULT '',
      category TEXT DEFAULT 'Notice',
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS website_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS translations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lang TEXT NOT NULL,
      ns_key TEXT NOT NULL,
      value TEXT NOT NULL,
      UNIQUE(lang, ns_key)
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor_id INTEGER,
      actor_email TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      action TEXT NOT NULL,
      resource_type TEXT NOT NULL,
      resource_id TEXT DEFAULT '',
      details_json TEXT DEFAULT '{}',
      ip_address TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}
