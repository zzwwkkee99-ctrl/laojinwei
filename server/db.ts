import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'laojinwei.sqlite');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function runInTransaction<T>(fn: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore rollback errors
    }
    throw err;
  }
}

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_credentials (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS stores (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      distance_km REAL NOT NULL,
      address TEXT NOT NULL,
      hours TEXT NOT NULL,
      phone TEXT NOT NULL,
      pickup_wait TEXT NOT NULL,
      status TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL CHECK (role IN ('customer', 'staff', 'admin')),
      store_id TEXT,
      growth_value INTEGER NOT NULL DEFAULT 0,
      points INTEGER NOT NULL DEFAULT 0,
      principal_cents INTEGER NOT NULL DEFAULT 0,
      bonus_cents INTEGER NOT NULL DEFAULT 0,
      no_show_count INTEGER NOT NULL DEFAULT 0,
      booking_frozen_until TEXT,
      is_ambassador INTEGER NOT NULL DEFAULT 0,
      referrer_id TEXT,
      referrer_locked_until TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      category TEXT NOT NULL,
      category_label TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      member_price_cents INTEGER NOT NULL,
      flash_price_cents INTEGER,
      is_flash_sale INTEGER NOT NULL DEFAULT 0,
      spec TEXT NOT NULL,
      badge TEXT NOT NULL,
      tags_json TEXT NOT NULL,
      sales_count INTEGER NOT NULL DEFAULT 0,
      flavor_json TEXT NOT NULL,
      scent_count TEXT NOT NULL,
      origin TEXT NOT NULL,
      master_note TEXT NOT NULL,
      brewing_guide TEXT NOT NULL,
      commission_rate REAL NOT NULL DEFAULT 0.12,
      presale_ship_date TEXT,
      stock_warehouse INTEGER NOT NULL DEFAULT 0,
      stock_wudadao INTEGER NOT NULL DEFAULT 0,
      stock_yupinxuan INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      image_key TEXT NOT NULL DEFAULT 'loose'
    );

    CREATE TABLE IF NOT EXISTS coupon_templates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      value_cents INTEGER NOT NULL DEFAULT 0,
      discount_rate REAL,
      min_spend_cents INTEGER NOT NULL DEFAULT 0,
      target_product_id TEXT,
      scope_label TEXT NOT NULL,
      cond_text TEXT NOT NULL,
      total_stock INTEGER NOT NULL DEFAULT 500,
      claimed_count INTEGER NOT NULL DEFAULT 0,
      valid_days INTEGER NOT NULL DEFAULT 30,
      status TEXT NOT NULL DEFAULT 'active'
    );

    CREATE TABLE IF NOT EXISTS user_coupons (
      id TEXT PRIMARY KEY,
      template_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'unused',
      order_id TEXT,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_no TEXT NOT NULL UNIQUE,
      user_id TEXT NOT NULL,
      order_type TEXT NOT NULL,
      store_id TEXT,
      status TEXT NOT NULL,
      fulfillment TEXT,
      items_summary TEXT NOT NULL,
      original_cents INTEGER NOT NULL DEFAULT 0,
      discount_cents INTEGER NOT NULL DEFAULT 0,
      points_used INTEGER NOT NULL DEFAULT 0,
      shipping_cents INTEGER NOT NULL DEFAULT 0,
      payable_cents INTEGER NOT NULL DEFAULT 0,
      paid_cash_cents INTEGER NOT NULL DEFAULT 0,
      paid_principal_cents INTEGER NOT NULL DEFAULT 0,
      paid_bonus_cents INTEGER NOT NULL DEFAULT 0,
      commissionable_base_cents INTEGER NOT NULL DEFAULT 0,
      payment_method TEXT,
      coupon_id TEXT,
      shipping_coupon_id TEXT,
      verify_code TEXT UNIQUE,
      tracking_no TEXT,
      shipping_address TEXT,
      expires_at TEXT,
      verified_at TEXT,
      verified_by TEXT,
      completed_at TEXT,
      refund_cents INTEGER NOT NULL DEFAULT 0,
      pricing_snapshot_json TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      unit_price_cents INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      commission_rate REAL NOT NULL DEFAULT 0.12,
      is_flash_sale INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS teahouse_spaces (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      name TEXT NOT NULL,
      capacity TEXT NOT NULL,
      deposit_cents INTEGER NOT NULL,
      feature TEXT NOT NULL,
      tag TEXT NOT NULL,
      is_room INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS space_locks (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      space_id TEXT NOT NULL,
      book_date TEXT NOT NULL,
      slot_time TEXT NOT NULL,
      reason TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(store_id, space_id, book_date, slot_time)
    );

    CREATE TABLE IF NOT EXISTS space_bookings (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      store_id TEXT NOT NULL,
      space_id TEXT NOT NULL,
      space_name TEXT NOT NULL,
      user_id TEXT NOT NULL,
      book_date TEXT NOT NULL,
      slot_time TEXT NOT NULL,
      addons_json TEXT NOT NULL,
      deposit_cents INTEGER NOT NULL,
      addons_cents INTEGER NOT NULL,
      total_cents INTEGER NOT NULL,
      verify_code TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'booked',
      created_at TEXT NOT NULL
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_space_active_slot
      ON space_bookings(store_id, space_id, book_date, slot_time)
      WHERE status IN ('booked', 'verified');

    CREATE TABLE IF NOT EXISTS activities (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      category_label TEXT NOT NULL,
      title TEXT NOT NULL,
      store_id TEXT NOT NULL,
      place_label TEXT NOT NULL,
      start_time TEXT NOT NULL,
      seats_total INTEGER NOT NULL,
      seats_booked INTEGER NOT NULL DEFAULT 0,
      min_group INTEGER NOT NULL,
      tier_gate INTEGER NOT NULL DEFAULT 1,
      tier_label TEXT NOT NULL,
      fee_cents INTEGER NOT NULL DEFAULT 0,
      points_cost INTEGER NOT NULL DEFAULT 0,
      fee_text TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open'
    );

    CREATE TABLE IF NOT EXISTS activity_registrations (
      id TEXT PRIMARY KEY,
      activity_id TEXT NOT NULL,
      order_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      attendee_name TEXT NOT NULL,
      attendee_phone TEXT NOT NULL,
      companions INTEGER NOT NULL DEFAULT 1,
      verify_code TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'registered',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS member_ledger (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      order_id TEXT,
      entry_type TEXT NOT NULL,
      growth_delta INTEGER NOT NULL DEFAULT 0,
      points_delta INTEGER NOT NULL DEFAULT 0,
      principal_delta_cents INTEGER NOT NULL DEFAULT 0,
      bonus_delta_cents INTEGER NOT NULL DEFAULT 0,
      note TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS commission_records (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      order_no TEXT NOT NULL,
      buyer_id TEXT NOT NULL,
      ambassador_id TEXT NOT NULL,
      tier INTEGER NOT NULL CHECK (tier IN (1, 2)),
      rate REAL NOT NULL,
      base_cents INTEGER NOT NULL,
      amount_cents INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'frozen',
      settle_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS withdrawals (
      id TEXT PRIMARY KEY,
      ambassador_id TEXT NOT NULL,
      amount_cents INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      channel TEXT NOT NULL DEFAULT 'wechat_balance',
      created_at TEXT NOT NULL,
      processed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS subscription_messages (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      template_type TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      target_path TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cms_banners (
      id TEXT PRIMARY KEY,
      kicker TEXT NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      cta_label TEXT NOT NULL,
      target_tab TEXT NOT NULL,
      image_key TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 1,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS cms_stories (
      id TEXT PRIMARY KEY,
      recipe_code TEXT NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      summary TEXT NOT NULL,
      scent_badge TEXT NOT NULL,
      linked_product_id TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_id TEXT NOT NULL,
      actor_name TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      action TEXT NOT NULL,
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      detail TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  seedInitialData();
}

export function getTodayDateStr(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function seedInitialData(): void {
  const existingStore = db.prepare('SELECT COUNT(*) as cnt FROM stores').get() as { cnt: number };
  if (existingStore.cnt > 0) return;

  const now = new Date().toISOString();
  const lock30d = new Date(Date.now() + 24 * 86400_000).toISOString();
  const exp30d = new Date(Date.now() + 30 * 86400_000).toISOString();
  const today = getTodayDateStr(0);

  runInTransaction(() => {
    // 1. Stores
    const insertStore = db.prepare(
      'INSERT INTO stores (id, name, short_name, distance_km, address, hours, phone, pickup_wait, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    );
    insertStore.run(
      'wudadao',
      '老津卫五大道茶社',
      '五大道茶社',
      1.2,
      '和平区重庆道83号（民园广场旁）',
      '09:30 - 21:30',
      '022-2312-8890',
      '约15分钟可取',
      '营业中',
    );
    insertStore.run(
      'yupinxuan',
      '御品轩旗舰馆',
      '御品轩旗舰馆',
      3.6,
      '南开区古文化街宫北大街24号',
      '09:00 - 22:00',
      '022-2728-6618',
      '约20分钟可取',
      '营业中',
    );

    // 2. Users (Customers across tiers + Staff for both stores + Admin identity)
    const insertUser = db.prepare(`
      INSERT INTO users (id, name, phone, role, store_id, growth_value, points, principal_cents, bonus_cents, no_show_count, booking_frozen_until, is_ambassador, referrer_id, referrer_locked_until, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertUser.run('u-lin', '林清韵（Lv.3 茶使）', '13820198801', 'customer', null, 2380, 1460, 100000, 15000, 0, null, 1, null, null, now);
    insertUser.run('u-chen', '陈墨宇（Lv.2 雅士）', '13820198802', 'customer', null, 860, 620, 50000, 6000, 0, null, 1, 'u-lin', lock30d, now);
    insertUser.run('u-wang', '王津生（Lv.1 新客）', '13820198803', 'customer', null, 120, 120, 0, 0, 0, null, 0, 'u-chen', lock30d, now);
    insertUser.run('u-zhao', '赵御轩（Lv.4 茶主）', '13820198804', 'customer', null, 6820, 4200, 200000, 30000, 0, null, 1, null, null, now);
    insertUser.run('staff-wdd', '张茶艺师（五大道店）', '13920190001', 'staff', 'wudadao', 0, 0, 0, 0, 0, null, 0, null, null, now);
    insertUser.run('staff-ypx', '刘店长（御品轩馆）', '13920190002', 'staff', 'yupinxuan', 0, 0, 0, 0, 0, null, 0, null, null, now);
    insertUser.run('admin-hq', '老津衛总部运营总监', '13920199999', 'admin', null, 0, 0, 0, 0, 0, null, 0, null, null, now);

    // 3. Products (8 authentic Lao Jin Wei SKUs with 3 physically isolated stock pools)
    const insertProduct = db.prepare(`
      INSERT INTO products (
        id, name, subtitle, category, category_label, price_cents, member_price_cents, flash_price_cents, is_flash_sale,
        spec, badge, tags_json, sales_count, flavor_json, scent_count, origin, master_note, brewing_guide,
        commission_rate, presale_ship_date, stock_warehouse, stock_wudadao, stock_yupinxuan, is_active, image_key
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const products = [
      [
        'mantianxing', '满天星高碎', '老天津卫经典口粮茶 · 250g听装', 'classic', '经典津味',
        5800, 5200, null, 0, '250g/罐', '热销TOP1', JSON.stringify(['浓香杀口', '口粮首选']), 3420,
        JSON.stringify({ aroma: 92, mellow: 94, endurance: 96, sweetness: 86 }),
        '六窨一提 · 伏花入骨', '福建烘青绿茶坯 × 广西横州双瓣茉莉',
        '张津生非遗大师拼配监制（第07号传统配方）',
        '95℃沸水直冲，第1泡30秒出汤，耐泡8冲仍余兰韵杀口',
        0.12, null, 180, 32, 45, 1, 'loose',
      ],
      [
        'zhigu', '直沽香针礼盒', '九窨单芽茶针 · 非遗伴手礼 200g', 'gift', '非遗礼盒',
        29800, 26800, null, 0, '200g(100g×2罐)', '天津礼物', JSON.stringify(['送礼体面', '九窨茶针']), 890,
        JSON.stringify({ aroma: 98, mellow: 90, endurance: 92, sweetness: 95 }),
        '九窨二提 · 冰糖花香', '闽东高山清明单芽 × 伏天午时茉莉',
        '张津生非遗技艺代表作（第19号臻品配方）',
        '85℃-90℃玻璃杯或白瓷盖碗冲泡，茶芽挺立如银针落雪',
        0.15, null, 95, 14, 22, 1, 'gift',
      ],
      [
        'shanghe', '上合礼叙·津门香针', '达沃斯礼遇同脉 · 典藏非遗礼盒 300g', 'gift', '非遗礼盒',
        58000, 52200, null, 0, '300g(瓷罐×2+非遗手札)', '非遗典藏', JSON.stringify(['达沃斯同脉', '政商首礼']), 310,
        JSON.stringify({ aroma: 99, mellow: 96, endurance: 95, sweetness: 97 }),
        '九窨三提 · 见花不见花', '特级明前独芽坯 × 横州三伏头采茉莉',
        '张津生亲笔监制编号（第01号殿堂配方）',
        '85℃山泉水轻注盖碗，汤色清亮微黄，入喉绵柔生津',
        0.15, '支付后72小时内按序发出', 48, 6, 10, 1, 'gift',
      ],
      [
        'qiri', '一周茶饮7日装', '7天7味拼配 · 办公室冷热双泡', 'portable', '年轻便携',
        6800, 6100, 5800, 1, '35g(5g×7袋)', '限时尝鲜', JSON.stringify(['冷泡推荐', '7天不重样']), 2150,
        JSON.stringify({ aroma: 90, mellow: 82, endurance: 84, sweetness: 93 }),
        '五至七窨阶梯风味组合', '绿茶/白茶/红茶/乌龙多茶坯拼配矩阵',
        '青年茶客专研配方组（含奥凯航空联名风味）',
        '矿泉水冷萃4小时或90℃热泡，独立充氮锁鲜便携',
        0.12, null, 240, 28, 30, 1, 'hero',
      ],
      [
        'chuantong', '传统津味高碎', '老味道红纸包 · 200g实惠装', 'classic', '经典津味',
        3800, 3400, null, 0, '200g/包', '复购王', JSON.stringify(['浓香杀口', '老味复刻']), 4680,
        JSON.stringify({ aroma: 88, mellow: 95, endurance: 94, sweetness: 82 }),
        '五窨一提 · 厚实耐煮', '浙皖拼配炒青 × 伏季茉莉花',
        '津味大茶缸传承配方（第03号老号配方）',
        '100℃滚水大茶缸焖泡，茶味浓酽解腻，极具“杀口”劲道',
        0.10, null, 320, 48, 60, 1, 'loose',
      ],
      [
        'yunya', '茉莉云芽', '白毫银针拼配 · 鲜爽清甜 100g', 'portable', '年轻便携',
        12800, 11500, null, 0, '100g/罐', '春季主打', JSON.stringify(['鲜爽回甘', '清雅花香']), 760,
        JSON.stringify({ aroma: 94, mellow: 85, endurance: 88, sweetness: 96 }),
        '七窨一提 · 毫香显露', '福鼎早春嫩芽 × 夜间吐香茉莉',
        '张津生“万茶皆可茉莉”系列（第24号配方）',
        '88℃水温高冲低斟，鲜灵清爽不苦涩，适合午后轻饮',
        0.12, null, 110, 16, 18, 1, 'hero',
      ],
      [
        'miantea', '棉.tea联名款', '棉3创意街区跨界 · 工业新中式 120g', 'collab', '文创联名',
        16800, 15100, null, 0, '120g/文创罐+明信片', '城市限定', JSON.stringify(['棉3联名', '打卡伴手礼']), 640,
        JSON.stringify({ aroma: 93, mellow: 88, endurance: 89, sweetness: 92 }),
        '七窨花香 · 轻焙火韵', '高山乌龙拼绿茶坯 × 双瓣茉莉',
        '老津卫 × 天津棉3创意街区联合监制',
        '92℃潮汕盖碗或冷萃瓶冲泡，兼顾花香与焦糖烘焙甜',
        0.14, null, 85, 20, 15, 1, 'salon',
      ],
      [
        'hongcha', '茉莉红茶', '万茶皆可茉莉 · 温润花果甜 150g', 'portable', '年轻便携',
        9800, 8800, null, 0, '150g/罐', '秋冬热卖', JSON.stringify(['温胃暖饮', '花果蜜香']), 980,
        JSON.stringify({ aroma: 91, mellow: 92, endurance: 90, sweetness: 95 }),
        '六窨红茶坯 · 蜜韵交融', '工夫小种红茶坯 × 横州茉莉',
        '张津生创新红茶窨制配方（第31号配方）',
        '92℃热水冲泡，汤色琥珀透亮，加鲜奶可作津味鲜奶茶',
        0.12, null, 140, 22, 26, 1, 'loose',
      ],
    ];
    for (const p of products) {
      insertProduct.run(...p);
    }

    // 4. Coupon Templates (6 core categories)
    const insertCoupon = db.prepare(`
      INSERT INTO coupon_templates (id, name, type, value_cents, discount_rate, min_spend_cents, target_product_id, scope_label, cond_text, total_stock, claimed_count, valid_days, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertCoupon.run('new99', '新人见面礼 · 满99减20', 'fullcut', 2000, null, 9900, null, '茶坊商城通用', '正价满 ¥99 可用', 500, 128, 30, 'active');
    insertCoupon.run('vip299', '会员专享 · 满299减50', 'fullcut', 5000, null, 29900, null, '茶坊礼盒/口粮', '正价满 ¥299 可用（与折扣券互斥）', 300, 84, 30, 'active');
    insertCoupon.run('zhigu88', '直沽香针 88 折专享券', 'discount', 0, 0.88, 0, 'zhigu', '直沽香针礼盒专享', '单品享 88 折（与满减券互斥）', 200, 42, 30, 'active');
    insertCoupon.run('ship0', '全国快递免邮券', 'shipping', 1000, null, 0, null, '快递寄递可用', '抵扣单笔 ¥10 基础快递费', 600, 190, 30, 'active');
    insertCoupon.run('room50', '茶社雅间 50 元抵扣券', 'space', 5000, null, 10000, null, '仅限五大道/御品轩雅间', '雅间定金满 ¥100 可抵', 200, 56, 30, 'active');
    insertCoupon.run('free-cup', '到店免费品茗体验券', 'experience', 0, null, 0, null, '双店堂饮核销', '凭券到店品饮传统高碎 1 壶', 400, 112, 30, 'active');

    // Give default customer u-lin starter coupons
    const insertUserCoupon = db.prepare(`
      INSERT INTO user_coupons (id, template_id, user_id, status, order_id, expires_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertUserCoupon.run('uc-lin-1', 'vip299', 'u-lin', 'unused', null, exp30d, now);
    insertUserCoupon.run('uc-lin-2', 'zhigu88', 'u-lin', 'unused', null, exp30d, now);
    insertUserCoupon.run('uc-lin-3', 'ship0', 'u-lin', 'unused', null, exp30d, now);
    insertUserCoupon.run('uc-lin-4', 'room50', 'u-lin', 'unused', null, exp30d, now);
    insertUserCoupon.run('uc-wang-1', 'new99', 'u-wang', 'unused', null, exp30d, now);

    // 5. Teahouse Spaces
    const insertSpace = db.prepare(`
      INSERT INTO teahouse_spaces (id, store_id, name, capacity, deposit_cents, feature, tag, is_room)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertSpace.run('zhigu', 'wudadao', '直沽厅', '4-6人雅间', 12000, '民国洋楼雕花窗 · 配紫砂/盖碗全套茶器', '静谧商务', 1);
    insertSpace.run('haihe', 'wudadao', '海河阁', '6-8人临窗雅间', 16000, '独立小院景观 · 赠试饮3款非遗拼配茶样', '庭院雅聚', 1);
    insertSpace.run('sanzuo-wdd', 'wudadao', '非遗品茗散座（五大道）', '2人品茗散座', 3000, '大堂明档冲泡台旁 · 含1壶经典高碎/香针', '轻量体验', 0);
    insertSpace.run('jinmen', 'yupinxuan', '津门轩', '8-10人尊享大雅间', 22000, '古文化街阁楼全景 · 可接待企业茶叙沙龙', '旗舰包厢', 1);
    insertSpace.run('sanzuo-ypx', 'yupinxuan', '非遗品茗散座（御品轩）', '2人品茗散座', 3000, '古街戏楼窗畔 · 含1壶经典高碎/香针', '轻量体验', 0);

    // 6. Cultural Activities
    const insertAct = db.prepare(`
      INSERT INTO activities (id, category, category_label, title, store_id, place_label, start_time, seats_total, seats_booked, min_group, tier_gate, tier_label, fee_cents, points_cost, fee_text, description, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertAct.run(
      'act-tasting', 'tasting', '品鉴会', '张津生非遗拼配品鉴会 · 秋韵专场',
      'wudadao', '老津卫五大道茶社 · 海河阁', `${getTodayDateStr(2)} 14:30`, 16, 13, 6, 2,
      'Lv.2 津门雅士专享', 0, 50, '免费（扣50积分占位）',
      '非遗传承人现场拆解「北方第一香」拼配逻辑，品鉴九窨直沽香针与3款珍稀茶样。', 'open',
    );
    insertAct.run(
      'act-craft', 'craft', '拼配体验', '周末手工窨花拼配体验课（可带走自拼茶）',
      'yupinxuan', '御品轩旗舰馆 · 非遗手作区', `${getTodayDateStr(3)} 10:00`, 12, 5, 6, 1,
      '公开报名', 9900, 0, '¥99 / 席（含100g自拼茶罐）',
      '亲手体验通花散热、茶花拼和古法工序，调配属于自己的“杀口”专属配方。', 'open',
    );
    insertAct.run(
      'act-xiangsheng', 'xiangsheng', '相声茶会', '津味相声茶会专场 · 一碗高碎听津门',
      'wudadao', '老津卫五大道茶社 · 一楼曲艺茶堂', `${getTodayDateStr(5)} 19:30`, 30, 22, 10, 1,
      '公开报名', 6800, 0, '¥68 / 位（含满天星高碎+瓜子茶点）',
      '天津相声名家驻场献艺，大茶缸泡传统高碎，还原最地道的老天津茶馆氛围。', 'open',
    );
    insertAct.run(
      'act-solar', 'solar', '节气雅集', '节气茉莉雅集 · 霜降闻香焚茶会',
      'yupinxuan', '御品轩旗舰馆 · 津门轩', `${getTodayDateStr(6)} 15:00`, 10, 8, 4, 3,
      'Lv.3 窨香知音特邀', 0, 0, '会员专享 · 限时免席位费',
      '古琴伴奏品鉴「上合礼叙」九窨老茶，并赠节气限定茉莉香囊1枚。', 'open',
    );

    // 7. Seed Realistic Orders, Bookings, Registrations & Commissions so all 3 ends are rich immediately
    const insertOrder = db.prepare(`
      INSERT INTO orders (
        id, order_no, user_id, order_type, store_id, status, fulfillment, items_summary,
        original_cents, discount_cents, points_used, shipping_cents, payable_cents,
        paid_cash_cents, paid_principal_cents, paid_bonus_cents, commissionable_base_cents,
        payment_method, verify_code, tracking_no, shipping_address, verified_at, verified_by, completed_at, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // Ready-for-pickup order at Wudadao (code 882419)
    insertOrder.run(
      'ord-pk-101', 'LJW202611250001', 'u-chen', 'mall_pickup', 'wudadao', 'ready_pickup', 'pickup',
      '满天星高碎 × 2 + 茉莉红茶 × 1', 21400, 1070, 0, 0, 20330,
      20330, 0, 0, 20330, 'wechat', '882419', null, null, null, null, null, now,
    );
    // Pending-prep pickup order at Yupinxuan (code 662109)
    insertOrder.run(
      'ord-pk-102', 'LJW202611250002', 'u-zhao', 'mall_pickup', 'yupinxuan', 'pending_prep', 'pickup',
      '上合礼叙·津门香针 × 1', 58000, 6960, 0, 0, 51040,
      0, 44383, 6657, 44383, 'stored_value', '662109', null, null, null, null, null, now,
    );
    // Express order pending shipping in HQ Admin
    insertOrder.run(
      'ord-ex-103', 'LJW202611250003', 'u-wang', 'mall_express', null, 'pending_ship', 'express',
      '直沽香针礼盒 × 1', 29800, 2000, 0, 0, 27800,
      27800, 0, 0, 27800, 'wechat', null, null, '天津市河西区友谊路18号 · 王津生 13820198803', null, null, null, now,
    );
    // Completed express order generating frozen commission for u-lin
    insertOrder.run(
      'ord-ex-104', 'LJW202611240088', 'u-chen', 'mall_express', null, 'completed', 'express',
      '直沽香针礼盒 × 1 + 满天星高碎 × 1', 35600, 1780, 0, 0, 33820,
      33820, 0, 0, 33820, 'wechat', null, 'SF16289304412', '天津市和平区南京路99号 · 陈墨宇 13820198802', now, null, now, now,
    );
    // Teahouse booking order at Wudadao (code 640288)
    insertOrder.run(
      'ord-bk-201', 'LJW202611250201', 'u-lin', 'space_booking', 'wudadao', 'ready_pickup', null,
      '直沽厅(4-6人雅间) · 10:00-12:00 + 津味茶点拼盘', 17800, 0, 0, 0, 17800,
      17800, 0, 0, 0, 'wechat', '640288', null, null, null, null, null, now,
    );
    // Activity registration order at Wudadao (code 771034)
    insertOrder.run(
      'ord-ac-301', 'LJW202611250301', 'u-chen', 'activity', 'wudadao', 'ready_pickup', null,
      '张津生非遗拼配品鉴会 · 秋韵专场 (1席)', 0, 0, 50, 0, 0,
      0, 0, 0, 0, 'points', '771034', null, null, null, null, null, now,
    );

    const insertBooking = db.prepare(`
      INSERT INTO space_bookings (id, order_id, store_id, space_id, space_name, user_id, book_date, slot_time, addons_json, deposit_cents, addons_cents, total_cents, verify_code, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertBooking.run(
      'bk-201', 'ord-bk-201', 'wudadao', 'zhigu', '直沽厅', 'u-lin', today, '10:00-12:00',
      JSON.stringify(['津味茶点拼盘 (+¥58)']), 12000, 5800, 17800, '640288', 'booked', now,
    );

    const insertReg = db.prepare(`
      INSERT INTO activity_registrations (id, activity_id, order_id, user_id, attendee_name, attendee_phone, companions, verify_code, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertReg.run('reg-301', 'act-tasting', 'ord-ac-301', 'u-chen', '陈墨宇', '13820198802', 1, '771034', 'registered', now);

    // Seed 2-tier commission records (Tier 1 for u-lin, Tier 2 example from u-wang -> u-chen -> u-lin)
    const insertComm = db.prepare(`
      INSERT INTO commission_records (id, order_id, order_no, buyer_id, ambassador_id, tier, rate, base_cents, amount_cents, status, settle_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const settleDue = new Date(Date.now() + 5 * 86400_000).toISOString();
    const pastSettle = new Date(Date.now() - 2 * 86400_000).toISOString();
    insertComm.run('cm-101', 'ord-ex-104', 'LJW202611240088', 'u-chen', 'u-lin', 1, 0.14, 33820, 4735, 'frozen', settleDue, now);
    insertComm.run('cm-102', 'ord-ex-103', 'LJW202611250003', 'u-wang', 'u-chen', 1, 0.15, 27800, 4170, 'frozen', settleDue, now);
    insertComm.run('cm-103', 'ord-ex-103', 'LJW202611250003', 'u-wang', 'u-lin', 2, 0.03, 27800, 834, 'frozen', settleDue, now);
    insertComm.run('cm-100', 'ord-hist-001', 'LJW202611100021', 'u-chen', 'u-lin', 1, 0.15, 58000, 8700, 'settled', pastSettle, pastSettle);

    // Seed Member Ledger
    const insertLedger = db.prepare(`
      INSERT INTO member_ledger (id, user_id, order_id, entry_type, growth_delta, points_delta, principal_delta_cents, bonus_delta_cents, note, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertLedger.run('lg-1', 'u-lin', null, 'recharge', 0, 0, 100000, 15000, '会员储值 ¥1000 赠 ¥150（按章程充值瞬时不计成长值）', now);
    insertLedger.run('lg-2', 'u-lin', 'ord-bk-201', 'spend', 178, 178, 0, 0, '五大道茶社「直沽厅」预约实付累计成长值与积分', now);

    // Seed Subscription Messages
    const insertMsg = db.prepare(`
      INSERT INTO subscription_messages (id, user_id, template_type, title, content, target_path, is_read, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertMsg.run(
      'msg-1', 'u-lin', 'teahouse_remind', '五大道茶社品茗临期提醒',
      '您预约的「直沽厅」10:00-12:00 即将开席，请凭核销码 640288 到店开台，定金全额抵扣茶资。',
      '/wechat?tab=orders', 0, now,
    );
    insertMsg.run(
      'msg-2', 'u-chen', 'pickup_ready', '您的老津衛茶品已备妥待提',
      '订单 LJW202611250001（满天星高碎×2等）已在五大道茶社吧台备好，请凭取茶码 882419 到店核销。',
      '/wechat?tab=orders', 0, now,
    );

    // Seed CMS Banners & Stories
    const insertBanner = db.prepare(`
      INSERT INTO cms_banners (id, kicker, title, subtitle, cta_label, target_tab, image_key, sort_order, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertBanner.run(
      'bn-1', '天津市非遗 · 张津生监制', '北方第一香 · 九窨茉莉花茶',
      '2018 达沃斯会议用茶 · 40+ 非遗拼配配方，快递与双店自提同步直达',
      '进入茶坊选茶', 'mall', 'hero', 1, 1,
    );
    insertBanner.run(
      'bn-2', '五大道洋楼 · 古文化街旗舰', '约一席民国洋楼雅间品茗',
      '直沽厅 / 海河阁 / 津门轩按 2h 分时锁位，定金全额抵扣茶资',
      '立即预订雅间', 'teahouse', 'teahouse', 2, 1,
    );

    const insertStory = db.prepare(`
      INSERT INTO cms_stories (id, recipe_code, title, subtitle, summary, scent_badge, linked_product_id, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertStory.run(
      'st-1', '第 07 号配方', '何谓老天津卫「杀口」高碎',
      '张津生非遗拼配手札 · 六窨一提工艺解密',
      '精选福建烘青绿茶碎坯与广西横州伏季双瓣茉莉六窨一提，茶汤浓酽耐泡，入口有鲜明回甘与劲道。',
      '浓香杀口 · 伏花入骨', 'mantianxing', 1,
    );
    insertStory.run(
      'st-2', '第 19 号配方', '「天津礼物」直沽香针的九窨历练',
      '从闽东清明独芽到冰糖花香的九次通花散热',
      '九次窨花、两次提花，只留茶芽吸饱花魂而「见花不见花」，成为津门商务赠礼与文化雅叙之选。',
      '九窨二提 · 冰糖花香', 'zhigu', 1,
    );
    insertStory.run(
      'st-3', '第 24 号配方', '万茶皆可茉莉 · 与棉3创意街区同行',
      '老字号的新中式表达：一周茶饮与棉.tea 联名',
      '打破单一绿茶坯格局，将白茶、乌龙、红茶融入茉莉窨制矩阵，支持办公室冷泡与热泡双场景。',
      '年轻便携 · 冷热双泡', 'miantea', 1,
    );

    // Seed Audit Log
    const insertAudit = db.prepare(`
      INSERT INTO audit_logs (id, actor_id, actor_name, actor_role, action, target_type, target_id, detail, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertAudit.run(
      'aud-1', 'admin-hq', '老津衛总部运营总监', 'admin', 'SYSTEM_INIT', 'system', 'mvp-v1',
      '初始化双店三仓库存池、6步计价引擎、4级会员账本与二级分销合规规则', now,
    );
  });
}
