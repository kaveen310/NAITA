import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { getDb } from '../db/database.js';
import { getFirebaseAuth } from '../config/firebase.js';

export interface AuthUser {
  id: number;
  username?: string;
  email: string;
  fullName: string;
  role: string;
  assignedDistrict?: string;
  assignedInstitutionId?: number | null;
  permissions: string[];
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function signAuthToken(user: { id: number; email: string; role: string }): string {
  return jwt.sign({ sub: user.id, email: user.email, role: user.role }, env.jwtSecret, {
    expiresIn: '8h',
  });
}

function loadUserWithPermissions(email: string): AuthUser | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.id, u.username, u.email, u.full_name, u.role_name, u.assigned_district, u.assigned_institution_id, u.is_active, r.permissions_json
       FROM users u LEFT JOIN roles r ON u.role_name = r.name
       WHERE u.email = ?`
    )
    .get(email) as any;

  if (!row || !row.is_active) return null;
  let permissions: string[] = [];
  try {
    permissions = JSON.parse(row.permissions_json || '[]');
  } catch {
    permissions = [];
  }
  return {
    id: row.id,
    username: row.username || '',
    email: row.email,
    fullName: row.full_name,
    role: row.role_name,
    assignedDistrict: row.assigned_district || '',
    assignedInstitutionId: row.assigned_institution_id ?? null,
    permissions,
  };
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, env.jwtSecret) as { email?: string };
    if (decoded?.email) {
      const user = loadUserWithPermissions(decoded.email);
      if (!user) {
        res.status(403).json({ error: 'Account inactive or unauthorized' });
        return;
      }
      req.user = user;
      next();
      return;
    }
  } catch {
    // Fallback: verify Firebase ID Token if Firebase Admin is configured
    const fbAuth = getFirebaseAuth();
    if (fbAuth) {
      try {
        const fbUser = await fbAuth.verifyIdToken(token);
        if (fbUser.email) {
          const user = loadUserWithPermissions(fbUser.email);
          if (user) {
            req.user = user;
            next();
            return;
          }
        }
      } catch {
        // invalid firebase token
      }
    }
  }

  res.status(401).json({ error: 'Invalid or expired authentication token' });
}

export function requirePermission(permission: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const perms = req.user.permissions;
    const [domain] = permission.split(':');
    const allowed =
      perms.includes('*') ||
      perms.includes(permission) ||
      perms.includes(`${domain}:*`);

    if (!allowed) {
      res.status(403).json({
        error: 'Insufficient permissions for this administrative operation',
        required: permission,
        role: req.user.role,
      });
      return;
    }
    next();
  };
}

export function requireSuperAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  if (req.user.role !== 'Super Administrator' || !req.user.permissions.includes('*')) {
    res.status(403).json({
      error: 'Restricted: Only a Super Administrator can manage staff accounts and institutional roles.',
      role: req.user.role,
    });
    return;
  }
  next();
}
