import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { getDb } from '../db/database.js';
import { requireAuth, signAuthToken } from '../middleware/auth.js';
import { authRateLimiter } from '../middleware/security.js';
import { recordAuditLog } from '../utils/audit.js';
import { getFirebaseAuth } from '../config/firebase.js';

const router = Router();

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000;
const failedLoginAttempts = new Map<string, { count: number; lockUntil: number }>();

const LoginSchema = z.object({
  email: z.string().min(2).max(160),
  password: z.string().min(4),
});

router.post('/login', authRateLimiter, (req, res) => {
  const rawBody = {
    email: req.body?.username || req.body?.email || '',
    password: req.body?.password || '',
  };
  const parsed = LoginSchema.safeParse(rawBody);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid username/email and password are required' });
    return;
  }

  const identifier = parsed.data.email.toLowerCase().trim();
  const attemptKey = `${req.ip || 'local'}:${identifier}`;
  const attemptState = failedLoginAttempts.get(attemptKey);
  if (attemptState && attemptState.lockUntil > Date.now()) {
    const remainingSec = Math.ceil((attemptState.lockUntil - Date.now()) / 1000);
    res.status(429).json({
      error: `Account temporarily locked due to repeated failed attempts. Retry in ${remainingSec} seconds.`,
    });
    return;
  }

  const db = getDb();
  const user = db
    .prepare(
      `SELECT u.id, u.username, u.email, u.full_name, u.password_hash, u.role_name, u.department, u.assigned_district, u.assigned_institution_id, u.is_active, r.permissions_json
       FROM users u LEFT JOIN roles r ON u.role_name = r.name
       WHERE LOWER(u.email) = ? OR (u.username != '' AND LOWER(u.username) = ?)`
    )
    .get(identifier, identifier) as any;

  if (!user || !user.is_active || !bcrypt.compareSync(parsed.data.password, user.password_hash)) {
    const expiredLock = Boolean(attemptState && attemptState.lockUntil > 0 && attemptState.lockUntil <= Date.now());
    const nextCount = (expiredLock ? 0 : attemptState?.count || 0) + 1;
    const lockUntil = nextCount >= MAX_FAILED_ATTEMPTS ? Date.now() + LOCKOUT_MS : 0;
    failedLoginAttempts.set(attemptKey, { count: nextCount, lockUntil });

    recordAuditLog({
      actorId: user?.id || 0,
      actorEmail: identifier,
      actorRole: user?.role_name || 'Unknown',
      action: lockUntil ? 'ACCOUNT_LOCKOUT_TRIGGERED' : 'LOGIN_FAILED',
      resourceType: 'auth',
      details: { attempts: nextCount },
      ipAddress: req.ip,
    });

    res.status(401).json({ error: 'Invalid credentials or inactive account' });
    return;
  }

  failedLoginAttempts.delete(attemptKey);

  db.prepare(`UPDATE users SET last_login_at = datetime('now') WHERE id = ?`).run(user.id);
  const token = signAuthToken({ id: user.id, email: user.email, role: user.role_name });

  recordAuditLog({
    actorId: user.id,
    actorEmail: user.email,
    actorRole: user.role_name,
    action: 'LOGIN',
    resourceType: 'auth',
    ipAddress: req.ip,
  });

  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.full_name,
      role: user.role_name,
      department: user.department,
      assignedDistrict: user.assigned_district || '',
      assignedInstitutionId: user.assigned_institution_id ?? null,
      permissions: JSON.parse(user.permissions_json || '[]'),
    },
  });
});

// Exchange a verified Firebase Google Sign-In ID Token for an institutional session
router.post('/firebase-sso', authRateLimiter, async (req, res) => {
  const fbAuth = getFirebaseAuth();
  if (!fbAuth) {
    res.status(501).json({ error: 'Firebase SSO is not configured on this server environment.' });
    return;
  }
  const idToken = String(req.body?.idToken || '');
  if (!idToken) {
    res.status(400).json({ error: 'Missing Firebase ID token' });
    return;
  }
  try {
    const decoded = await fbAuth.verifyIdToken(idToken);
    if (!decoded.email) {
      res.status(403).json({ error: 'Firebase account lacks a verified email address' });
      return;
    }
    const db = getDb();
    const user = db
      .prepare(
        `SELECT u.id, u.email, u.full_name, u.role_name, u.is_active, r.permissions_json
         FROM users u LEFT JOIN roles r ON u.role_name = r.name WHERE LOWER(u.email) = ?`
      )
      .get(decoded.email.toLowerCase()) as any;

    if (!user || !user.is_active) {
      res.status(403).json({ error: 'Your Google account is not authorized as a NAITA administrator.' });
      return;
    }
    const token = signAuthToken({ id: user.id, email: user.email, role: user.role_name });
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        role: user.role_name,
        permissions: JSON.parse(user.permissions_json || '[]'),
      },
    });
  } catch {
    res.status(401).json({ error: 'Invalid Firebase ID token' });
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

export default router;
