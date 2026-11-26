import crypto from 'node:crypto';
import { db } from './db';

/**
 * WeChatAdapter abstracts WeChat Mini Program native capabilities:
 * - Subscription messages (persisted to inbox in sandbox; replaceable with WeChat API)
 * - 6-digit unique verification codes
 * - Sun-code scene parameter encoding/decoding (u_{ambassadorId}&p={productId})
 * - Sandbox WeChat Pay & Refund execution
 */
export class WeChatAdapter {
  static generateVerifyCode(): string {
    for (let i = 0; i < 12; i++) {
      const code = String(crypto.randomInt(100000, 999999));
      const exists = db.prepare('SELECT id FROM orders WHERE verify_code = ?').get(code);
      if (!exists) return code;
    }
    return String(Date.now()).slice(-6);
  }

  static generateOrderNo(prefix = 'LJW'): string {
    const d = new Date();
    const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const rand = String(crypto.randomInt(1000, 9999));
    return `${prefix}${ymd}${rand}`;
  }

  static sendSubscriptionMessage(params: {
    userId: string;
    templateType: string;
    title: string;
    content: string;
    targetPath?: string;
  }): void {
    const id = `msg-${crypto.randomBytes(5).toString('hex')}`;
    db.prepare(
      `INSERT INTO subscription_messages (id, user_id, template_type, title, content, target_path, is_read, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
    ).run(
      id,
      params.userId,
      params.templateType,
      params.title,
      params.content,
      params.targetPath ?? '/wechat',
      new Date().toISOString(),
    );
  }

  static encodeSunCodeScene(ambassadorId: string, productId?: string): string {
    return productId ? `u=${ambassadorId}&p=${productId}` : `u=${ambassadorId}`;
  }

  static decodeSunCodeScene(scene: string): { ambassadorId: string | null; productId: string | null } {
    const params = new URLSearchParams(scene);
    return {
      ambassadorId: params.get('u'),
      productId: params.get('p'),
    };
  }
}

export function writeAuditLog(params: {
  actorId: string;
  actorName: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  detail: string;
}): void {
  const id = `aud-${crypto.randomBytes(5).toString('hex')}`;
  db.prepare(
    `INSERT INTO audit_logs (id, actor_id, actor_name, actor_role, action, target_type, target_id, detail, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    params.actorId,
    params.actorName,
    params.actorRole,
    params.action,
    params.targetType,
    params.targetId,
    params.detail,
    new Date().toISOString(),
  );
}
