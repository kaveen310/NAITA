import { Router } from 'express';
import { z } from 'zod';
import jwt from 'jsonwebtoken';
import { getDb } from '../db/database.js';
import { env } from '../config/env.js';
import { applicantDocumentUpload } from '../middleware/upload.js';
import { submissionRateLimiter, noStoreCache } from '../middleware/security.js';
import { generateApplicationReference } from '../utils/reference.js';
import { sanitizeText, maskIdentifier } from '../utils/sanitize.js';
import {
  buildOfficialApplicationPdf,
  createPdfDownloadToken,
  verifyPdfDownloadToken,
} from '../utils/applicationPdf.js';

const router = Router();

const ApplicationSchema = z.object({
  courseId: z.coerce.number().int().positive(),
  district: z.string().min(2).max(100),
  institutionId: z.coerce.number().int().positive().optional().nullable(),
  institutionName: z.string().min(2).max(200),
  fullName: z.string().min(3).max(200),
  dateOfBirth: z.string().min(4).max(30),
  nationality: z.string().min(2).max(80).default('Sri Lankan'),
  nicOrPassport: z.string().max(40).optional().default(''),
  gender: z.string().max(30).optional().default(''),
  permanentAddress: z.string().min(5).max(500),
  mobile: z.string().min(9).max(25),
  email: z.string().email().max(160),
  educationLevel: z.string().min(2).max(160),
  olResults: z.string().max(500).optional().default(''),
  alResults: z.string().max(500).optional().default(''),
  relevantExperience: z.string().max(1000).optional().default(''),
  preferredSchedule: z.string().min(2).max(120).default('Full-time (Weekdays)'),
  additionalInfo: z.string().max(1000).optional().default(''),
  privacyAccepted: z.union([z.literal('true'), z.literal(true)]),
});

// Submit online course application (with optional uploaded documents)
router.post(
  '/applications',
  submissionRateLimiter,
  applicantDocumentUpload.array('documents', 5),
  (req, res) => {
    try {
      const parsed = ApplicationSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Validation failed. Please review all required application fields.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const data = parsed.data;
      const db = getDb();
      const course = db
        .prepare('SELECT id, title, application_open FROM courses WHERE id = ? AND is_active = 1')
        .get(data.courseId) as any;

      if (!course) {
        res.status(404).json({ error: 'Selected course does not exist or is inactive.' });
        return;
      }
      if (!course.application_open) {
        res.status(400).json({ error: 'Applications are currently closed for this course.' });
        return;
      }

      const referenceNumber = generateApplicationReference();
      const assignedDistrict = sanitizeText(data.district, 100);
      const instId = data.institutionId ?? null;
      const assignedInstName = sanitizeText(data.institutionName, 200);
      const matchedManager = db
        .prepare(
          `SELECT id, full_name FROM users
           WHERE is_active = 1 AND role_name = 'District Student Manager'
             AND (LOWER(assigned_district) = LOWER(?) OR assigned_institution_id = ?)
           ORDER BY id ASC LIMIT 1`
        )
        .get(assignedDistrict, instId ?? -1) as any;

      const result = db
        .prepare(
          `INSERT INTO course_applications (
            reference_number, course_id, course_title, district, institution_id, institution_name,
            full_name, date_of_birth, nationality, nic_or_passport, gender, permanent_address,
            mobile, email, education_level, ol_results, al_results, relevant_experience,
            preferred_schedule, additional_info, assigned_district, assigned_institution_id,
            assigned_institution_name, assigned_manager_id, assigned_manager_name,
            privacy_accepted, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'Submitted')`
        )
        .run(
          referenceNumber,
          course.id,
          course.title,
          assignedDistrict,
          instId,
          assignedInstName,
          sanitizeText(data.fullName, 200),
          sanitizeText(data.dateOfBirth, 30),
          sanitizeText(data.nationality, 80),
          sanitizeText(data.nicOrPassport, 40),
          sanitizeText(data.gender, 30),
          sanitizeText(data.permanentAddress, 500),
          sanitizeText(data.mobile, 25),
          sanitizeText(data.email, 160).toLowerCase(),
          sanitizeText(data.educationLevel, 160),
          sanitizeText(data.olResults, 500),
          sanitizeText(data.alResults, 500),
          sanitizeText(data.relevantExperience, 1000),
          sanitizeText(data.preferredSchedule, 120),
          sanitizeText(data.additionalInfo, 1000),
          assignedDistrict,
          instId,
          assignedInstName,
          matchedManager?.id ?? null,
          matchedManager?.full_name || ''
        );

      const appId = Number(result.lastInsertRowid);
      const files = (req.files as Express.Multer.File[]) || [];
      const insertDoc = db.prepare(`
        INSERT INTO application_documents (application_id, original_name, stored_filename, mime_type, size_bytes)
        VALUES (?, ?, ?, ?, ?)
      `);
      for (const file of files) {
        insertDoc.run(appId, sanitizeText(file.originalname, 255), file.filename, file.mimetype, file.size);
      }

      const cleanEmail = sanitizeText(data.email, 160).toLowerCase();
      res.status(201).json({
        success: true,
        referenceNumber,
        status: 'Submitted',
        courseTitle: course.title,
        institutionName: data.institutionName,
        email: cleanEmail,
        submittedAt: new Date().toISOString(),
        documentsCount: files.length,
        pdfDownloadToken: createPdfDownloadToken(referenceNumber, cleanEmail),
        message: 'Your application has been securely recorded. Retain your reference number to track your status.',
      });
    } catch (err: any) {
      res.status(400).json({ error: err?.message || 'Unable to process application.' });
    }
  }
);

