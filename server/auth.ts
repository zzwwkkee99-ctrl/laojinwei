import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { db } from './db';
import type { StoreId, UserRole } from '../shared/domain/types';

export interface AuthSession {
  token: string;
  userId: string;
  role: UserRole;
  name: string;
  storeId: StoreId | null;
  createdAt: number;
}

const sessions = new Map<string, AuthSession>();

export function createSession(user: {
  id: string;
  role: UserRole;
  name: string;
  storeId: StoreId | null;
}): AuthSession {
  const token = crypto.randomBytes(32).toString('hex');
  const session: AuthSession = {
    token,
    userId: user.id,
    role: user.role,
    name: user.name,
    storeId: user.storeId,
    createdAt: Date.now(),
  };
  sessions.set(token, session);
  return session;
}

export function getSessionFromRequest(req: Request): AuthSession | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  if (!token) return null;
  return sessions.get(token) ?? null;
}

export function revokeSession(token: string): void {
  sessions.delete(token);
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthSession;
    }
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const session = getSessionFromRequest(req);
    if (!session) {
      res.status(401).json({ error: '未登录或会话已过期，请先鉴权' });
      return;
    }
    if (!allowedRoles.includes(session.role)) {
      res.status(403).json({ error: '权限不足，拒绝访问该终端接口' });
      return;
    }
    req.auth = session;
    next();
  };
}

// ============================================================================
// Admin Passcode Management (env ADMIN_PASSCODE overrides claimed SQLite hash)
// ============================================================================

function hashPassword(password: string, saltHex: string): string {
  return crypto.scryptSync(password, saltHex, 64).toString('hex');
}

export function getAdminAuthStatus(): { envConfigured: boolean; isClaimed: boolean; needsSetup: boolean } {
  const envPass = (process.env.ADMIN_PASSCODE ?? '').trim();
  if (envPass.length > 0) {
    return { envConfigured: true, isClaimed: true, needsSetup: false };
  }
  const row = db.prepare('SELECT id FROM admin_credentials WHERE id = 1').get();
  const isClaimed = Boolean(row);
  return { envConfigured: false, isClaimed, needsSetup: !isClaimed };
}

export function claimFirstRunAdminPasscode(passcode: string): { ok: boolean; error?: string } {
  const clean = passcode.trim();
  if (clean.length < 6) {
    return { ok: false, error: '管理员口令长度至少为 6 位' };
  }
  const status = getAdminAuthStatus();
  if (status.envConfigured) {
    return { ok: false, error: '环境变量已配置管理员口令，无需初始化' };
  }
  if (status.isClaimed) {
    return { ok: false, error: '管理员口令已完成首次初始化，请直接登录' };
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = hashPassword(clean, salt);
  db.prepare(
    'INSERT INTO admin_credentials (id, password_hash, salt, created_at) VALUES (1, ?, ?, ?)',
  ).run(hash, salt, new Date().toISOString());
  return { ok: true };
}

export function verifyAdminPasscode(passcode: string): boolean {
  const clean = passcode.trim();
  if (!clean) return false;
  const envPass = (process.env.ADMIN_PASSCODE ?? '').trim();
  if (envPass.length > 0) {
    const a = Buffer.from(clean);
    const b = Buffer.from(envPass);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  const row = db
    .prepare('SELECT password_hash, salt FROM admin_credentials WHERE id = 1')
    .get() as { password_hash: string; salt: string } | undefined;
  if (!row) return false;
  const computed = Buffer.from(hashPassword(clean, row.salt), 'hex');
  const stored = Buffer.from(row.password_hash, 'hex');
  if (computed.length !== stored.length) return false;
  return crypto.timingSafeEqual(computed, stored);
}
