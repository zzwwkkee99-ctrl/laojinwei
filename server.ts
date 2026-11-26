import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { db, initDatabase } from './server/db';
import {
  claimFirstRunAdminPasscode,
  createSession,
  getAdminAuthStatus,
  getSessionFromRequest,
  revokeSession,
  verifyAdminPasscode,
} from './server/auth';
import { mapUserRow } from './server/services/order-lifecycle';
import { wxRouter } from './server/routes/wx';
import { staffRouter } from './server/routes/staff';
import { adminRouter } from './server/routes/admin';
import type { StoreId, UserRole } from './shared/domain/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

initDatabase();

const app = express();
app.use(express.json({ limit: '1mb' }));

// ============================================================================
// Health & Public System Overview
// ============================================================================
app.get('/api/v1/health', (_req, res) => {
  const usersCount = (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c;
  const productsCount = (db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number }).c;
  const ordersCount = (db.prepare('SELECT COUNT(*) as c FROM orders').get() as { c: number }).c;
  res.json({
    ok: true,
    database: 'sqlite-wal',
    usersCount,
    productsCount,
    ordersCount,
    timestamp: new Date().toISOString(),
  });
});

// ============================================================================
// Auth Routes (WeChat Sandbox Identity Switcher + Admin Passcode Auth)
// ============================================================================
app.get('/api/v1/auth/sandbox-accounts', (_req, res) => {
  const rows = db
    .prepare(`SELECT * FROM users WHERE role IN ('customer', 'staff') ORDER BY role ASC, growth_value DESC`)
    .all() as Array<Record<string, unknown>>;
  res.json({ accounts: rows.map(mapUserRow) });
});

app.post('/api/v1/auth/wx/session', (req, res) => {
  const { userId } = req.body as { userId?: string };
  const targetId = userId || 'u-lin';
  const row = db
    .prepare(`SELECT * FROM users WHERE id = ? AND role IN ('customer', 'staff')`)
    .get(targetId) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ error: '沙箱账号不存在' });
    return;
  }
  const user = mapUserRow(row);
  const session = createSession({
    id: user.id,
    role: user.role as UserRole,
    name: user.name,
    storeId: user.storeId as StoreId | null,
  });
  res.json({ token: session.token, user });
});

app.get('/api/v1/auth/admin/status', (req, res) => {
  const status = getAdminAuthStatus();
  const session = getSessionFromRequest(req);
  const authenticated = Boolean(session && session.role === 'admin');
  res.json({ ...status, authenticated, adminName: authenticated ? session!.name : null });
});

app.post('/api/v1/auth/admin/setup', (req, res) => {
  const { passcode } = req.body as { passcode?: string };
  const claim = claimFirstRunAdminPasscode(passcode || '');
  if (!claim.ok) {
    res.status(400).json({ error: claim.error });
    return;
  }
  const adminRow = db.prepare(`SELECT * FROM users WHERE role = 'admin' LIMIT 1`).get() as Record<string, unknown>;
  const session = createSession({
    id: String(adminRow.id),
    role: 'admin',
    name: String(adminRow.name),
    storeId: null,
  });
  res.status(201).json({ ok: true, token: session.token, adminName: session.name });
});

app.post('/api/v1/auth/admin/login', (req, res) => {
  const { passcode } = req.body as { passcode?: string };
  if (!verifyAdminPasscode(passcode || '')) {
    res.status(401).json({ error: '管理员口令错误，请重试' });
    return;
  }
  const adminRow = db.prepare(`SELECT * FROM users WHERE role = 'admin' LIMIT 1`).get() as Record<string, unknown>;
  const session = createSession({
    id: String(adminRow.id),
    role: 'admin',
    name: String(adminRow.name),
    storeId: null,
  });
  res.json({ ok: true, token: session.token, adminName: session.name });
});

app.post('/api/v1/auth/logout', (req, res) => {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    revokeSession(auth.slice(7).trim());
  }
  res.json({ ok: true });
});

// ============================================================================
// Mount Separated Business APIs: WeChat C-Side / Staff Workbench / Web Admin
// ============================================================================
app.use('/api/v1/wx', wxRouter);
app.use('/api/v1/staff', staffRouter);
app.use('/api/v1/admin', adminRouter);

// ============================================================================
// Preserved Static Product Design Spec Portal at /spec (with path confinement)
// ============================================================================
const SPEC_DIR = path.resolve(__dirname, 'public', 'spec');
const SPEC_MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
};

app.use((req, res, next) => {
  if (req.path === '/spec' && !req.originalUrl.startsWith('/spec/')) {
    res.redirect('/spec/');
    return;
  }
  next();
});

app.use('/spec', (req, res, next) => {
  const rawRel = decodeURIComponent(req.path || '/').replace(/^\/+/, '');
  const rel = rawRel === '' ? 'index.html' : rawRel;
  const resolved = path.resolve(SPEC_DIR, rel);
  if (resolved !== SPEC_DIR && !resolved.startsWith(SPEC_DIR + path.sep)) {
    res.status(403).send('Forbidden');
    return;
  }
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    next();
    return;
  }
  const ext = path.extname(resolved).toLowerCase();
  res.setHeader('Content-Type', SPEC_MIME[ext] || 'application/octet-stream');
  res.sendFile(resolved);
});

// ============================================================================
// Frontend Serving (Vite Dev Middleware in Dev / Static dist/ in Production)
// ============================================================================
async function start() {
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Lao Jin Wei O2O server running on http://0.0.0.0:${PORT}`);
  });
}

start();