// Secure Applicant Status Tracking (requires matching Reference Number AND registered Mobile or Email)
const StatusLookupSchema = z.object({
  referenceNumber: z.string().min(6).max(40),
  verificationValue: z.string().min(5).max(160),
});

router.post('/applications/track', submissionRateLimiter, (req, res) => {
  const parsed = StatusLookupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide both a valid Reference Number and registered Mobile or Email.' });
    return;
  }

  const ref = sanitizeText(parsed.data.referenceNumber, 40).toUpperCase();
  const ver = sanitizeText(parsed.data.verificationValue, 160).toLowerCase();

  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, reference_number, course_title, district, institution_name, full_name,
              mobile, email, status, status_notes, submitted_at, updated_at
       FROM course_applications WHERE UPPER(reference_number) = ?`
    )
    .get(ref) as any;

  if (!row) {
    res.status(404).json({ error: 'No application matched the provided reference and verification details.' });
    return;
  }

  const cleanMobile = String(row.mobile || '').replace(/\s+/g, '').toLowerCase();
  const cleanVerMobile = ver.replace(/\s+/g, '');
  const matches = row.email.toLowerCase() === ver || cleanMobile === cleanVerMobile;

  if (!matches) {
    res.status(404).json({ error: 'No application matched the provided reference and verification details.' });
    return;
  }

  res.json({
    referenceNumber: row.reference_number,
    applicantName: row.full_name,
    courseTitle: row.course_title,
    district: row.district,
    institutionName: row.institution_name,
    maskedMobile: maskIdentifier(row.mobile),
    status: row.status,
    statusNotes: row.status_notes,
    submittedAt: row.submitted_at,
    updatedAt: row.updated_at,
    pdfDownloadToken: createPdfDownloadToken(row.reference_number, row.email),
  });
});

// Download Official NAITA Application Form PDF (with Gov + NAITA Logos, Signature & Date Spaces)
router.get('/applications/:ref/pdf', noStoreCache, (req, res) => {
  try {
    const ref = sanitizeText(req.params.ref, 40).toUpperCase();
    const token = String(req.query.token || '').trim();
    const verification = sanitizeText(String(req.query.verification || ''), 160).toLowerCase();

    const db = getDb();
    const row = db
      .prepare(`SELECT * FROM course_applications WHERE UPPER(reference_number) = ?`)
      .get(ref) as any;

    if (!row) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }

    let authorized = false;
    if (token && verifyPdfDownloadToken(row.reference_number, row.email, token)) {
      authorized = true;
    } else if (verification) {
      const cleanMobile = String(row.mobile || '').replace(/\s+/g, '').toLowerCase();
      const cleanVerMobile = verification.replace(/\s+/g, '');
      authorized = row.email.toLowerCase() === verification || cleanMobile === cleanVerMobile;
    } else {
      const header = req.headers.authorization || '';
      const bearer = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
      if (bearer) {
        try {
          const decoded = jwt.verify(bearer, env.jwtSecret) as { userId: number };
          const staff = db
            .prepare('SELECT id, is_active FROM users WHERE id = ?')
            .get(decoded.userId) as any;
          if (staff && staff.is_active) authorized = true;
        } catch {
          authorized = false;
        }
      }
    }

    if (!authorized) {
      res.status(403).json({
        error: 'Valid submission download token or applicant verification is required to download this official application PDF.',
      });
      return;
    }

    const docs = db
      .prepare('SELECT original_name, size_bytes FROM application_documents WHERE application_id = ? ORDER BY id ASC')
      .all(row.id) as { original_name: string; size_bytes: number }[];

    const pdfBuffer = buildOfficialApplicationPdf({
      ...row,
      documents: docs,
    });

    const isInline = req.query.inline === '1';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Length', String(pdfBuffer.length));
    res.setHeader(
      'Content-Disposition',
      `${isInline ? 'inline' : 'attachment'}; filename="NAITA-Application-${row.reference_number}.pdf"`
    );
    res.send(pdfBuffer);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Unable to generate application PDF.' });
  }
});

// Public Contact / Training / Support / Complaint Inquiry
const ContactSchema = z.object({
  inquiryType: z.enum(['General Inquiry', 'Training Inquiry', 'Registration Support', 'Public Feedback / Complaint']),
  fullName: z.string().min(2).max(150),
  email: z.string().email().max(160),
  phone: z.string().max(30).optional().default(''),
  district: z.string().max(80).optional().default(''),
  subject: z.string().min(3).max(200),
  message: z.string().min(10).max(3000),
});

router.post('/inquiries/contact', submissionRateLimiter, (req, res) => {
  const parsed = ContactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all required inquiry fields.', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const d = parsed.data;
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO contact_inquiries (inquiry_type, full_name, email, phone, district, subject, message)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      d.inquiryType,
      sanitizeText(d.fullName, 150),
      sanitizeText(d.email, 160),
      sanitizeText(d.phone, 30),
      sanitizeText(d.district, 80),
      sanitizeText(d.subject, 200),
      sanitizeText(d.message, 3000)
    );

  res.status(201).json({
    success: true,
    ticketId: `INQ-${result.lastInsertRowid}`,
    message: 'Your inquiry has been logged with the NAITA Public Relations & Training Support Desk.',
  });
});

// Employer / Industry Partner Collaboration Expression of Interest
const PartnerSchema = z.object({
  organizationName: z.string().min(2).max(200),
  contactPerson: z.string().min(2).max(150),
  email: z.string().email().max(160),
  phone: z.string().min(7).max(30),
  industrySector: z.string().min(2).max(160),
  collaborationType: z.string().min(2).max(160),
  message: z.string().min(10).max(3000),
});

router.post('/inquiries/partner', submissionRateLimiter, (req, res) => {
  const parsed = PartnerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all required partnership fields.', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const d = parsed.data;
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO partner_inquiries (organization_name, contact_person, email, phone, industry_sector, collaboration_type, message)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      sanitizeText(d.organizationName, 200),
      sanitizeText(d.contactPerson, 150),
      sanitizeText(d.email, 160),
      sanitizeText(d.phone, 30),
      sanitizeText(d.industrySector, 160),
      sanitizeText(d.collaborationType, 160),
      sanitizeText(d.message, 3000)
    );

  res.status(201).json({
    success: true,
    referenceId: `PARTNER-${result.lastInsertRowid}`,
    message: 'Thank you. Your industry apprenticeship collaboration request has been submitted to NAITA Planning & Industrial Training Division.',
  });
});

export default router;
