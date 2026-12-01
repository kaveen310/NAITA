import { getDb } from '../db/database.js';

export interface AuditEntry {
  actorId?: number;
  actorEmail: string;
  actorRole: string;
  action: string;
  resourceType: string;
  resourceId?: string | number;
  details?: Record<string, unknown>;
  ipAddress?: string;
}

export function recordAuditLog(entry: AuditEntry): void {
  try {
    const db = getDb();
    db.prepare(`
      INSERT INTO audit_logs (actor_id, actor_email, actor_role, action, resource_type, resource_id, details_json, ip_address)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      entry.actorId ?? null,
      entry.actorEmail,
      entry.actorRole,
      entry.action,
      entry.resourceType,
      entry.resourceId !== undefined ? String(entry.resourceId) : '',
      JSON.stringify(entry.details || {}),
      entry.ipAddress || ''
    );
  } catch (err) {
    console.error('Audit logging error:', err);
  }
}
