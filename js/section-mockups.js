(function () {
  'use strict';

  window.LJW_MODULES = window.LJW_MODULES || {};

  // =========================================================================
  // 1. 品牌真实业务数据字典（100% 贴合天津「老津衛」茉莉花茶）
  // =========================================================================

  var STORES = {
    wudadao: {
      id: 'wudadao',
      name: '老津卫五大道茶社',
      shortName: '五大道茶社',
      distance: '1.2km',
      address: '和平区重庆道83号（民园广场旁）',
      hours: '09:30 - 21:30',
      status: '营业中',
      roomsLeft: 2,
      pickupWait: '约15分钟可取',
      phone: '022-2312-8890'
    },
    yupinxuan: {
      id: 'yupinxuan',
      name: '御品轩旗舰馆',
      shortName: '御品轩旗舰馆',
      distance: '3.6km',
      address: '南开区古文化街宫北大街24号',
      hours: '09:00 - 22:00',
      status: '营业中',
      roomsLeft: 3,
      pickupWait: '约20分钟可取',
      phone: '022-2728-6618'
    }
  };

  var PRODUCTS = [
    {
      id: 'mantianxing',
      name: '满天星高碎',
      sub: '老天津卫经典口粮茶 · 250g听装',
      category: 'classic',
      categoryLabel: '经典津味',
      price: 58,
      memberPrice: 52,
      spec: '250g/罐',
      tags: ['浓香杀口', '口粮首选'],
      badge: '热销TOP1',
      sales: '月售 3,420+',
      flavor: { aroma: 92, mellow: 94, endurance: 96, sweetness: 86 },
      scentCount: '六窨一提 · 伏花入骨',
      origin: '福建烘青绿茶坯 × 广西横州双瓣茉莉',
      master: '张津生非遗大师拼配监制（第07号传统配方）',
      brewing: '95℃沸水直冲，第1泡30秒出汤，耐泡8冲仍余兰韵杀口',
      commissionRate: 0.12,
      palette: { bg: '#E6EFE7', accent: '#2E6B56', trim: '#B68F4C' }
    },
    {
      id: 'zhigu',
      name: '直沽香针礼盒',
      sub: '九窨单芽茶针 · 非遗伴手礼 200g',
      category: 'gift',
      categoryLabel: '非遗礼盒',
      price: 298,
      memberPrice: 268,
      spec: '200g(100g×2罐)',
      tags: ['送礼体面', '九窨茶针'],
      badge: '天津礼物',
      sales: '月售 890+',
      flavor: { aroma: 98, mellow: 90, endurance: 92, sweetness: 95 },
      scentCount: '九窨二提 · 冰糖花香',
      origin: '闽东高山清明单芽 × 伏天午时茉莉',
      master: '张津生非遗技艺代表作（第19号臻品配方）',
      brewing: '85℃-90℃玻璃杯或白瓷盖碗冲泡，茶芽挺立如银针落雪',
      commissionRate: 0.15,
      palette: { bg: '#1D372F', accent: '#C8A462', trim: '#A83B2E' }
    },
    {
      id: 'shanghe',
      name: '上合礼叙·津门香针',
      sub: '达沃斯礼遇同脉 · 典藏非遗礼盒 300g',
      category: 'gift',
      categoryLabel: '非遗礼盒',
      price: 580,
      memberPrice: 522,
      spec: '300g(瓷罐×2+非遗手札)',
      tags: ['达沃斯同脉', '政商首礼'],
      badge: '非遗典藏',
      sales: '月售 310+',
      flavor: { aroma: 99, mellow: 96, endurance: 95, sweetness: 97 },
      scentCount: '九窨三提 · 见花不见花',
      origin: '特级明前独芽坯 × 横州三伏头采茉莉',
      master: '张津生亲笔监制编号（第01号殿堂配方）',
      brewing: '85℃山泉水轻注盖碗，汤色清亮微黄，入喉绵柔生津',
      commissionRate: 0.15,
      palette: { bg: '#2B2118', accent: '#D9B675', trim: '#A83B2E' }
    },
    {
      id: 'qiri',
      name: '一周茶饮7日装',
      sub: '7天7味拼配 · 办公室冷热双泡',
      category: 'portable',
      categoryLabel: '年轻便携',
      price: 68,
      memberPrice: 61,
      spec: '35g(5g×7袋)',
      tags: ['冷泡推荐', '7天不重样'],
      badge: '尝鲜爆款',
      sales: '月售 2,150+',
      flavor: { aroma: 90, mellow: 82, endurance: 84, sweetness: 93 },
      scentCount: '五至七窨阶梯风味组合',
      origin: '绿茶/白茶/红茶/乌龙多茶坯拼配矩阵',
      master: '青年茶客专研配方组（含奥凯航空联名风味）',
      brewing: '矿泉水冷萃4小时或90℃热泡，独立充氮锁鲜便携',
      commissionRate: 0.12,
      palette: { bg: '#FBF5E8', accent: '#2E6B56', trim: '#D17A47' }
    },
    {
      id: 'chuantong',
      name: '传统津味高碎',
      sub: '老味道红纸包 · 200g实惠装',
      category: 'classic',
      categoryLabel: '经典津味',
      price: 38,
      memberPrice: 34,
      spec: '200g/包',
      tags: ['浓香杀口', '老味复刻'],
      badge: '复购王',
      sales: '月售 4,680+',
      flavor: { aroma: 88, mellow: 95, endurance: 94, sweetness: 82 },
      scentCount: '五窨一提 · 厚实耐煮',
      origin: '浙皖拼配炒青 × 伏季茉莉花',
      master: '津味大茶缸传承配方（第03号老号配方）',
      brewing: '100℃滚水大茶缸焖泡，茶味浓酽解腻，极具“杀口”劲道',
      commissionRate: 0.10,
      palette: { bg: '#F6ECE4', accent: '#A83B2E', trim: '#5E4B3C' }
    },
    {
      id: 'yunya',
      name: '茉莉云芽',
      sub: '白毫银针拼配 · 鲜爽清甜 100g',
      category: 'portable',
      categoryLabel: '年轻便携',
      price: 128,
      memberPrice: 115,
      spec: '100g/罐',
      tags: ['鲜爽回甘', '清雅花香'],
      badge: '春季主打',
      sales: '月售 760+',
      flavor: { aroma: 94, mellow: 85, endurance: 88, sweetness: 96 },
      scentCount: '七窨一提 · 毫香显露',
      origin: '福鼎早春嫩芽 × 夜间吐香茉莉',
      master: '张津生“万茶皆可茉莉”系列（第24号配方）',
      brewing: '88℃水温高冲低斟，鲜灵清爽不苦涩，适合午后轻饮',
      commissionRate: 0.12,
      palette: { bg: '#EDF3EE', accent: '#487B65', trim: '#B68F4C' }
    },
    {
      id: 'miantea',
      name: '棉.tea联名款',
      sub: '棉3创意街区跨界 · 工业新中式 120g',
      category: 'collab',
      categoryLabel: '文创联名',
      price: 168,
      memberPrice: 151,
      spec: '120g/文创罐+明信片',
      tags: ['棉3联名', '打卡伴手礼'],
      badge: '城市限定',
      sales: '月售 640+',
      flavor: { aroma: 93, mellow: 88, endurance: 89, sweetness: 92 },
      scentCount: '七窨花香 · 轻焙火韵',
      origin: '高山乌龙拼绿茶坯 × 双瓣茉莉',
      master: '老津卫 × 天津棉3创意街区联合监制',
      brewing: '92℃潮汕盖碗或冷萃瓶冲泡，兼顾花香与焦糖烘焙甜',
      commissionRate: 0.14,
      palette: { bg: '#F2E8DF', accent: '#9E4735', trim: '#253932' }
    },
    {
      id: 'hongcha',
      name: '茉莉红茶',
      sub: '万茶皆可茉莉 · 温润花果甜 150g',
      category: 'portable',
      categoryLabel: '年轻便携',
      price: 98,
      memberPrice: 88,
      spec: '150g/罐',
      tags: ['温胃暖饮', '花果蜜香'],
      badge: '秋冬热卖',
      sales: '月售 980+',
      flavor: { aroma: 91, mellow: 92, endurance: 90, sweetness: 95 },
      scentCount: '六窨红茶坯 · 蜜韵交融',
      origin: '工夫小种红茶坯 × 横州茉莉',
      master: '张津生创新红茶窨制配方（第31号配方）',
      brewing: '92℃热水冲泡，汤色琥珀透亮，加鲜奶可作津味鲜奶茶',
      commissionRate: 0.12,
      palette: { bg: '#F8ECE6', accent: '#8E382E', trim: '#B68F4C' }
    }
  ];

  var SPACES = [
    {
      id: 'zhigu',
      name: '直沽厅',
      store: 'wudadao',
      capacity: '4-6人雅间',
      deposit: 120,
      feature: '民国洋楼雕花窗 · 配紫砂/盖碗全套茶器',
      tag: '静谧商务',
      slots: [
        { time: '10:00-12:00', status: 'full', label: '已满' },
        { time: '14:00-16:00', status: 'avail', label: '可约' },
        { time: '16:30-18:30', status: 'avail', label: '可约' },
        { time: '19:00-21:00', status: 'avail', label: '可约' }
      ]
    },
    {
      id: 'haihe',
      name: '海河阁',
      store: 'wudadao',
      capacity: '6-8人临窗雅间',
      deposit: 160,
      feature: '独立小院景观 · 赠试饮3款非遗拼配茶样',
      tag: '庭院雅聚',
      slots: [
        { time: '10:00-12:00', status: 'avail', label: '可约' },
        { time: '14:00-16:00', status: 'full', label: '已满' },
        { time: '16:30-18:30', status: 'avail', label: '可约' },
        { time: '19:00-21:00', status: 'avail', label: '可约' }
      ]
    },
    {
      id: 'jinmen',
      name: '津门轩',
      store: 'yupinxuan',
      capacity: '8-10人尊享大雅间',
      deposit: 220,
      feature: '古文化街阁楼全景 · 可接待企业茶叙沙龙',
      tag: '旗舰包厢',
      slots: [
        { time: '10:00-12:00', status: 'avail', label: '可约' },
        { time: '14:00-16:00', status: 'avail', label: '可约' },
        { time: '16:30-18:30', status: 'full', label: '已满' },
        { time: '19:00-21:00', status: 'avail', label: '可约' }
      ]
    },
    {
      id: 'sanzuo',
      name: '非遗品茗散座',
      store: 'both',
      capacity: '2人品茗散座',
      deposit: 30,
      feature: '大堂明档冲泡台旁 · 含1壶经典高碎/香针',
      tag: '轻量体验',
      slots: [
        { time: '10:00-12:00', status: 'avail', label: '可约' },
        { time: '14:00-16:00', status: 'avail', label: '可约' },
        { time: '16:30-18:30', status: 'avail', label: '可约' },
        { time: '19:00-21:00', status: 'full', label: '已满' }
      ]
    }
  ];

  var ACTIVITIES = [
    {
      id: 'act-tasting',
      cat: 'tasting',
      catLabel: '品鉴会',
      title: '张津生非遗拼配品鉴会 · 秋韵专场',
      time: '本周六 14:30 - 16:30',
      place: '老津卫五大道茶社 · 海河阁',
      seatsLeft: 3,
      seatsTotal: 16,
      minGroup: 6,
      tierGate: 2,
      tierLabel: 'Lv.2 津门雅士专享',
      feeText: '免费（扣50积分占位）',
      desc: '非遗传承人现场拆解「北方第一香」拼配逻辑，品鉴九窨直沽香针与3款珍稀茶样。'
    },
    {
      id: 'act-craft',
      cat: 'craft',
      catLabel: '拼配体验',
      title: '周末手工窨花拼配体验课（可带走自拼茶）',
      time: '本周日 10:00 - 12:00',
      place: '御品轩旗舰馆 · 非遗手作区',
      seatsLeft: 5,
      seatsTotal: 12,
      minGroup: 4,
      tierGate: 1,
      tierLabel: '公开报名',
      feeText: '¥99 / 席（含100g自拼茶罐）',
      desc: '亲手体验通花散热、茶花拼和古法工序，调配属于自己的“杀口”专属配方。'
    },
    {
      id: 'act-xiangsheng',
      cat: 'xiangsheng',
      catLabel: '相声茶会',
      title: '津味相声茶会专场 · 一碗高碎听津门',
      time: '下周五 19:30 - 21:00',
      place: '老津卫五大道茶社 · 一楼曲艺茶堂',
      seatsLeft: 8,
      seatsTotal: 30,
      minGroup: 10,
      tierGate: 1,
      tierLabel: '公开报名',
      feeText: '¥68 / 位（含满天星高碎+瓜子茶点）',
      desc: '天津相声名家驻场献艺，大茶缸泡传统高碎，还原最地道的老天津茶馆氛围。'
    },
    {
      id: 'act-solar',
      cat: 'solar',
      catLabel: '节气雅集',
      title: '节气茉莉雅集 · 霜降闻香焚茶会',
      time: '下周日 15:00 - 17:00',
      place: '御品轩旗舰馆 · 津门轩',
      seatsLeft: 2,
      seatsTotal: 10,
      minGroup: 4,
      tierGate: 3,
      tierLabel: 'Lv.3 窨香知音特邀',
      feeText: '会员专享 · 限时免席位费',
      desc: '古琴伴奏品鉴「上合礼叙」九窨老茶，并赠节气限定茉莉香囊1枚。'
    }
  ];

  var MEMBER_TIERS = [
    {
      level: 1,
      name: '初见茶客',
      minPoints: 0,
      nextPoints: 500,
      discountLabel: '原价购茶',
      discountRate: 1.0,
      themeName: '宣纸清雅',
      cardBg: 'linear-gradient(135deg, #FBF8F0 0%, #EFE8D8 100%)',
      cardInk: '#253932',
      cardSub: '#6D7A73',
      border: '#D7CEBA',
      unlocked: ['signup', 'points', 'care']
    },
    {
      level: 2,
      name: '津门雅士',
      minPoints: 500,
      nextPoints: 2000,
      discountLabel: '95折购茶',
      discountRate: 0.95,
      themeName: '竹青雅韵',
      cardBg: 'linear-gradient(135deg, #2E6B56 0%, #1F4D3D 100%)',
      cardInk: '#F7F4EC',
      cardSub: '#CDE2D7',
      border: '#498A72',
      unlocked: ['signup', 'points', 'care', 'birthday', 'freeship']
    },
    {
      level: 3,
      name: '窨香知音',
      minPoints: 2000,
      nextPoints: 6000,
      discountLabel: '92折购茶',
      discountRate: 0.92,
      themeName: '黛墨沉香',
      cardBg: 'linear-gradient(135deg, #1E2E28 0%, #101B17 100%)',
      cardInk: '#F4E6C8',
      cardSub: '#AEBDB5',
      border: '#6E5A35',
      unlocked: ['signup', 'points', 'care', 'birthday', 'freeship', 'room90', 'newfirst']
    },
    {
      level: 4,
      name: '津卫茶主',
      minPoints: 6000,
      nextPoints: 6000,
      discountLabel: '88折购茶',
      discountRate: 0.88,
      themeName: '鎏金传世',
      cardBg: 'linear-gradient(135deg, #3A2C16 0%, #8C6A30 55%, #C9A45C 100%)',
      cardInk: '#FFFDF7',
      cardSub: '#F7E7C4',
      border: '#E5C784',
      unlocked: ['signup', 'points', 'care', 'birthday', 'freeship', 'room90', 'newfirst', 'priority']
    }
  ];

  var MEMBER_BENEFITS = [
    { id: 'signup', icon: '茶', title: '入会礼券', req: 'Lv.1+', desc: '新人满99减20' },
    { id: 'points', icon: '分', title: '消费攒积分', req: 'Lv.1+', desc: '实付1元=1分' },
    { id: 'care', icon: '品', title: '免费品茗', req: 'Lv.1+', desc: '进店试饮高碎' },
    { id: 'birthday', icon: '寿', title: '生日双倍积分', req: 'Lv.2+', desc: '生辰月2倍积分' },
    { id: 'freeship', icon: '邮', title: '免邮券', req: 'Lv.2+', desc: '每月领1张包邮' },
    { id: 'room90', icon: '雅', title: '茶社9折', req: 'Lv.3+', desc: '雅间茶资9折' },
    { id: 'newfirst', icon: '新', title: '新品优先购', req: 'Lv.3+', desc: '新茶提前48h抢' },
    { id: 'priority', icon: '尊', title: '非遗雅集特邀', req: 'Lv.4', desc: '张津生茶会席位' }
  ];

  var COUPONS = [
    { id: 'new99', name: '新人见面礼 · 满99减20', type: 'reduction', badge: '满减券', valueText: '¥20', condText: '全场实付满¥99可用', scope: '茶坊商城通用' },
    { id: 'vip299', name: '会员专享 · 满299减50', type: 'reduction', badge: '满减券', valueText: '¥50', condText: '满¥299可用（礼盒优选）', scope: '茶坊礼盒/口粮' },
    { id: 'room50', name: '茶社雅间50元抵扣券', type: 'space', badge: '空间券', valueText: '¥50', condText: '直沽厅/海河阁/津门轩', scope: '仅限茶社雅间' },
    { id: 'free-cup', name: '到店免费品茗体验券', type: 'experience', badge: '体验券', valueText: '免费', condText: '凭券到店品饮传统高碎1壶', scope: '五大道/御品轩' },
    { id: 'ship0', name: '全国快递包邮券', type: 'shipping', badge: '包邮券', valueText: '免邮', condText: '抵扣单笔基础快递费¥10', scope: '快递寄递可用' },
    { id: 'zhigu88', name: '直沽香针88折专享券', type: 'discount', badge: '折扣券', valueText: '8.8折', condText: '直沽香针单品享88折', scope: '与满减券互斥' }
  ];

  var AMBASSADOR_CLIENTS = [
    { name: '陈*宇（河西老茶客）', lockDays: '保护期剩余 24 天', orders: '3 笔订单', contrib: '¥41.60' },
    { name: '林*瑶（棉3文创群）', lockDays: '保护期剩余 18 天', orders: '2 笔订单', contrib: '¥28.80' },
    { name: '周*明（二级团队 · 津门茶友）', lockDays: '二级管理奖 · 3%', orders: '5 笔团队单', contrib: '¥36.20' }
  ];

  var INITIAL_STAFF_QUEUES = {
    pickup: [
      { id: 'PK-101', code: '882419', store: 'wudadao', user: '王先生 · 138****4921', items: '满天星高碎×2 + 一周茶饮7日装×1', amount: '¥184.00', time: '下单于 10:18 · 已备茶' },
      { id: 'PK-102', code: '374905', store: 'wudadao', user: '李女士 · 139****8102', items: '直沽香针礼盒×1（手提袋）', amount: '¥268.00', time: '下单于 10:42 · 已备茶' },
      { id: 'PK-103', code: '519024', store: 'wudadao', user: '周女士 · 137****9013', items: '茉莉云芽×1 + 茉莉红茶×1', amount: '¥203.00', time: '下单于 11:08 · 已备茶' },
      { id: 'PK-104', code: '662109', store: 'yupinxuan', user: '赵先生 · 186****2235', items: '棉.tea联名款×1 + 传统高碎×2', amount: '¥244.00', time: '下单于 11:05 · 备茶中' },
      { id: 'PK-105', code: '731882', store: 'yupinxuan', user: '高先生 · 135****4410', items: '上合礼叙·津门香针×1', amount: '¥522.00', time: '下单于 11:20 · 已备茶' }
    ],
    booking: [
      { id: 'BK-201', code: '640288', store: 'wudadao', user: '张女士 · Lv.3 窨香知音', items: '直沽厅(4-6人) · 14:00-16:00 + 茶点拼盘', amount: '已付定金 ¥178', time: '今日下午场 · 距开场25分' },
      { id: 'BK-202', code: '921530', store: 'wudadao', user: '杨先生 · Lv.2 津门雅士', items: '海河阁(6-8人) · 16:30-18:30', amount: '已付定金 ¥160', time: '今日晚场 · 已留茶位' },
      { id: 'BK-203', code: '551940', store: 'yupinxuan', user: '刘先生 · Lv.2 津门雅士', items: '津门轩(8-10人) · 14:00-16:00', amount: '已付定金 ¥220', time: '今日下午场 · 已留茶位' },
      { id: 'BK-204', code: '330712', store: 'yupinxuan', user: '陈女士 · Lv.1 初见茶客', items: '非遗品茗散座(2人) · 14:00-16:00', amount: '已付定金 ¥30', time: '今日下午场 · 已留茶位' }
    ],
    activity: [
      { id: 'AC-301', code: '771034', store: 'wudadao', user: '孙*萌 · 手机尾号 6618', items: '张津生非遗拼配品鉴会 · 1号席', amount: '积分占位', time: '本周六 14:30' },
      { id: 'AC-302', code: '771089', store: 'wudadao', user: '郭*超 · 手机尾号 1094', items: '张津生非遗拼配品鉴会 · 2号席', amount: '积分占位', time: '本周六 14:30' },
      { id: 'AC-303', code: '408211', store: 'wudadao', user: '韩*静 · 手机尾号 7742', items: '津味相声茶会专场 · 前区A2', amount: '已付 ¥68', time: '下周五 19:30' },
      { id: 'AC-304', code: '408256', store: 'wudadao', user: '曹*志 · 手机尾号 3350', items: '津味相声茶会专场 · 前区A3', amount: '已付 ¥68', time: '下周五 19:30' },
      { id: 'AC-305', code: '589310', store: 'yupinxuan', user: '孟*琪 · 手机尾号 8219', items: '周末手工窨花拼配体验课', amount: '已付 ¥99', time: '本周日 10:00' },
      { id: 'AC-306', code: '589392', store: 'yupinxuan', user: '董*航 · 手机尾号 5501', items: '节气茉莉雅集 · 霜降闻香焚茶会', amount: '会员特邀', time: '下周日 15:00' }
    ]
  };

  var SCREEN_SPECS = {
    '01': {
      code: '01',
      name: '品牌首页（宣传与全域聚合）',
      roleBadge: 'C端小程序 · 首页Tab',
      goal: '3秒建立「天津非遗茉莉花茶」心智信任，并将自然流量精准分流至「购茶、约座、活动、领券」四大核心转化池。',
      kpi: '首屏金刚区点击率 ≥ 42% · 附近茶社卡片导流预约率 ≥ 18%',
      annotations: [
        { num: '①', area: '非遗主视觉双海报轮播', config: '【运营可配】后台随时替换节气/大促海报图、文案标题、跳转链接（可指向某款单品、茶社或活动专场）。' },
        { num: '②', area: '四大核心金刚区入口', config: '【运营可配】支持自定义图标与角标文案（如大促期将“领券中心”改标“满299减50”），固定直通4个高频业务域。' },
        { num: '③', area: '附近茶社实时状态卡', config: '【系统+运营】LBS自动匹配最近门店（五大道/御品轩），运营可配置门店营业公告与“余X间雅间”实时库存阈值提示。' },
        { num: '④', area: '非遗拼配故事 & 津味热销榜', config: '【运营可配】后台自由编排「张津生拼配手札」图文专栏，并可置顶/排序3-6款热销坑位SKU。' }
      ],
      flow: [
        '点击顶部「门店胶囊」→ 弹出LBS双店切换浮层，实时同步商城自提店与茶社默认店。',
        '点击「轮播海报 / 金刚区 / 附近茶社」→ 携带目标参数无缝跳入 02 茶坊、03 茶社、04 活动或 06 领券页。',
        '点击「热销榜」茶品卡 → 直接带入对应 SKU ID 打开 02 商详视图下单。'
      ],
      boundary: '首页严禁堆砌超过8个金刚位或重型瀑布流广告弹窗；搜索框仅索引品牌商品/活动/茶社三大库，不做全网内容资讯抓取。',
      techNote: '首屏采用聚合查询接口 /api/v1/home/bootstrap（门店状态+热销坑位带60s本地缓存，支持弱网秒开）。'
    },
    '02': {
      code: '02',
      name: '茶坊商城 & 商品详情页',
      roleBadge: 'C端小程序 · 茶坊Tab',
      goal: '承接「经典口粮高碎复购」与「非遗高端礼赠」双重购物场景，并打通快递直发与双店自提双履约通道。',
      kpi: '商详加购转化率 ≥ 26% · 客单价（含礼盒）≥ ¥155',
      annotations: [
        { num: '①', area: '快递寄递 / 到店自提履约切换开关', config: '【运营可配】后台分别设定“满99包邮”运费规则与各门店自提备茶时长（如五大道15分可取），两套库存池独立配置防串货。' },
        { num: '②', area: '四维茶叶品类筛选与风味标签', config: '【运营可配】经典津味/非遗礼盒/年轻便携/文创联名4大类目顺序可调，商品角标（天津礼物/杀口/冷泡）随营销节奏切换。' },
        { num: '③', area: '商详风味雷达图 & 非遗拼配溯源卡', config: '【运营可配】每个SKU录入4维风味分值（花香/醇厚/耐泡/回甘）、窨制次数、茶坯产地与传承人监制配方号。' },
        { num: '④', area: '底部转化动作栏（分享赚/送心意/立即买）', config: '【规则联动】茶使身份自动展示“分享赚¥XX”，非茶使展示“分享好友”；支持一键切换送礼模式或加入购物车。' }
      ],
      flow: [
        '切换顶部「到店自提」→ 隐藏快递运费栏，显示当前选定门店地址与备茶预计时间，校验门店自提库存池。',
        '点击任意茶品卡片 → 平滑切入高保真「商品详情页」，动态渲染该茶品的4维SVG风味雷达图与溯源卡。',
        '点击「+加购」→ 购物车角标与底部汇总浮条实时更新，点击「去结算」联动 06 优惠演算/下单页。'
      ],
      boundary: '总仓快递库存与各门店自提库存严格隔离（禁止自动跨店调货穿仓）；单笔下单预占库存15分钟，超时自动释放。',
      techNote: '风味雷达使用纯客户端SVG多边形路径计算，SKU属性变更无需发版审核即可生效。'
    },
    '03': {
      code: '03',
      name: '茶社空间预约（雅间与散座）',
      roleBadge: 'C端小程序 · 茶社Tab',
      goal: '解决五大道与御品轩雅间“电话订座易撞单、到店率难保障”痛点，通过定金锁位提升平日闲时及周末包厢坪效。',
      kpi: '雅间排期利用率 ≥ 72% · 预约爽约率 ≤ 5%',
      annotations: [
        { num: '①', area: '双店切换 + 未来5天日期横滑选择器', config: '【运营可配】店长可在后台配置未来开放预约天数（默认5-7天）及节假日特殊营业时段。' },
        { num: '②', area: '雅间/散座房间卡与2小时时段胶囊', config: '【运营可配】各雅间定金金额（直沽厅¥120/海河阁¥160/品茗散座¥30）、可约时间切片及临时包场锁房状态均可在后台秒级开关。' },
        { num: '③', area: '增值服务加选包（茶点/拼配讲解）', config: '【运营可配】关联茶点拼盘(+¥58)、非遗茶艺师讲解(+¥88)等高毛利附加项，随约座一并锁单。' },
        { num: '④', area: '定金结算条 & 电子核销凭证浮层', config: '【规则内置】定金100%到店可抵茶资；提交后生成带6位数字核销码与二维码的预约凭证。' }
      ],
      flow: [
        '选择门店与日期 → 拉取对应雅间的实时时段占用矩阵（已满时段灰显不可点）。',
        '选中可用时段 + 勾选增值服务 → 底部实时汇总定金总额。',
        '点击「确认预约并支付定金」→ 校验账号未处爽约冻结期 → 生成电子核销凭证并支持 08 店员端扫码核销。'
      ],
      boundary: '雅间严格按整间2小时固定切片预订，不支持多人拼桌；距开场2小时内取消仅退50%定金；超时30分钟未核销释放座位并记爽约（连爽3次冻结线上约座7天）。',
      techNote: '排期锁位采用门店+空间+时段联合唯一锁，并发抢订仅一方成功。'
    },
    '04': {
      code: '04',
      name: '非遗文化活动预约',
      roleBadge: 'C端小程序 · 活动二级页',
      goal: '将“非遗传承人拼配课、津味相声茶会、节气雅集”产品化，沉淀高黏性文化私域客群并拉动正价茶转化。',
      kpi: '活动满座率 ≥ 88% · 课后7日正价购茶转化率 ≥ 35%',
      annotations: [
        { num: '①', area: '4大文化IP分类筛选栏', config: '【运营可配】支持按品鉴会/拼配体验/相声茶会/节气雅集快速检索，新增节气主题无需改代码。' },
        { num: '②', area: '余位进度条与会员门槛徽章', config: '【运营可配】后台设定限额人数、最低成团人数及参与门槛（如公开报名 vs Lv.2 雅士专享）。' },
        { num: '③', area: '报名确认弹窗与席位校验', config: '【规则校验】自动校验当前用户会员等级及重复报名状态，积分占位场次自动核扣对应积分。' },
        { num: '④', area: '「已报名 · 查看签到码」状态切换', config: '【闭环联动】报名成功即时生成专属签到太阳码与6位凭证，对应 08 店员端「活动签到码」队列。' }
      ],
      flow: [
        '浏览活动列表并按分类过滤 → 查看余席进度与会员门槛提示。',
        '点击「立即报名」→ 弹出报名确认弹窗（展示退改与成团说明）→ 确认提交。',
        '名额扣减1席，卡片按钮即时切换为「已报名 · 查看签到码」，点击可随时调出凭证码。'
      ],
      boundary: '开场前24小时未达最低成团人数，系统自动流团并原路全额退回费用/积分；已现场扫码签到的活动订单不支持自助退款。',
      techNote: '成团定时任务在开场前24h扫描报名池，避免人工逐个通知退费。'
    },
    '05': {
      code: '05',
      name: '会员中心（4级成长与权益）',
      roleBadge: 'C端小程序 · 会员Tab',
      goal: '通过「文化感等级荣誉 + 实打实复购折扣 + 储值赠礼」，将一次性买茶客转化为高留存品牌铁粉。',
      kpi: '会员复购率 ≥ 45% · 储值卡充值渗透率 ≥ 22%',
      annotations: [
        { num: '①', area: '4级会员卡面视觉与成长值进度条', config: '【运营演示】可点击顶部Lv.1~Lv.4开关实时预览宣纸→竹青→黛墨→鎏金四态卡面及权益解锁状态。' },
        { num: '②', area: '8大核心权益宫格', config: '【运营可配】后台可微调各等级折扣率（95折/92折/88折）、生日礼遇倍率和月度免邮券数量。' },
        { num: '③', area: '积分余额与实物好礼兑换栏', config: '【运营可配】运营可上架0元+积分纯兑礼品（如500分兑传统高碎尝鲜装），清库存同时激活沉默积分。' },
        { num: '④', area: '阶梯储值赠礼卡片', config: '【运营可配】后台配置充¥500送¥60、充¥1000送¥150+雅间券等档位，提升单客资金留存。' }
      ],
      flow: [
        '点击顶部「Lv.1 ~ Lv.4 演示切换」→ 动态刷新卡面材质、升级进度条及下方8大权益解锁/锁定状态。',
        '点击「立即兑换」→ 校验积分余额足够，扣减500积分并生成礼品核销券。',
        '点击「储值档位」→ 弹出单用途商业预付卡合规告知与充值确认窗。'
      ],
      boundary: '成长值严格按「实付金额（含消费扣储值时）」入账，储值充值瞬间不送成长值（严防充值刷级后退卡漏洞）；储值余额仅限老津卫体系消费，不可提现或跨商户转赠。',
      techNote: '积分与储值采用复式记账流水表，每笔退单自动触发逆向红冲。'
    },
    '06': {
      code: '06',
      name: '领券中心 & 优惠叠加结算演算器',
      roleBadge: 'C端小程序 · 营销转换器',
      goal: '让顾客一键领券促成当单成交，同时内置“计价优先级演算器”让运营直观掌控优惠叠加边界，杜绝资损。',
      kpi: '领券后7日核销率 ≥ 38% · 营销活动毛利率守住 ≥ 55%',
      annotations: [
        { num: '①', area: '6类核心卡券一键领取池', config: '【运营可配】运营在后台设定单张券面额、门槛、限领次数及投放有效期，支持新人/会员定向弹窗发放。' },
        { num: '②', area: '演算器会员等级切换条', config: '【规则固化】模拟不同等级茶客（Lv.1原价 ~ Lv.4 88折）进入结算台时的自动折扣折算。' },
        { num: '③', area: '满减券 vs 折扣券互斥交互区', config: '【风控铁律】勾选「直沽香针88折券」时，所有「满减券」自动置灰锁定并提示“折扣券与满减券互斥”。' },
        { num: '④', area: '分步计价漏斗与实付封底校验', config: '【规则固化】严格按「原价→会员折→优惠券→积分(上限30%)→运费减免」顺序实时扣减并展示每步节省金额。' }
      ],
      flow: [
        '上半屏点击「立即领取」→ 券状态秒变「已领取 · 去使用」，并自动解锁下方演算器对应卡券选项。',
        '下半屏切换会员等级、点击88折券或满减券、开关积分/包邮券 → 实时演示互斥逻辑与分步计价过程。',
        '最终实付金额实时重算并展示本单总计节省与预计获赠成长值。'
      ],
      boundary: '优惠计价优先级底层写死不可跨序；满减券与单品/整单折扣券严格互斥；单笔积分抵扣上限30%；极端叠加后实付封底 ¥0.01（严禁零元购资损）。',
      techNote: '前后端共用同一套纯函数计价引擎（PriceEngine），前端预估与下单落库算价误差为 0。'
    },
    '07': {
      code: '07',
      name: '津卫茶使（合规社交分销）',
      roleBadge: 'C端小程序 · 茶使Tab',
      goal: '发动老茶客、企业团购联络人与本地KOL成为“津卫茶使”，通过一二级合法分润裂变拉新而不触碰传销红线。',
      kpi: '活跃茶使月均带单 ≥ 3.2 笔 · 裂变新客占比 ≥ 28%',
      annotations: [
        { num: '①', area: '佣金资产看板（可提现/待结算/累计）', config: '【资金管控】清晰区分“在途待结算(T+7)”与“可提现金额”，点击提现显式告知T+7结算与微信零钱单笔限额规则。' },
        { num: '②', area: '一级直推+二级管理奖合规公示条', config: '【合规固定】前端页面固化展示合规声明：一级直推10%~15% + 二级团队管理奖3%，无三级、无入门费。' },
        { num: '③', area: '高佣主推茶品与SVG太阳码推广海报', config: '【运营可配】运营可单独设定主推茶品的直推佣金比例（10%-15%），一键生成带专属茶使参数的分享海报。' },
        { num: '④', area: '「我的茶友」锁客保护期明细', config: '【运营可配】展示已绑定客户、30天锁客保护倒计时与贡献订单，透明化激发茶使维护老客动力。' }
      ],
      flow: [
        '茶使点击高佣茶品旁的「生成推广海报」→ 弹出国风SVG专属海报（含茶叶手绘、茶使ID与微信太阳码）。',
        '切换「我的茶友」Tab → 查看锁客列表及一级/二级团队贡献佣金明细。',
        '点击「申请提现」→ 触发T+7可提现余额校验并提示微信商家转账到零钱流程。'
      ],
      boundary: '严禁设置任何“交钱买大礼包才可成为茶使”的门槛；严禁出现三级及以上无限级返利；顾客发生退货时，对应待结算佣金自动红冲扣回，绝不误发。',
      techNote: '推广海报携带 scene=u_{ambassadorId}&p={productId} 太阳码参数，新客首次扫码即写入关系绑定表。'
    },
    '08': {
      code: '08',
      name: '门店核销工作台（店员/茶艺师视角）',
      roleBadge: '门店核销端 · O2O闭环',
      goal: '为五大道、御品轩一线店员与茶艺师提供零门槛扫码/输码核销工具，3秒完成履约确认并自动闭环会员激励。',
      kpi: '单笔核销耗时 ≤ 5 秒 · 核销后复购关怀券领用率 ≥ 65%',
      annotations: [
        { num: '①', area: '当前值守门店切换与店员权限标识', config: '【权限绑定】店员账号在后台绑定所属门店，仅能查看并核销本店自提/预约/活动订单（演示端支持切换双店预览）。' },
        { num: '②', area: '三大待核销队列（自提/茶社/活动）', config: '【实时同步】与C端 02自提单、03雅间预约单、04活动签到码实时互通，显示待核销徽章数字。' },
        { num: '③', area: '6位核销码手动录入 + 模拟扫码按钮', config: '【双通道核销】支持摄像头扫顾客手机码，也支持二维码反光/老人机报6位数字码（如 882419）快速核销。' },
        { num: '④', area: '今日已核销池 & 自动触发O2O闭环回执', config: '【自动化钩子】核销完成瞬间，系统自动发放本单消费成长值+积分，并静默推送1张“复购关怀券”至茶客账户。' }
      ],
      flow: [
        '店员在待核销队列点击任意订单的「模拟扫码核销」，或在顶部输入框输入6位核销码（如 882419）点击「核销」。',
        '系统校验订单归属门店与未核销状态 → 订单立即从待核销移入下方「今日已核销」列表。',
        '界面同步弹出核销完成回执：“已自动触发会员消费成长值 + 发放复购关怀券”，完成O2O闭环！'
      ],
      boundary: '店员端严禁修改商品价格、修改会员等级或直接退款给顾客现金；严禁跨店强行核销（A店订单必须由A店店员核销以保账务与库存准确）；核销一经确认不可撤销。',
      techNote: '核销接口采用幂等核销锁+领域事件（OrderVerifiedEvent）异步驱动成长值记账与关怀券下发。'
    }
  };

  // =========================================================================
  // 2. 纯离线 SVG 矢量插画工具（无外链图片，打印/离线100%高清）
  // =========================================================================

  function svgSeal(text, size) {
    var s = size || 26;
    var chars = text.split('');
    var inner = chars.length === 3
      ? '<text x="14" y="12" font-size="8.5" fill="#FBF5E8" font-weight="700" text-anchor="middle">' + chars[0] + '</text>' +
        '<text x="9" y="21.5" font-size="8.5" fill="#FBF5E8" font-weight="700" text-anchor="middle">' + chars[1] + '</text>' +
        '<text x="19" y="21.5" font-size="8.5" fill="#FBF5E8" font-weight="700" text-anchor="middle">' + chars[2] + '</text>'
      : '<text x="14" y="17.5" font-size="9.5" fill="#FBF5E8" font-weight="700" text-anchor="middle">' + text + '</text>';
    return (
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 28 28" aria-hidden="true">' +
      '<rect x="1" y="1" width="26" height="26" rx="4" fill="#A83B2E" stroke="#85291E" stroke-width="1"/>' +
      '<rect x="3.2" y="3.2" width="21.6" height="21.6" rx="2.5" fill="none" stroke="rgba(251,245,232,0.45)" stroke-width="0.7"/>' +
      inner +
      '</svg>'
    );
  }

  function svgJasmineFlower(color, opacity) {
    var c = color || '#FFFFFF';
    var op = opacity == null ? 0.9 : opacity;
    return (
      '<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" style="opacity:' + op + '">' +
      '<g transform="translate(32,32)">' +
      '<ellipse cx="0" cy="-14" rx="5.5" ry="12" fill="' + c + '" transform="rotate(0)"/>' +
      '<ellipse cx="0" cy="-14" rx="5.5" ry="12" fill="' + c + '" transform="rotate(51.4)"/>' +
      '<ellipse cx="0" cy="-14" rx="5.5" ry="12" fill="' + c + '" transform="rotate(102.8)"/>' +
      '<ellipse cx="0" cy="-14" rx="5.5" ry="12" fill="' + c + '" transform="rotate(154.2)"/>' +
      '<ellipse cx="0" cy="-14" rx="5.5" ry="12" fill="' + c + '" transform="rotate(205.7)"/>' +
      '<ellipse cx="0" cy="-14" rx="5.5" ry="12" fill="' + c + '" transform="rotate(257.1)"/>' +
      '<ellipse cx="0" cy="-14" rx="5.5" ry="12" fill="' + c + '" transform="rotate(308.5)"/>' +
      '<circle cx="0" cy="0" r="5" fill="#E8C675"/>' +
      '</g></svg>'
    );
  }

  function svgProductArt(product) {
    var p = product.palette;
    var id = product.id;
    var shape = '';
    if (id === 'zhigu' || id === 'shanghe') {
      // 礼盒矢量造型
      shape =
        '<rect x="18" y="22" width="64" height="52" rx="6" fill="' + p.accent + '" opacity="0.22"/>' +
        '<rect x="22" y="26" width="56" height="44" rx="4" fill="' + p.bg + '" stroke="' + p.accent + '" stroke-width="1.8"/>' +
        '<path d="M22 38 H78" stroke="' + p.accent + '" stroke-width="1.2"/>' +
        '<rect x="44" y="26" width="12" height="44" fill="' + p.trim + '" opacity="0.88"/>' +
        '<circle cx="50" cy="48" r="9" fill="' + p.accent + '"/>' +
        '<text x="50" y="51.5" font-size="8" font-weight="700" fill="' + p.bg + '" text-anchor="middle">津衛</text>';
    } else if (id === 'qiri') {
      // 7日便携袋装造型
      shape =
        '<rect x="16" y="22" width="68" height="54" rx="6" fill="#FFFFFF" stroke="' + p.accent + '" stroke-width="1.4"/>' +
        '<rect x="22" y="30" width="7" height="36" rx="2" fill="#2E6B56"/>' +
        '<rect x="31" y="30" width="7" height="36" rx="2" fill="#5A8F73"/>' +
        '<rect x="40" y="30" width="7" height="36" rx="2" fill="#B68F4C"/>' +
        '<rect x="49" y="30" width="7" height="36" rx="2" fill="#D17A47"/>' +
        '<rect x="58" y="30" width="7" height="36" rx="2" fill="#A83B2E"/>' +
        '<rect x="67" y="30" width="7" height="36" rx="2" fill="#4E6B62"/>' +
        '<rect x="75" y="30" width="5" height="36" rx="1.5" fill="#8C6A30"/>' +
        '<text x="50" y="20" font-size="7.5" fill="' + p.accent + '" font-weight="700" text-anchor="middle">7 DAYS TEA</text>';
    } else if (id === 'chuantong') {
      // 传统红纸包造型
      shape =
        '<path d="M28 20 H72 L76 74 H24 Z" fill="#EBD7BE" stroke="#A83B2E" stroke-width="1.6"/>' +
        '<rect x="37" y="30" width="26" height="34" rx="2" fill="#A83B2E"/>' +
        '<text x="50" y="45" font-size="7.5" fill="#FBF5E8" font-weight="700" text-anchor="middle">津味</text>' +
        '<text x="50" y="56" font-size="7.5" fill="#FBF5E8" font-weight="700" text-anchor="middle">高碎</text>';
    } else {
      // 经典圆听茶罐造型
      var tinLabel = id === 'miantea' ? '棉.tea' : product.name;
      var tinFontSize = tinLabel.length >= 5 ? '5.8' : '7.2';
      shape =
        '<ellipse cx="50" cy="24" rx="22" ry="6" fill="' + p.accent + '"/>' +
        '<rect x="28" y="24" width="44" height="46" fill="' + p.accent + '"/>' +
        '<ellipse cx="50" cy="70" rx="22" ry="6" fill="' + p.accent + '"/>' +
        '<rect x="30" y="33" width="40" height="28" rx="3" fill="#FBF5E8" opacity="0.95"/>' +
        '<rect x="32.5" y="35.5" width="35" height="23" rx="2" fill="none" stroke="' + p.trim + '" stroke-width="1"/>' +
        '<text x="50" y="46.5" font-size="' + tinFontSize + '" font-weight="700" fill="' + p.accent + '" text-anchor="middle">' + tinLabel + '</text>' +
        '<text x="50" y="55.5" font-size="6" fill="' + p.trim + '" text-anchor="middle">老津衛</text>';
    }
    return (
      '<svg viewBox="0 0 100 88" width="100%" height="100%" aria-hidden="true">' +
      '<defs><radialGradient id="g-' + id + '" cx="50%" cy="45%" r="55%">' +
      '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.55"/>' +
      '<stop offset="100%" stop-color="' + p.bg + '" stop-opacity="1"/>' +
      '</radialGradient></defs>' +
      '<rect width="100" height="88" rx="8" fill="' + p.bg + '"/>' +
      '<circle cx="18" cy="18" r="14" fill="' + p.accent + '" opacity="0.08"/>' +
      '<circle cx="84" cy="72" r="16" fill="' + p.trim + '" opacity="0.1"/>' +
      shape +
      '</svg>'
    );
  }

  function svgFlavorRadar(flavor) {
    // 4 axes: Top(aroma), Right(mellow), Bottom(endurance), Left(sweetness)
    var cx = 75, cy = 66, r = 42;
    function pt(val, angleDeg) {
      var rad = (angleDeg * Math.PI) / 180;
      var dist = (val / 100) * r;
      return (cx + dist * Math.cos(rad)).toFixed(1) + ',' + (cy + dist * Math.sin(rad)).toFixed(1);
    }
    var poly = [
      pt(flavor.aroma, -90),
      pt(flavor.mellow, 0),
      pt(flavor.endurance, 90),
      pt(flavor.sweetness, 180)
    ].join(' ');
    var rings = [1, 0.7, 0.4].map(function (k) {
      var d = r * k;
      return '<polygon points="' + cx + ',' + (cy - d) + ' ' + (cx + d) + ',' + cy + ' ' + cx + ',' + (cy + d) + ' ' + (cx - d) + ',' + cy + '" fill="none" stroke="#D8D2C5" stroke-width="0.8"/>';
    }).join('');
    return (
      '<svg viewBox="0 0 150 132" width="142" height="124" aria-hidden="true">' +
      rings +
      '<line x1="' + cx + '" y1="' + (cy - r) + '" x2="' + cx + '" y2="' + (cy + r) + '" stroke="#DFD9CC" stroke-width="0.8"/>' +
      '<line x1="' + (cx - r) + '" y1="' + cy + '" x2="' + (cx + r) + '" y2="' + cy + '" stroke="#DFD9CC" stroke-width="0.8"/>' +
      '<polygon points="' + poly + '" fill="rgba(46, 107, 86, 0.24)" stroke="#2E6B56" stroke-width="1.8"/>' +
      '<text x="' + cx + '" y="14" font-size="8.5" fill="#1F2925" font-weight="600" text-anchor="middle">花香浓度 ' + flavor.aroma + '</text>' +
      '<text x="' + (cx + r + 4) + '" y="' + (cy + 3) + '" font-size="8.5" fill="#1F2925" font-weight="600" text-anchor="start">醇厚 ' + flavor.mellow + '</text>' +
      '<text x="' + cx + '" y="' + (cy + r + 14) + '" font-size="8.5" fill="#1F2925" font-weight="600" text-anchor="middle">耐泡度 ' + flavor.endurance + '</text>' +
      '<text x="' + (cx - r - 4) + '" y="' + (cy + 3) + '" font-size="8.5" fill="#1F2925" font-weight="600" text-anchor="end">回甘 ' + flavor.sweetness + '</text>' +
      '</svg>'
    );
  }

  function svgQrCode(seedStr, size) {
    var s = size || 96;
    var cells = 11;
    var hash = 0;
    for (var i = 0; i < seedStr.length; i++) {
      hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
    }
    var rects = '';
    function isFinder(r, c) {
      return (r < 3 && c < 3) || (r < 3 && c >= cells - 3) || (r >= cells - 3 && c < 3);
    }
    for (var r = 0; r < cells; r++) {
      for (var c = 0; c < cells; c++) {
        if (isFinder(r, c)) continue;
        var bit = ((hash >> ((r * 7 + c * 3) % 24)) ^ (r * c + r + c)) & 1;
        if (bit) {
          rects += '<rect x="' + (c * 8 + 6) + '" y="' + (r * 8 + 6) + '" width="6.5" height="6.5" rx="1" fill="#192E28"/>';
        }
      }
    }
    function finder(x, y) {
      return '<rect x="' + x + '" y="' + y + '" width="22" height="22" rx="3" fill="none" stroke="#192E28" stroke-width="3"/>' +
             '<rect x="' + (x + 6) + '" y="' + (y + 6) + '" width="10" height="10" rx="1.5" fill="#A83B2E"/>';
    }
    return (
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<rect width="100" height="100" rx="6" fill="#FFFFFF" stroke="#E4DFD3"/>' +
      finder(6, 6) + finder(72, 6) + finder(6, 72) +
      rects +
      '</svg>'
    );
  }

  function svgSunCode(seedStr, size) {
    var s = size || 84;
    var lines = '';
    var hash = 0;
    for (var i = 0; i < seedStr.length; i++) hash = (hash * 33 + seedStr.charCodeAt(i)) >>> 0;
    for (var a = 0; a < 36; a++) {
      var deg = a * 10;
      var innerR = 24 + ((hash >> (a % 16)) & 3) * 2.5;
      var outerR = 36 + ((hash >> ((a + 5) % 16)) & 3) * 2.5;
      var rad = (deg * Math.PI) / 180;
      var x1 = (50 + innerR * Math.cos(rad)).toFixed(1);
      var y1 = (50 + innerR * Math.sin(rad)).toFixed(1);
      var x2 = (50 + outerR * Math.cos(rad)).toFixed(1);
      var y2 = (50 + outerR * Math.sin(rad)).toFixed(1);
      lines += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#192E28" stroke-width="2.4" stroke-linecap="round"/>';
    }
    return (
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle cx="50" cy="50" r="46" fill="#FFFFFF" stroke="#E4DFD3"/>' +
      lines +
      '<circle cx="50" cy="50" r="17" fill="#2E6B56"/>' +
      '<text x="50" y="53.5" font-size="9.5" fill="#FBF5E8" font-weight="700" text-anchor="middle">老津衛</text>' +
      '</svg>'
    );
  }

  // =========================================================================
  // 3. 工具函数
  // =========================================================================

  function getFutureDays() {
    var labels = ['今天', '明天', '后天', '周六', '周日'];
    var dates = ['11/24', '11/25', '11/26', '11/27', '11/28'];
    return labels.map(function (lb, i) {
      return { idx: i, label: lb, date: dates[i] };
    });
  }

  function findProduct(id) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].id === id) return PRODUCTS[i];
    }
    return PRODUCTS[0];
  }

  function findTier(lvl) {
    for (var i = 0; i < MEMBER_TIERS.length; i++) {
      if (MEMBER_TIERS[i].level === lvl) return MEMBER_TIERS[i];
    }
    return MEMBER_TIERS[0];
  }

  function annoBadge(num, state) {
    if (!state.showAnnotations) return '';
    return '<span class="mock-anno-pin" title="设计标注 ' + num + '">' + num + '</span>';
  }

  function getCartTotal(cart) {
    var count = 0;
    var amount = 0;
    Object.keys(cart).forEach(function (pid) {
      var q = cart[pid] || 0;
      if (q > 0) {
        count += q;
        amount += findProduct(pid).price * q;
      }
    });
    return { count: count, amount: amount };
  }

  function calculateDiscountDemo(state) {
    // Base cart in calculator: 直沽香针 ¥298 + 满天星高碎 ¥58 = ¥356.00
    var zhiguPrice = 298;
    var mtsxPrice = 58;
    var originalTotal = zhiguPrice + mtsxPrice; // 356

    var tier = findTier(state.calcLevel);
    var afterMember = +(originalTotal * tier.discountRate).toFixed(2);
    var memberSave = +(originalTotal - afterMember).toFixed(2);

    var couponSave = 0;
    var couponDesc = '未使用优惠券';
    if (state.calcCoupon === 'new99' && afterMember >= 99) {
      couponSave = 20;
      couponDesc = '新人满99减20';
    } else if (state.calcCoupon === 'vip299' && afterMember >= 299) {
      couponSave = 50;
      couponDesc = '会员满299减50';
    } else if (state.calcCoupon === 'zhigu88') {
      var zhiguAfterMember = zhiguPrice * tier.discountRate;
      couponSave = +(zhiguAfterMember * 0.12).toFixed(2);
      couponDesc = '直沽香针88折券（折扣券）';
    }
    var afterCoupon = Math.max(0.01, +(afterMember - couponSave).toFixed(2));

    var pointsMax = +(afterCoupon * 0.3).toFixed(2);
    var pointsSave = state.calcUsePoints ? Math.min(10, pointsMax) : 0;
    var afterPoints = Math.max(0.01, +(afterCoupon - pointsSave).toFixed(2));

    var baseShip = 10;
    var shipFee = state.calcFreeShipping ? 0 : baseShip;
    var shipSave = state.calcFreeShipping ? baseShip : 0;

    var finalPay = Math.max(0.01, +(afterPoints + shipFee).toFixed(2));
    var totalSaved = +(originalTotal + baseShip - finalPay).toFixed(2);
    var growthEarned = Math.floor(Math.max(0, finalPay - shipFee));

    return {
      originalTotal: originalTotal,
      tier: tier,
      memberSave: memberSave,
      afterMember: afterMember,
      couponSave: couponSave,
      couponDesc: couponDesc,
      afterCoupon: afterCoupon,
      pointsSave: pointsSave,
      pointsMax: pointsMax,
      afterPoints: afterPoints,
      baseShip: baseShip,
      shipFee: shipFee,
      shipSave: shipSave,
      finalPay: finalPay,
      totalSaved: totalSaved,
      growthEarned: growthEarned
    };
  }

  // =========================================================================
  // 4. 8大高保真交互页面渲染器
  // =========================================================================

  function renderScreen01(state) {
    var store = STORES[state.selectedStore];
    var banners = [
      {
        tag: '天津市非物质文化遗产',
        title: '张津生非遗拼配技艺',
        sub: '传承40+茉莉拼配配方 · 北方第一香 · 浓香杀口',
        cta: '探秘非遗好茶',
        targetScreen: '02',
        bg: 'linear-gradient(135deg, #192E28 0%, #2E6B56 68%, #3B7C64 100%)'
      },
      {
        tag: '国际会务礼遇 · 天津礼物',
        title: '2018达沃斯同脉 · 棉.tea城市跨界',
        sub: '上合礼叙津门香针 & 棉3创意联名同步首发',
        cta: '逛非遗礼盒馆',
        targetScreen: '02',
        bg: 'linear-gradient(135deg, #4A281E 0%, #8C3B2B 65%, #B68F4C 100%)'
      }
    ];
    var curBanner = banners[state.bannerIndex];
    var hotIds = ['mantianxing', 'zhigu', 'qiri'];

    var stories = [
      { title: '为什么老天津卫独爱“杀口”高碎？', sub: '揭秘张津生第07号六窨配方', tag: '工艺手札' },
      { title: '一朵伏花九次窨：见花不见花', sub: '横州鲜花与北上茶坯的跨海相逢', tag: '非遗溯源' },
      { title: '当老字号撞上棉3工业风：棉.tea', sub: '年轻人的第一罐新中式冷泡茉莉', tag: '城市跨界' }
    ];

    var searchHtml = '';
    if (state.homeSearchQuery.trim()) {
      var q = state.homeSearchQuery.trim();
      var matched = PRODUCTS.filter(function (p) {
        return p.name.indexOf(q) !== -1 || p.sub.indexOf(q) !== -1 || p.tags.join(',').indexOf(q) !== -1;
      }).slice(0, 3);
      searchHtml =
        '<div class="mock-home-search-pop">' +
        (matched.length
          ? matched.map(function (p) {
              return '<button type="button" class="mock-search-hit" data-action="open-product" data-pid="' + p.id + '"><span>' + p.name + '</span><strong>¥' + p.price + '</strong></button>';
            }).join('')
          : '<div class="mock-search-empty">未找到“' + q + '”，试试搜：高碎 / 香针 / 棉</div>') +
        '</div>';
    }

    return (
      '<div class="mock-page mock-p01">' +
      '  <div class="mock-p01-masthead">' +
      '    <div class="mock-brand-lockup">' +
             svgSeal('老津衛', 24) +
      '      <div><div class="mock-brand-name">老津衛 · 非遗茉莉</div><div class="mock-brand-sub">始创津门 · 北方第一香</div></div>' +
      '    </div>' +
      '    <button type="button" class="mock-store-pill" data-action="open-modal" data-modal="store-picker">' +
      '      <span class="mock-dot-live"></span>' + store.shortName + ' ▾' +
      '    </button>' +
      '  </div>' +

      '  <div class="mock-search-bar">' +
      '    <span class="mock-search-icon">⌕</span>' +
      '    <input type="text" class="mock-search-input" data-action="home-search" value="' + state.homeSearchQuery.replace(/"/g, '&quot;') + '" placeholder="搜高碎、直沽香针、冷泡、五大道…" />' +
      (state.homeSearchQuery ? '<button type="button" class="mock-search-clear" data-action="clear-home-search">×</button>' : '') +
      '  </div>' +
         searchHtml +

      '  <div class="mock-hero-banner" style="background:' + curBanner.bg + '">' +
           annoBadge('①', state) +
      '    <div class="mock-hero-jasmine">' + svgJasmineFlower('#FBF5E8', 0.16) + '</div>' +
      '    <div class="mock-hero-tag">' + curBanner.tag + '</div>' +
      '    <div class="mock-hero-title">' + curBanner.title + '</div>' +
      '    <div class="mock-hero-sub">' + curBanner.sub + '</div>' +
      '    <div class="mock-hero-foot">' +
      '      <button type="button" class="mock-hero-cta" data-action="nav-screen" data-screen="' + curBanner.targetScreen + '">' + curBanner.cta + ' →</button>' +
      '      <div class="mock-banner-dots">' +
      '        <button type="button" class="mock-dot-btn ' + (state.bannerIndex === 0 ? 'is-active' : '') + '" data-action="set-banner" data-idx="0" aria-label="海报1"></button>' +
      '        <button type="button" class="mock-dot-btn ' + (state.bannerIndex === 1 ? 'is-active' : '') + '" data-action="set-banner" data-idx="1" aria-label="海报2"></button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +

      '  <div class="mock-kingkong-wrap">' +
           annoBadge('②', state) +
      '    <div class="mock-kingkong-grid">' +
      '      <button type="button" class="mock-kk-item" data-action="nav-screen" data-screen="02"><span class="mock-kk-ico mock-kk-jade">罐</span><span>茶坊购茶</span></button>' +
      '      <button type="button" class="mock-kk-item" data-action="nav-screen" data-screen="03"><span class="mock-kk-ico mock-kk-gold">亭</span><span>茶社订座</span></button>' +
      '      <button type="button" class="mock-kk-item" data-action="nav-screen" data-screen="04"><span class="mock-kk-ico mock-kk-crimson">雅</span><span>非遗活动</span></button>' +
      '      <button type="button" class="mock-kk-item" data-action="nav-screen" data-screen="06"><span class="mock-kk-ico mock-kk-ink">券</span><span>领券中心</span><em class="mock-kk-hot">减50</em></button>' +
      '    </div>' +
      '  </div>' +

      '  <div class="mock-near-card">' +
           annoBadge('③', state) +
      '    <div class="mock-near-top">' +
      '      <div>' +
      '        <div class="mock-near-title">' + store.name + ' <span class="mock-status-tag">' + store.status + '</span></div>' +
      '        <div class="mock-near-meta">距您 ' + store.distance + ' · ' + store.address + '</div>' +
      '      </div>' +
      '      <button type="button" class="mock-btn-xs-jade" data-action="nav-screen" data-screen="03">一键约座</button>' +
      '    </div>' +
      '    <div class="mock-near-bottom">' +
      '      <span>当前余 <strong>' + store.roomsLeft + ' 间</strong>可约雅间</span>' +
      '      <span>自提备茶：' + store.pickupWait + '</span>' +
      '    </div>' +
      '  </div>' +

      '  <div class="mock-section-head">' +
      '    <span>非遗拼配故事</span>' +
           annoBadge('④', state) +
      '    <button type="button" class="mock-link-more" data-action="nav-screen" data-screen="04">品鉴沙龙 ›</button>' +
      '  </div>' +
      '  <div class="mock-story-scroll">' +
      stories.map(function (st, idx) {
        return (
          '<button type="button" class="mock-story-card ' + (state.activeStoryIdx === idx ? 'is-picked' : '') + '" data-action="pick-story" data-idx="' + idx + '">' +
          '  <span class="mock-story-tag">' + st.tag + '</span>' +
          '  <div class="mock-story-title">' + st.title + '</div>' +
          '  <div class="mock-story-sub">' + st.sub + '</div>' +
          '</button>'
        );
      }).join('') +
      '  </div>' +

      '  <div class="mock-section-head">' +
      '    <span>津味热销榜</span>' +
      '    <button type="button" class="mock-link-more" data-action="nav-screen" data-screen="02">全部茶品 ›</button>' +
      '  </div>' +
      '  <div class="mock-hot-list">' +
      hotIds.map(function (pid, idx) {
        var p = findProduct(pid);
        return (
          '<div class="mock-hot-item" data-action="open-product" data-pid="' + p.id + '">' +
          '  <div class="mock-hot-rank">0' + (idx + 1) + '</div>' +
          '  <div class="mock-hot-thumb">' + svgProductArt(p) + '</div>' +
          '  <div class="mock-hot-info">' +
          '    <div class="mock-hot-name">' + p.name + ' <span class="mock-tag-mini">' + p.tags[0] + '</span></div>' +
          '    <div class="mock-hot-sub">' + p.sub + '</div>' +
          '    <div class="mock-hot-price"><strong>¥' + p.price + '</strong> <span>会员¥' + p.memberPrice + '</span></div>' +
          '  </div>' +
          '  <button type="button" class="mock-add-circle" data-action="add-cart" data-pid="' + p.id + '" title="加购">+</button>' +
          '</div>'
        );
      }).join('') +
      '  </div>' +
      '</div>'
    );
  }

  function renderProductDetail(state) {
    var p = findProduct(state.selectedProductId);
    var comm = (p.price * p.commissionRate).toFixed(1);
    return (
      '<div class="mock-page mock-pdp">' +
      '  <div class="mock-pdp-hero" style="background:' + p.palette.bg + '">' +
      '    <button type="button" class="mock-pdp-back" data-action="close-product">‹ 返回茶坊列表</button>' +
      '    <div class="mock-pdp-art">' + svgProductArt(p) + '</div>' +
      '    <div class="mock-pdp-badge-row">' +
      '      <span class="mock-pdp-pill">' + p.badge + '</span>' +
      '      <span class="mock-pdp-pill">' + p.spec + '</span>' +
      '      <span class="mock-pdp-pill">' + p.sales + '</span>' +
      '    </div>' +
      '  </div>' +

      '  <div class="mock-pdp-card">' +
      '    <div class="mock-pdp-price-row">' +
      '      <div><span class="mock-price-lg">¥' + p.price + '</span> <span class="mock-vip-pill">会员价 ¥' + p.memberPrice + '</span></div>' +
      '      <span class="mock-fulfill-badge">' + (state.fulfillmentMode === 'pickup' ? '门店自提 · 0运费' : '总仓快递 · 满99包邮') + '</span>' +
      '    </div>' +
      '    <div class="mock-pdp-title">' + p.name + '</div>' +
      '    <div class="mock-pdp-sub">' + p.sub + '</div>' +
      '    <div class="mock-pdp-tags">' + p.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>' +
      '  </div>' +

      '  <button type="button" class="mock-pdp-coupon-bar" data-action="nav-screen" data-screen="06">' +
      '    <span><strong>领券更省</strong> · 满99减20 / 直沽香针88折券</span>' +
      '    <span>去领券 ›</span>' +
      '  </button>' +

      '  <div class="mock-pdp-card">' +
      '    <div class="mock-pdp-sec-title">四维品茗风味雷达 ' + annoBadge('③', state) + '</div>' +
      '    <div class="mock-radar-wrap">' +
      '      <div class="mock-radar-svg">' + svgFlavorRadar(p.flavor) + '</div>' +
      '      <div class="mock-radar-bars">' +
      '        <div class="mock-bar-row"><span>花香浓度</span><div><i style="width:' + p.flavor.aroma + '%"></i></div><b>' + p.flavor.aroma + '</b></div>' +
      '        <div class="mock-bar-row"><span>茶韵醇厚</span><div><i style="width:' + p.flavor.mellow + '%"></i></div><b>' + p.flavor.mellow + '</b></div>' +
      '        <div class="mock-bar-row"><span>耐泡度</span><div><i style="width:' + p.flavor.endurance + '%"></i></div><b>' + p.flavor.endurance + '</b></div>' +
      '        <div class="mock-bar-row"><span>鲜爽回甘</span><div><i style="width:' + p.flavor.sweetness + '%"></i></div><b>' + p.flavor.sweetness + '</b></div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +

      '  <div class="mock-pdp-card mock-trace-card">' +
      '    <div class="mock-pdp-sec-title">非遗拼配溯源卡</div>' +
      '    <div class="mock-trace-row"><span>窨制次数/工艺</span><strong>' + p.scentCount + '</strong></div>' +
      '    <div class="mock-trace-row"><span>茶坯产地/花源</span><strong>' + p.origin + '</strong></div>' +
      '    <div class="mock-trace-row"><span>传承人监制</span><strong>' + p.master + '</strong></div>' +
      '    <div class="mock-trace-row"><span>冲泡指南</span><strong>' + p.brewing + '</strong></div>' +
      '  </div>' +

      '  <div class="mock-pdp-actions">' +
           annoBadge('④', state) +
      '    <button type="button" class="mock-pdp-share" data-action="nav-screen" data-screen="07">分享赚 ¥' + comm + '</button>' +
      '    <button type="button" class="mock-pdp-gift" data-action="toast" data-msg="已切换微信送礼心意卡模式：可填写祝福语后发给好友填写收货地址">送TA心意</button>' +
      '    <button type="button" class="mock-pdp-buy" data-action="add-cart" data-pid="' + p.id + '">立即购买</button>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderScreen02(state) {
    if (state.selectedProductId) {
      return renderProductDetail(state);
    }
    var store = STORES[state.selectedStore];
    var cats = [
      { id: 'all', label: '全部茶品' },
      { id: 'classic', label: '经典津味' },
      { id: 'gift', label: '非遗礼盒' },
      { id: 'portable', label: '年轻便携' },
      { id: 'collab', label: '文创联名' }
    ];
    var list = PRODUCTS.filter(function (p) {
      return state.shopCategory === 'all' || p.category === state.shopCategory;
    });
    var cartInfo = getCartTotal(state.cart);

    return (
      '<div class="mock-page mock-p02">' +
      '  <div class="mock-fulfill-switch">' +
           annoBadge('①', state) +
      '    <button type="button" class="mock-mode-pill ' + (state.fulfillmentMode === 'delivery' ? 'is-active' : '') + '" data-action="set-fulfill" data-mode="delivery">快递寄递</button>' +
      '    <button type="button" class="mock-mode-pill ' + (state.fulfillmentMode === 'pickup' ? 'is-active' : '') + '" data-action="set-fulfill" data-mode="pickup">到店自提</button>' +
      '  </div>' +

      '  <div class="mock-fulfill-tip">' +
      (state.fulfillmentMode === 'delivery'
        ? '<span>总仓直发 · <strong>实付满¥99全国包邮</strong>（未满基础运费¥10）</span>'
        : '<span>自提门店：<strong>' + store.shortName + '</strong>（' + store.pickupWait + ' · 0运费）</span><button type="button" class="mock-mini-switch" data-action="open-modal" data-modal="store-picker">换店</button>') +
      '  </div>' +

      '  <div class="mock-cat-wrap">' +
           annoBadge('②', state) +
      '    <div class="mock-cat-tabs">' +
      cats.map(function (c) {
        return '<button type="button" class="mock-cat-btn ' + (state.shopCategory === c.id ? 'is-active' : '') + '" data-action="set-shop-cat" data-cat="' + c.id + '">' + c.label + '</button>';
      }).join('') +
      '    </div>' +
      '  </div>' +

      '  <div class="mock-prod-grid">' +
      list.map(function (p) {
        var qty = state.cart[p.id] || 0;
        return (
          '<div class="mock-prod-card">' +
          '  <div class="mock-prod-img" data-action="open-product" data-pid="' + p.id + '">' +
               svgProductArt(p) +
          '    <span class="mock-prod-badge">' + p.badge + '</span>' +
          '  </div>' +
          '  <div class="mock-prod-body">' +
          '    <div class="mock-prod-title" data-action="open-product" data-pid="' + p.id + '">' + p.name + '</div>' +
          '    <div class="mock-prod-flavor">' + p.tags.join(' · ') + '</div>' +
          '    <div class="mock-prod-vip">会员 ¥' + p.memberPrice + '</div>' +
          '    <div class="mock-prod-foot">' +
          '      <span class="mock-prod-price">¥' + p.price + '</span>' +
          '      <div class="mock-qty-ctrl">' +
          (qty > 0
            ? '<button type="button" class="mock-qty-btn" data-action="dec-cart" data-pid="' + p.id + '">−</button><span>' + qty + '</span>'
            : '') +
          '        <button type="button" class="mock-qty-btn is-plus" data-action="add-cart" data-pid="' + p.id + '">+</button>' +
          '      </div>' +
          '    </div>' +
          '  </div>' +
          '</div>'
        );
      }).join('') +
      '  </div>' +

      '  <div class="mock-cart-bar">' +
      '    <button type="button" class="mock-cart-info" data-action="open-modal" data-modal="cart-preview">' +
      '      <span class="mock-cart-bag">袋<b>' + cartInfo.count + '</b></span>' +
      '      <div><strong>¥' + cartInfo.amount + '</strong><small>' + (state.fulfillmentMode === 'pickup' ? '门店自提 · 免运费' : (cartInfo.amount >= 99 ? '已满99包邮' : '差¥' + (99 - cartInfo.amount) + '包邮')) + '</small></div>' +
      '    </button>' +
      '    <button type="button" class="mock-cart-go" data-action="nav-screen" data-screen="06">领券去结算 ›</button>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderScreen03(state) {
    var days = getFutureDays();
    var store = STORES[state.selectedStore];
    var spaces = SPACES.filter(function (sp) {
      return sp.store === state.selectedStore || sp.store === 'both';
    });
    var activeSpace = spaces[0];
    for (var i = 0; i < spaces.length; i++) {
      if (spaces[i].id === state.bookingSpaceId) { activeSpace = spaces[i]; break; }
    }
    var addonsFee = (state.bookingAddons.snack ? 58 : 0) + (state.bookingAddons.masterTalk ? 88 : 0);
    var totalDeposit = activeSpace.deposit + addonsFee;

    return (
      '<div class="mock-page mock-p03">' +
      '  <div class="mock-store-tabs">' +
           annoBadge('①', state) +
      '    <button type="button" class="mock-st-btn ' + (state.selectedStore === 'wudadao' ? 'is-active' : '') + '" data-action="set-store" data-store="wudadao">' +
      '      <strong>老津卫五大道茶社</strong><span>1.2km · 余2雅间</span>' +
      '    </button>' +
      '    <button type="button" class="mock-st-btn ' + (state.selectedStore === 'yupinxuan' ? 'is-active' : '') + '" data-action="set-store" data-store="yupinxuan">' +
      '      <strong>御品轩旗舰馆</strong><span>3.6km · 余3雅间</span>' +
      '    </button>' +
      '  </div>' +

      '  <div class="mock-date-strip">' +
      days.map(function (d) {
        return (
          '<button type="button" class="mock-date-chip ' + (state.bookingDateIdx === d.idx ? 'is-active' : '') + '" data-action="set-book-date" data-idx="' + d.idx + '">' +
          '  <b>' + d.label + '</b><span>' + d.date + '</span>' +
          '</button>'
        );
      }).join('') +
      '  </div>' +

      '  <div class="mock-space-list">' +
      spaces.map(function (sp, idx) {
        var isSelectedSpace = sp.id === activeSpace.id;
        return (
          '<div class="mock-space-card ' + (isSelectedSpace ? 'is-selected' : '') + '">' +
          (idx === 0 ? annoBadge('②', state) : '') +
          '  <div class="mock-space-head" data-action="select-space" data-space="' + sp.id + '">' +
          '    <div>' +
          '      <div class="mock-space-name">' + sp.name + ' <span>' + sp.capacity + '</span></div>' +
          '      <div class="mock-space-desc">' + sp.feature + '</div>' +
          '    </div>' +
          '    <div class="mock-space-dep"><strong>¥' + sp.deposit + '</strong><small>定金</small></div>' +
          '  </div>' +
          '  <div class="mock-slot-grid">' +
          sp.slots.map(function (sl) {
            var isFull = sl.status === 'full';
            var isPicked = isSelectedSpace && state.bookingSlot === sl.time && !isFull;
            return (
              '<button type="button" class="mock-slot-btn ' + (isFull ? 'is-full' : '') + ' ' + (isPicked ? 'is-active' : '') + '" ' +
              (isFull ? 'disabled' : 'data-action="pick-slot" data-space="' + sp.id + '" data-slot="' + sl.time + '"') + '>' +
              '  <span>' + sl.time + '</span><em>' + (isPicked ? '已选' : sl.label) + '</em>' +
              '</button>'
            );
          }).join('') +
          '  </div>' +
          '</div>'
        );
      }).join('') +
      '  </div>' +

      '  <div class="mock-addon-box">' +
           annoBadge('③', state) +
      '    <div class="mock-addon-title">雅聚增值服务（可随单加选）</div>' +
      '    <label class="mock-addon-row">' +
      '      <input type="checkbox" data-action="toggle-addon" data-addon="snack" ' + (state.bookingAddons.snack ? 'checked' : '') + '/>' +
      '      <span>津味四宫格茶点拼盘（蜜三刀/槽子糕/鲜花饼）</span>' +
      '      <strong>+¥58</strong>' +
      '    </label>' +
      '    <label class="mock-addon-row">' +
      '      <input type="checkbox" data-action="toggle-addon" data-addon="masterTalk" ' + (state.bookingAddons.masterTalk ? 'checked' : '') + '/>' +
      '      <span>高级茶艺师「非遗拼配闻香讲解」30分钟</span>' +
      '      <strong>+¥88</strong>' +
      '    </label>' +
      '  </div>' +

      '  <div class="mock-book-bar">' +
           annoBadge('④', state) +
      '    <div>' +
      '      <div class="mock-book-total">定金总额 <strong>¥' + totalDeposit + '</strong></div>' +
      '      <div class="mock-book-tip">' + store.shortName + ' · ' + activeSpace.name + ' · 到店可抵茶资</div>' +
      '    </div>' +
      '    <button type="button" class="mock-book-submit" data-action="submit-booking">确认预约</button>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderScreen04(state) {
    var cats = [
      { id: 'all', label: '全部活动' },
      { id: 'tasting', label: '品鉴会' },
      { id: 'craft', label: '拼配体验' },
      { id: 'xiangsheng', label: '相声茶会' },
      { id: 'solar', label: '节气雅集' }
    ];
    var items = ACTIVITIES.filter(function (a) {
      return state.activityCat === 'all' || a.cat === state.activityCat;
    });

    return (
      '<div class="mock-page mock-p04">' +
      '  <div class="mock-act-banner">' +
      '    <div><strong>老津衛 · 非遗文化沙龙</strong><span>跟着张津生非遗传承人学拼配、品九窨、听津味相声</span></div>' +
           svgSeal('雅集', 26) +
      '  </div>' +

      '  <div class="mock-cat-wrap">' +
           annoBadge('①', state) +
      '    <div class="mock-cat-tabs">' +
      cats.map(function (c) {
        return '<button type="button" class="mock-cat-btn ' + (state.activityCat === c.id ? 'is-active' : '') + '" data-action="set-act-cat" data-cat="' + c.id + '">' + c.label + '</button>';
      }).join('') +
      '    </div>' +
      '  </div>' +

      '  <div class="mock-act-list">' +
      items.map(function (a, idx) {
        var joined = !!state.registeredActivities[a.id];
        var left = joined ? Math.max(0, a.seatsLeft - 1) : a.seatsLeft;
        var pct = Math.min(100, Math.round(((a.seatsTotal - left) / a.seatsTotal) * 100));
        return (
          '<div class="mock-act-card">' +
          (idx === 0 ? annoBadge('②', state) : '') +
          '  <div class="mock-act-top">' +
          '    <span class="mock-act-cat">' + a.catLabel + '</span>' +
          '    <span class="mock-act-gate ' + (a.tierGate > 1 ? 'is-vip' : '') + '">' + a.tierLabel + '</span>' +
          '  </div>' +
          '  <div class="mock-act-title">' + a.title + '</div>' +
          '  <div class="mock-act-desc">' + a.desc + '</div>' +
          '  <div class="mock-act-meta">🕒 ' + a.time + '</div>' +
          '  <div class="mock-act-meta">📍 ' + a.place + '</div>' +
          '  <div class="mock-act-quota">' +
          '    <div class="mock-quota-bar"><i style="width:' + pct + '%"></i></div>' +
          '    <span>余 <strong>' + left + '</strong> 席 / 限' + a.seatsTotal + '人</span>' +
          '  </div>' +
          '  <div class="mock-act-foot">' +
          '    <span class="mock-act-fee">' + a.feeText + '</span>' +
          (joined
            ? '<button type="button" class="mock-act-btn is-joined" data-action="open-checkin" data-aid="' + a.id + '">已报名 · 查看签到码 ' + (idx === 0 ? annoBadge('④', state) : '') + '</button>'
            : '<button type="button" class="mock-act-btn" data-action="open-act-confirm" data-aid="' + a.id + '">立即报名 ' + (idx === 0 ? annoBadge('③', state) : '') + '</button>') +
          '  </div>' +
          '</div>'
        );
      }).join('') +
      '  </div>' +
      '</div>'
    );
  }

  function renderScreen05(state) {
    var tier = findTier(state.memberLevel);
    var demoGrowth = tier.level === 1 ? 180 : (tier.level === 2 ? 1280 : (tier.level === 3 ? 3600 : 7200));
    var pct = tier.level === 4 ? 100 : Math.min(100, Math.round((demoGrowth / tier.nextPoints) * 100));
    var redeemed = !!state.redeemedGift;

    return (
      '<div class="mock-page mock-p05">' +
      '  <div class="mock-demo-bar">' +
           annoBadge('①', state) +
      '    <span>演示器 · 切换等级体验卡面：</span>' +
      '    <div class="mock-tier-pills">' +
      MEMBER_TIERS.map(function (t) {
        return '<button type="button" class="mock-tier-pill ' + (state.memberLevel === t.level ? 'is-active' : '') + '" data-action="set-member-lvl" data-lvl="' + t.level + '">Lv.' + t.level + '</button>';
      }).join('') +
      '    </div>' +
      '  </div>' +

      '  <div class="mock-member-card" style="background:' + tier.cardBg + '; color:' + tier.cardInk + '; border-color:' + tier.border + '">' +
      '    <div class="mock-mc-flower">' + svgJasmineFlower(tier.cardInk, 0.14) + '</div>' +
      '    <div class="mock-mc-top">' +
      '      <div>' +
      '        <span class="mock-mc-theme">' + tier.themeName + ' · Lv.' + tier.level + '</span>' +
      '        <div class="mock-mc-name">' + tier.name + '</div>' +
      '      </div>' +
      '      <span class="mock-mc-disc">' + tier.discountLabel + '</span>' +
      '    </div>' +
      '    <div class="mock-mc-prog">' +
      '      <div class="mock-mc-bar"><i style="width:' + pct + '%; background:' + tier.cardInk + '"></i></div>' +
      '      <div class="mock-mc-num" style="color:' + tier.cardSub + '">' +
      (tier.level === 4 ? '已达最高殿堂等级 · 成长值 ' + demoGrowth : '当前成长值 ' + demoGrowth + ' / ' + tier.nextPoints + '（实付购茶/约座累积）') +
      '      </div>' +
      '    </div>' +
      '  </div>' +

      '  <div class="mock-sec-title-sm">8大核心会员权益（自动标亮已解锁）' + annoBadge('②', state) + '</div>' +
      '  <div class="mock-benefit-grid">' +
      MEMBER_BENEFITS.map(function (b) {
        var ok = tier.unlocked.indexOf(b.id) !== -1;
        return (
          '<div class="mock-benefit-cell ' + (ok ? 'is-unlocked' : 'is-locked') + '">' +
          '  <div class="mock-ben-ico">' + b.icon + '</div>' +
          '  <div class="mock-ben-name">' + b.title + '</div>' +
          '  <div class="mock-ben-desc">' + (ok ? b.desc : b.req + '解锁') + '</div>' +
          '</div>'
        );
      }).join('') +
      '  </div>' +

      '  <div class="mock-points-card">' +
           annoBadge('③', state) +
      '    <div class="mock-pts-head">' +
      '      <div><span>可用茶缘积分</span><strong>' + state.points + ' 分</strong></div>' +
      '      <button type="button" class="mock-pts-rule" data-action="toast" data-msg="每实付1元积1分，100积分可抵扣¥1（单笔上限30%）">积分规则 ›</button>' +
      '    </div>' +
      '    <div class="mock-redeem-row">' +
      '      <div><strong>传统高碎尝鲜装（50g）</strong><small>需 500 积分 · 门店自提/随单发</small></div>' +
      (redeemed
        ? '<button type="button" class="mock-btn-redeemed" disabled>已兑好礼</button>'
        : '<button type="button" class="mock-btn-redeem" data-action="redeem-gift">500分兑换</button>') +
      '    </div>' +
      '  </div>' +

      '  <div class="mock-topup-box">' +
           annoBadge('④', state) +
      '    <div class="mock-sec-title-sm">津卫储值礼遇（仅消费时记成长值）</div>' +
      '    <div class="mock-topup-grid">' +
      '      <button type="button" class="mock-topup-card ' + (state.topupSelected === 500 ? 'is-active' : '') + '" data-action="select-topup" data-val="500">' +
      '        <strong>充 ¥500</strong><span>赠 ¥60 余额</span><em>相当于89折</em>' +
      '      </button>' +
      '      <button type="button" class="mock-topup-card ' + (state.topupSelected === 1000 ? 'is-active' : '') + '" data-action="select-topup" data-val="1000">' +
      '        <strong>充 ¥1000</strong><span>赠 ¥150 + 雅间券</span><em>送¥50雅间券</em>' +
      '      </button>' +
      '    </div>' +
      '    <button type="button" class="mock-topup-btn" data-action="open-modal" data-modal="member-topup">立即储值 ¥' + state.topupSelected + '</button>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderScreen06(state) {
    var calc = calculateDiscountDemo(state);
    var isDiscountPicked = state.calcCoupon === 'zhigu88';
    var isReductionPicked = state.calcCoupon === 'new99' || state.calcCoupon === 'vip299';

    return (
      '<div class="mock-page mock-p06">' +
      '  <div class="mock-sec-title-sm">领券中心（点击一键领券并用于下方演算）' + annoBadge('①', state) + '</div>' +
      '  <div class="mock-coupon-list">' +
      COUPONS.map(function (c) {
        var claimed = !!state.claimedCoupons[c.id];
        return (
          '<div class="mock-coupon-card">' +
          '  <div class="mock-cp-left">' +
          '    <strong>' + c.valueText + '</strong>' +
          '    <span>' + c.badge + '</span>' +
          '  </div>' +
          '  <div class="mock-cp-mid">' +
          '    <div class="mock-cp-name">' + c.name + '</div>' +
          '    <div class="mock-cp-cond">' + c.condText + ' · ' + c.scope + '</div>' +
          '  </div>' +
          '  <button type="button" class="mock-cp-btn ' + (claimed ? 'is-claimed' : '') + '" data-action="claim-coupon" data-cid="' + c.id + '">' +
          (claimed ? '已领取<br/>去使用' : '立即<br/>领取') +
          '  </button>' +
          '</div>'
        );
      }).join('') +
      '  </div>' +

      '  <div class="mock-calc-panel">' +
      '    <div class="mock-calc-head">' +
      '      <div><strong>实时优惠叠加结算演算器</strong><span>演示篮：直沽香针(¥298) + 满天星高碎(¥58) = ¥356</span></div>' +
      '    </div>' +

      '    <div class="mock-calc-step">' +
      '      <label>1. 切换会员等级（实时算折）' + annoBadge('②', state) + '</label>' +
      '      <div class="mock-calc-pills">' +
      MEMBER_TIERS.map(function (t) {
        return '<button type="button" class="mock-c-pill ' + (state.calcLevel === t.level ? 'is-active' : '') + '" data-action="set-calc-lvl" data-lvl="' + t.level + '">Lv.' + t.level + ' ' + t.discountLabel + '</button>';
      }).join('') +
      '      </div>' +
      '    </div>' +

      '    <div class="mock-calc-step">' +
      '      <label>2. 选择优惠券（演示满减券 vs 折扣券互斥）' + annoBadge('③', state) + '</label>' +
      (isDiscountPicked ? '<div class="mock-mutex-alert">⚠ 折扣券与满减券互斥！已选「直沽香针88折券」，满减券已灰显锁定</div>' : '') +
      (isReductionPicked ? '<div class="mock-mutex-tip">💡 提示：试试点下方“直沽香针88折券”，观察满减券自动置灰互斥效果</div>' : '') +
      '      <div class="mock-calc-coupon-opts">' +
      '        <button type="button" class="mock-c-opt ' + (state.calcCoupon === 'new99' ? 'is-active' : '') + (isDiscountPicked ? ' is-disabled' : '') + '" data-action="set-calc-coupon" data-coupon="new99">' +
      '          <span>满减 · 满99减20</span>' + (isDiscountPicked ? '<em>互斥禁用</em>' : '') +
      '        </button>' +
      '        <button type="button" class="mock-c-opt ' + (state.calcCoupon === 'vip299' ? 'is-active' : '') + (isDiscountPicked ? ' is-disabled' : '') + '" data-action="set-calc-coupon" data-coupon="vip299">' +
      '          <span>满减 · 满299减50</span>' + (isDiscountPicked ? '<em>互斥禁用</em>' : '') +
      '        </button>' +
      '        <button type="button" class="mock-c-opt is-disc-opt ' + (state.calcCoupon === 'zhigu88' ? 'is-active' : '') + '" data-action="set-calc-coupon" data-coupon="zhigu88">' +
      '          <span>折扣 · 直沽香针88折</span><em>' + (isDiscountPicked ? '再次点击取消' : '点此演示互斥') + '</em>' +
      '        </button>' +
      '      </div>' +
      '    </div>' +

      '    <div class="mock-calc-switches">' +
      '      <label><input type="checkbox" data-action="toggle-calc-points" ' + (state.calcUsePoints ? 'checked' : '') + '/> 积分抵现（用1,000分抵¥10，上限30%）</label>' +
      '      <label><input type="checkbox" data-action="toggle-calc-ship" ' + (state.calcFreeShipping ? 'checked' : '') + '/> 包邮券（抵扣标准快递费 ¥10）</label>' +
      '    </div>' +

      '    <div class="mock-calc-breakdown">' +
             annoBadge('④', state) +
      '      <div class="mock-cb-row"><span>① 商品原价（2件茶品）</span><b>¥' + calc.originalTotal.toFixed(2) + '</b></div>' +
      '      <div class="mock-cb-row"><span>② 会员专享折（' + calc.tier.name + ' · ' + calc.tier.discountLabel + '）</span><b class="is-minus">-¥' + calc.memberSave.toFixed(2) + '</b></div>' +
      '      <div class="mock-cb-row"><span>③ 优惠券抵扣（' + calc.couponDesc + '）</span><b class="is-minus">-¥' + calc.couponSave.toFixed(2) + '</b></div>' +
      '      <div class="mock-cb-row"><span>④ 积分抵现（上限¥' + calc.pointsMax.toFixed(0) + '）</span><b class="is-minus">-¥' + calc.pointsSave.toFixed(2) + '</b></div>' +
      '      <div class="mock-cb-row"><span>⑤ 快递运费（基础¥10 / 包邮券减免）</span><b>' + (calc.shipSave > 0 ? '<s style="color:#88968F">¥10.00</s> ¥0.00' : '+¥10.00') + '</b></div>' +
      '      <div class="mock-cb-final">' +
      '        <div><span>最终实付（封底线≥¥0.01）</span><small>共省 ¥' + calc.totalSaved.toFixed(2) + ' · 获 ' + calc.growthEarned + ' 成长值</small></div>' +
      '        <strong>¥' + calc.finalPay.toFixed(2) + '</strong>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderScreen07(state) {
    var topGoods = ['zhigu', 'shanghe', 'miantea', 'mantianxing'].map(findProduct);

    return (
      '<div class="mock-page mock-p07">' +
      '  <div class="mock-amb-card">' +
           annoBadge('①', state) +
      '    <div class="mock-amb-head">' +
      '      <div class="mock-amb-avatar">津</div>' +
      '      <div><div class="mock-amb-title">林先生 · 资深津卫茶使</div><div class="mock-amb-sub">茶使编号 TS-0829 · 一级直推佣金 12%~15%</div></div>' +
      '      <button type="button" class="mock-amb-cash" data-action="toast" data-msg="提现申请校验：订单过T+7售后期即可提现至微信零钱（满¥10起提，单笔上限¥2000）">提现</button>' +
      '    </div>' +
      '    <div class="mock-amb-metrics">' +
      '      <div><span>可提现佣金</span><strong>¥342.50</strong></div>' +
      '      <div><span>待结算(T+7)</span><strong>¥128.00</strong></div>' +
      '      <div><span>累计已赚</span><strong>¥1,890.00</strong></div>' +
      '    </div>' +
      '  </div>' +

      '  <div class="mock-compliance-bar">' +
           annoBadge('②', state) +
      '    <strong>合规分销红线公示</strong>' +
      '    <span>合规模式：一级直推 10%~15% + 二级团队管理奖 3%，严禁三级返利及任何形式入门费。</span>' +
      '  </div>' +

      '  <div class="mock-amb-tabs">' +
      '    <button type="button" class="mock-amb-tab ' + (state.ambassadorTab === 'goods' ? 'is-active' : '') + '" data-action="set-amb-tab" data-tab="goods">主推高佣茶品</button>' +
      '    <button type="button" class="mock-amb-tab ' + (state.ambassadorTab === 'clients' ? 'is-active' : '') + '" data-action="set-amb-tab" data-tab="clients">我的茶友锁客(3)</button>' +
      '  </div>' +

      (state.ambassadorTab === 'goods'
        ? '<div class="mock-amb-goods">' +
          topGoods.map(function (p, idx) {
            var earn = (p.price * p.commissionRate).toFixed(1);
            var ratePct = Math.round(p.commissionRate * 100);
            return (
              '<div class="mock-amb-item">' +
              (idx === 0 ? annoBadge('③', state) : '') +
              '  <div class="mock-amb-thumb">' + svgProductArt(p) + '</div>' +
              '  <div class="mock-amb-info">' +
              '    <div class="mock-amb-name">' + p.name + '</div>' +
              '    <div class="mock-amb-price">售价 ¥' + p.price + ' · <span>直推' + ratePct + '% 预计赚 ¥' + earn + '</span></div>' +
              '  </div>' +
              '  <button type="button" class="mock-poster-btn" data-action="open-poster" data-pid="' + p.id + '">生成推广海报</button>' +
              '</div>'
            );
          }).join('') +
          '</div>'
        : '<div class="mock-client-list">' +
          annoBadge('④', state) +
          AMBASSADOR_CLIENTS.map(function (c) {
            return (
              '<div class="mock-client-row">' +
              '  <div><strong>' + c.name + '</strong><span>' + c.lockDays + ' · ' + c.orders + '</span></div>' +
              '  <div class="mock-client-earn">+' + c.contrib + '</div>' +
              '</div>'
            );
          }).join('') +
          '</div>') +
      '</div>'
    );
  }

  function renderScreen08(state) {
    var store = STORES[state.staffStore];
    var queues = state.staffOrders;
    var storePickups = queues.pickup.filter(function (o) { return o.store === state.staffStore; });
    var storeBookings = queues.booking.filter(function (o) { return o.store === state.staffStore; });
    var storeActivities = queues.activity.filter(function (o) { return o.store === state.staffStore; });
    var activeQueue = state.staffQueueTab === 'pickup'
      ? storePickups
      : (state.staffQueueTab === 'booking' ? storeBookings : storeActivities);
    var pickupCount = storePickups.length;
    var bookingCount = storeBookings.length;
    var activityCount = storeActivities.length;

    return (
      '<div class="mock-page mock-p08">' +
      '  <div class="mock-staff-head">' +
           annoBadge('①', state) +
      '    <div>' +
      '      <span class="mock-staff-role">店员 / 茶艺师扫码核销端</span>' +
      '      <div class="mock-staff-store">' + store.name + '</div>' +
      '    </div>' +
      '    <button type="button" class="mock-staff-sw" data-action="toggle-staff-store">切店预览</button>' +
      '  </div>' +

      '  <div class="mock-verify-box">' +
           annoBadge('③', state) +
      '    <input type="text" maxlength="6" class="mock-code-input" data-action="staff-code-input" value="' + state.staffCodeInput.replace(/"/g, '&quot;') + '" placeholder="输入6位核销码（如 882419）" />' +
      '    <button type="button" class="mock-code-btn" data-action="staff-verify-code">核销</button>' +
      '  </div>' +

      '  <div class="mock-staff-tabs">' +
           annoBadge('②', state) +
      '    <button type="button" class="mock-stf-tab ' + (state.staffQueueTab === 'pickup' ? 'is-active' : '') + '" data-action="set-staff-tab" data-tab="pickup">到店自提单(' + pickupCount + ')</button>' +
      '    <button type="button" class="mock-stf-tab ' + (state.staffQueueTab === 'booking' ? 'is-active' : '') + '" data-action="set-staff-tab" data-tab="booking">茶社预约单(' + bookingCount + ')</button>' +
      '    <button type="button" class="mock-stf-tab ' + (state.staffQueueTab === 'activity' ? 'is-active' : '') + '" data-action="set-staff-tab" data-tab="activity">活动签到码(' + activityCount + ')</button>' +
      '  </div>' +

      '  <div class="mock-queue-list">' +
      (activeQueue.length
        ? activeQueue.map(function (item) {
            return (
              '<div class="mock-q-card">' +
              '  <div class="mock-q-top"><strong>核销码 ' + item.code + '</strong><span>' + item.time + '</span></div>' +
              '  <div class="mock-q-user">' + item.user + '</div>' +
              '  <div class="mock-q-items">' + item.items + '</div>' +
              '  <div class="mock-q-foot">' +
              '    <span>' + item.amount + '</span>' +
              '    <button type="button" class="mock-scan-btn" data-action="staff-verify-item" data-oid="' + item.id + '">模拟扫码核销</button>' +
              '  </div>' +
              '</div>'
            );
          }).join('')
        : '<div class="mock-q-empty">当前门店该队列已全部核销！<br/>可点击右上角“切店预览”查看另一门店队列</div>') +
      '  </div>' +

      '  <div class="mock-verified-sec">' +
           annoBadge('④', state) +
      '    <div class="mock-ver-head"><span>今日已核销（' + state.verifiedOrders.length + '）</span><em>自动记成长值+发关怀券</em></div>' +
      (state.verifiedOrders.length
        ? state.verifiedOrders.map(function (vo) {
            return (
              '<div class="mock-ver-row">' +
              '  <div><strong>' + vo.code + ' · ' + vo.user.split(' · ')[0] + '</strong><span>' + vo.items + '</span></div>' +
              '  <span class="mock-ver-ok">已核销 ✓</span>' +
              '</div>'
            );
          }).join('')
        : '<div class="mock-ver-hint">点击上方任意单据「模拟扫码核销」或输入 882419 体验完整闭环</div>') +
      '  </div>' +
      '</div>'
    );
  }

  // =========================================================================
  // 5. 真机内浮层 Modal 渲染
  // =========================================================================

  function renderPhoneModal(state) {
    if (!state.modal) return '';
    var m = state.modal;
    var body = '';

    if (m.type === 'store-picker') {
      body =
        '<div class="mock-m-title">选择老津衛门店</div>' +
        '<div class="mock-m-sub">切换门店后将同步自提库存与茶社雅间档期</div>' +
        ['wudadao', 'yupinxuan'].map(function (sid) {
          var s = STORES[sid];
          var cur = state.selectedStore === sid;
          return (
            '<button type="button" class="mock-m-store ' + (cur ? 'is-active' : '') + '" data-action="pick-store-close" data-store="' + sid + '">' +
            '  <div><strong>' + s.name + '</strong><span>' + s.address + ' · 距您 ' + s.distance + '</span></div>' +
            '  <em>' + (cur ? '当前' : '切换') + '</em>' +
            '</button>'
          );
        }).join('');
    } else if (m.type === 'booking-voucher') {
      var d = m.data;
      body =
        '<div class="mock-m-title">茶社雅间预约成功</div>' +
        '<div class="mock-voucher-box">' +
        '  <div class="mock-v-store">' + d.storeName + ' · ' + d.spaceName + '</div>' +
        '  <div class="mock-v-time">' + d.dateLabel + ' ' + d.slot + '</div>' +
        '  <div class="mock-v-qr">' + svgQrCode(d.code, 96) + '</div>' +
        '  <div class="mock-v-code">核销码：' + d.code + '</div>' +
        '  <div class="mock-v-dep">已付定金 ¥' + d.deposit + '（到店可全额抵扣茶资）</div>' +
        '</div>' +
        '<div class="mock-v-rule">退改规则：距开场2小时外取消免费全退；2小时内取消扣50%定金；超时30分钟未到场自动释放席位并记1次爽约。</div>' +
        '<button type="button" class="mock-m-primary" data-action="close-modal">完成并收起凭证</button>';
    } else if (m.type === 'activity-confirm') {
      var act = m.data;
      body =
        '<div class="mock-m-title">确认报名非遗活动</div>' +
        '<div class="mock-m-sub">' + act.title + '</div>' +
        '<div class="mock-m-detail">' +
        '  <div><span>时间</span><b>' + act.time + '</b></div>' +
        '  <div><span>地点</span><b>' + act.place + '</b></div>' +
        '  <div><span>门槛</span><b>' + act.tierLabel + '</b></div>' +
        '  <div><span>费用</span><b>' + act.feeText + '</b></div>' +
        '</div>' +
        '<div class="mock-v-rule">成团保障：最低 ' + act.minGroup + ' 人成团，若开场前24小时未达标将自动全额原路退款。</div>' +
        '<div class="mock-m-btns">' +
        '  <button type="button" class="mock-m-sec" data-action="close-modal">取消</button>' +
        '  <button type="button" class="mock-m-primary" data-action="confirm-activity" data-aid="' + act.id + '">提交报名</button>' +
        '</div>';
    } else if (m.type === 'activity-checkin') {
      var actC = m.data;
      body =
        '<div class="mock-m-title">活动电子签到二维码</div>' +
        '<div class="mock-voucher-box">' +
        '  <div class="mock-v-store">' + actC.title + '</div>' +
        '  <div class="mock-v-time">' + actC.time + '</div>' +
        '  <div class="mock-v-qr">' + svgQrCode(actC.id + '-checkin', 96) + '</div>' +
        '  <div class="mock-v-code">签到码：7718' + actC.seatsTotal + '</div>' +
        '</div>' +
        '<div class="mock-v-rule">到场后请向茶社工作人员出示此签到二维码，扫码核销后即不可退费。</div>' +
        '<button type="button" class="mock-m-primary" data-action="close-modal">我知道了</button>';
    } else if (m.type === 'poster') {
      var p = m.data;
      var earn = (p.price * p.commissionRate).toFixed(1);
      body =
        '<div class="mock-m-title">生成津卫茶使专属海报</div>' +
        '<div class="mock-poster-canvas">' +
        '  <div class="mock-pc-top"><span>天津非遗 · 老津衛茉莉花茶</span>' + svgSeal('老津衛', 22) + '</div>' +
        '  <div class="mock-pc-art">' + svgProductArt(p) + '</div>' +
        '  <div class="mock-pc-name">' + p.name + '</div>' +
        '  <div class="mock-pc-sub">' + p.master + '</div>' +
        '  <div class="mock-pc-foot">' +
        '    <div><strong>¥' + p.price + '</strong><span>长按识别太阳码下单<br/>茶使 TS-0829 邀您品鉴</span></div>' +
             svgSunCode(p.id + '-ts0829', 64) +
        '  </div>' +
        '</div>' +
        '<div class="mock-v-rule">新客首次扫码自动锁客30天；好友签收过T+7无理由期后，您将获得 <strong>¥' + earn + '</strong> 直推佣金。</div>' +
        '<button type="button" class="mock-m-primary" data-action="save-poster">保存国风海报到手机相册</button>';
    } else if (m.type === 'cart-preview') {
      var entries = Object.keys(state.cart).filter(function (k) { return state.cart[k] > 0; });
      body =
        '<div class="mock-m-title">茶坊购茶袋（' + getCartTotal(state.cart).count + '件）</div>' +
        '<div class="mock-m-cart-list">' +
        (entries.length
          ? entries.map(function (pid) {
              var pr = findProduct(pid);
              return '<div class="mock-mc-item"><span>' + pr.name + ' ×' + state.cart[pid] + '</span><b>¥' + (pr.price * state.cart[pid]) + '</b></div>';
            }).join('')
          : '<div class="mock-m-sub">茶袋空空如也，去挑两罐好茶吧~</div>') +
        '</div>' +
        '<div class="mock-m-btns">' +
        '  <button type="button" class="mock-m-sec" data-action="close-modal">继续逛茶坊</button>' +
        '  <button type="button" class="mock-m-primary" data-action="go-calc-from-cart">用券演算结算</button>' +
        '</div>';
    } else if (m.type === 'member-topup') {
      var val = state.topupSelected;
      var bonus = val === 1000 ? '¥150 + ¥50雅间券' : '¥60';
      body =
        '<div class="mock-m-title">储值礼遇确认（¥' + val + '）</div>' +
        '<div class="mock-m-detail">' +
        '  <div><span>实付储值本金</span><b>¥' + val + '.00</b></div>' +
        '  <div><span>立赠礼遇</span><b>' + bonus + '</b></div>' +
        '  <div><span>成长值说明</span><b>消费扣储值时按实付计入</b></div>' +
        '</div>' +
        '<div class="mock-v-rule">《单用途预付卡合规告知》：本储值仅限老津卫小程序及双线下茶社消费，不支持提现及跨商户转赠。</div>' +
        '<div class="mock-m-btns">' +
        '  <button type="button" class="mock-m-sec" data-action="close-modal">返回</button>' +
        '  <button type="button" class="mock-m-primary" data-action="confirm-topup">模拟确认储值</button>' +
        '</div>';
    } else if (m.type === 'wechat-menu') {
      body =
        '<div class="mock-m-title">老津衛茉莉花茶 · 微信胶囊菜单</div>' +
        '<div class="mock-m-sub">非遗传承人张津生监制 · 官方唯一小程序</div>' +
        '<div class="mock-m-btns">' +
        '  <button type="button" class="mock-m-sec" data-action="toast" data-msg="已生成小程序转发卡片：天津老津衛茉莉花茶">转发给好友</button>' +
        '  <button type="button" class="mock-m-primary" data-action="close-modal">返回页面</button>' +
        '</div>';
    }

    return (
      '<div class="mock-modal-mask" data-action="close-modal-mask">' +
      '  <div class="mock-modal-sheet">' +
           body +
      '  </div>' +
      '</div>'
    );
  }

  // =========================================================================
  // 6. 右侧同步拆解面板 & 下方链路总结渲染
  // =========================================================================

  function renderAnalysisPanel(state) {
    var spec = SCREEN_SPECS[state.activeScreen];
    var subStateHint = '';
    if (state.activeScreen === '02') {
      subStateHint = state.selectedProductId
        ? '当前子视图：商详页（' + findProduct(state.selectedProductId).name + '）'
        : '当前履约：' + (state.fulfillmentMode === 'delivery' ? '快递寄递' : '到店自提 · ' + STORES[state.selectedStore].shortName);
    } else if (state.activeScreen === '05') {
      subStateHint = '当前预览：Lv.' + state.memberLevel + ' ' + findTier(state.memberLevel).name;
    } else if (state.activeScreen === '06') {
      var c = calculateDiscountDemo(state);
      subStateHint = '当前演算实付：¥' + c.finalPay.toFixed(2) + '（省 ¥' + c.totalSaved.toFixed(2) + '）';
    } else if (state.activeScreen === '08') {
      subStateHint = '值守门店：' + STORES[state.staffStore].shortName + ' · 已核销 ' + state.verifiedOrders.length + ' 单';
    } else {
      subStateHint = '绑定门店：' + STORES[state.selectedStore].shortName;
    }

    return (
      '<div class="mock-analysis">' +
      '  <div class="mock-an-head">' +
      '    <div>' +
      '      <div class="mock-an-eyebrow">SCREEN ' + spec.code + ' · ' + spec.roleBadge + '</div>' +
      '      <h3 class="mock-an-title">' + spec.name + '</h3>' +
      '    </div>' +
      '    <div class="mock-sync-pill"><span class="mock-dot-live"></span>' + subStateHint + '</div>' +
      '  </div>' +

      '  <div class="mock-an-block">' +
      '    <div class="mock-an-label">1. 页面定位与核心指标</div>' +
      '    <p class="mock-an-goal">' + spec.goal + '</p>' +
      '    <div class="mock-an-kpi"><strong>北极星指标：</strong>' + spec.kpi + '</div>' +
      '  </div>' +

      '  <div class="mock-an-block ljw-ops-focus">' +
      '    <div class="mock-an-label">2. 界面标注与运营可配置位清单</div>' +
      '    <ul class="mock-an-anno-list">' +
      spec.annotations.map(function (a) {
        return (
          '<li>' +
          '  <span class="mock-an-num">' + a.num + '</span>' +
          '  <div><strong>' + a.area + '</strong><p>' + a.config + '</p></div>' +
          '</li>'
        );
      }).join('') +
      '    </ul>' +
      '  </div>' +

      '  <div class="mock-an-block">' +
      '    <div class="mock-an-label">3. 核心交互流转说明</div>' +
      '    <ol class="mock-an-flow">' +
      spec.flow.map(function (f) { return '<li>' + f + '</li>'; }).join('') +
      '    </ol>' +
      '  </div>' +

      '  <div class="mock-an-block mock-an-boundary">' +
      '    <div class="mock-an-label">4. 本页能力边界红线</div>' +
      '    <p>' + spec.boundary + '</p>' +
      '    <div class="mock-tech-note ljw-tech-detail"><strong>技术实现约束：</strong>' + spec.techNote + '</div>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderPhoneShell(state) {
    var spec = SCREEN_SPECS[state.activeScreen];
    var showBack = state.activeScreen === '04' || state.activeScreen === '06' || (state.activeScreen === '02' && !!state.selectedProductId);
    var isStaff = state.activeScreen === '08';

    var screenHtml = '';
    if (state.activeScreen === '01') screenHtml = renderScreen01(state);
    else if (state.activeScreen === '02') screenHtml = renderScreen02(state);
    else if (state.activeScreen === '03') screenHtml = renderScreen03(state);
    else if (state.activeScreen === '04') screenHtml = renderScreen04(state);
    else if (state.activeScreen === '05') screenHtml = renderScreen05(state);
    else if (state.activeScreen === '06') screenHtml = renderScreen06(state);
    else if (state.activeScreen === '07') screenHtml = renderScreen07(state);
    else if (state.activeScreen === '08') screenHtml = renderScreen08(state);

    var navTitle = isStaff
      ? '门店核销工作台'
      : (state.activeScreen === '02' && state.selectedProductId ? '茶叶详情' : spec.name.split('（')[0]);

    var tabBarHtml = isStaff
      ? '<div class="mock-staff-footer">' +
        '  <span>门店端视角（独立权限入口）</span>' +
        '  <button type="button" data-action="nav-screen" data-screen="01">切回C端首页 ›</button>' +
        '</div>'
      : '<div class="mock-tabbar">' +
        '  <button type="button" class="mock-tb-item ' + (state.activeScreen === '01' ? 'is-active' : '') + '" data-action="nav-screen" data-screen="01"><span class="mock-tb-ico">⌂</span><span>首页</span></button>' +
        '  <button type="button" class="mock-tb-item ' + (state.activeScreen === '02' ? 'is-active' : '') + '" data-action="nav-screen" data-screen="02"><span class="mock-tb-ico">茶</span><span>茶坊</span></button>' +
        '  <button type="button" class="mock-tb-item ' + (state.activeScreen === '03' ? 'is-active' : '') + '" data-action="nav-screen" data-screen="03"><span class="mock-tb-ico">亭</span><span>茶社</span></button>' +
        '  <button type="button" class="mock-tb-item ' + (state.activeScreen === '05' ? 'is-active' : '') + '" data-action="nav-screen" data-screen="05"><span class="mock-tb-ico">尊</span><span>会员</span></button>' +
        '  <button type="button" class="mock-tb-item ' + (state.activeScreen === '07' ? 'is-active' : '') + '" data-action="nav-screen" data-screen="07"><span class="mock-tb-ico">使</span><span>茶使</span></button>' +
        '</div>';

    return (
      '<div class="mock-phone-frame">' +
      '  <div class="mock-phone-screen">' +
      '    <div class="mock-statusbar">' +
      '      <span class="mock-sb-time">09:41</span>' +
      '      <span class="mock-sb-island"></span>' +
      '      <span class="mock-sb-icons">5G · 96%</span>' +
      '    </div>' +

      '    <div class="mock-wx-navbar ' + (isStaff ? 'is-staff' : '') + '">' +
      '      <div class="mock-wx-left">' +
      (showBack
        ? '<button type="button" class="mock-wx-back" data-action="wx-back">‹</button>'
        : '<span class="mock-wx-dot"></span>') +
      '      </div>' +
      '      <div class="mock-wx-title">' + navTitle + '</div>' +
      '      <button type="button" class="mock-wx-capsule" data-action="open-modal" data-modal="wechat-menu" title="微信胶囊菜单">' +
      '        <span>···</span><i></i><span>◎</span>' +
      '      </button>' +
      '    </div>' +

      '    <div class="mock-phone-scroll" data-phone-scroll="1">' +
             screenHtml +
      '    </div>' +

           tabBarHtml +
           renderPhoneModal(state) +
      (state.toast ? '<div class="mock-toast">' + state.toast + '</div>' : '') +
      '  </div>' +
      '</div>'
    );
  }

  function renderSwitcherBar(state) {
    var order = ['01', '02', '03', '04', '05', '06', '07', '08'];
    return (
      '<div class="mock-toolbar">' +
      '  <div class="mock-screen-nav">' +
      order.map(function (code) {
        var sp = SCREEN_SPECS[code];
        var shortTitle = sp.name.split('（')[0].split(' & ')[0];
        var isStaff = code === '08';
        return (
          '<button type="button" class="mock-sw-btn ' + (state.activeScreen === code ? 'is-active' : '') + (isStaff ? ' is-staff-btn' : '') + '" data-action="nav-screen" data-screen="' + code + '">' +
          '  <span class="mock-sw-code">' + code + '</span>' +
          '  <span class="mock-sw-txt">' + shortTitle + '</span>' +
          '</button>'
        );
      }).join('') +
      '  </div>' +
      '  <div class="mock-toolbar-opts">' +
      '    <label class="mock-anno-toggle">' +
      '      <input type="checkbox" data-action="toggle-anno" ' + (state.showAnnotations ? 'checked' : '') + '/>' +
      '      <span>显示设计标注 ①②③④</span>' +
      '    </label>' +
      '    <span class="mock-hint-txt">提示：可直接点击手机画面内按钮及底部 5-Tab 栏实时跳转</span>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderShellInner(state) {
    return (
      '  <div id="mockups-workbench">' +
           renderSwitcherBar(state) +
      '    <div class="mock-workbench">' +
      '      <div class="mock-phone-col">' +
               renderPhoneShell(state) +
      '      </div>' +
      '      <div class="mock-panel-col">' +
               renderAnalysisPanel(state) +
      '      </div>' +
      '    </div>' +
      '  </div>' +

      '  <div id="mockups-flows" class="mock-flows-card ljw-card">' +
      '    <div class="mock-flows-head">' +
      '      <div>' +
      '        <h3>8屏全域联动图谱与新中式设计规范</h3>' +
      '        <p>所有界面基于 375px 微信小程序基准栅格设计，严守「宣纸津韵 · 茉莉清雅」品牌视觉与纯本地矢量渲染。</p>' +
      '      </div>' +
      '      <div class="mock-swatch-row">' +
      '        <span class="mock-sw-chip"><i style="background:#F7F4EC"></i>宣纸 #F7F4EC</span>' +
      '        <span class="mock-sw-chip"><i style="background:#192E28"></i>津墨 #192E28</span>' +
      '        <span class="mock-sw-chip"><i style="background:#2E6B56"></i>竹青 #2E6B56</span>' +
      '        <span class="mock-sw-chip"><i style="background:#B68F4C"></i>茉莉金 #B68F4C</span>' +
      '        <span class="mock-sw-chip"><i style="background:#A83B2E"></i>印泥红 #A83B2E</span>' +
      '      </div>' +
      '    </div>' +
      '    <div class="mock-flow-steps">' +
      '      <button type="button" class="mock-fs-node" data-action="nav-screen" data-screen="01"><b>01 首页聚合</b><span>非遗心智建立与四大流量分发</span></button>' +
      '      <span class="mock-fs-arrow">→</span>' +
      '      <button type="button" class="mock-fs-node" data-action="nav-screen" data-screen="02"><b>02 茶坊 / 03 茶社 / 04 活动</b><span>线上购茶 · 雅间订座 · 文化报名</span></button>' +
      '      <span class="mock-fs-arrow">→</span>' +
      '      <button type="button" class="mock-fs-node" data-action="nav-screen" data-screen="06"><b>06 领券与结算演算</b><span>会员折/满减互斥/积分保底计价</span></button>' +
      '      <span class="mock-fs-arrow">→</span>' +
      '      <button type="button" class="mock-fs-node" data-action="nav-screen" data-screen="05"><b>05 会员 & 07 茶使</b><span>4级成长储值 · 一二级合规裂变</span></button>' +
      '      <span class="mock-fs-arrow">→</span>' +
      '      <button type="button" class="mock-fs-node is-staff" data-action="nav-screen" data-screen="08"><b>08 门店核销闭环</b><span>扫码/输码核销自动发券记成长值</span></button>' +
      '    </div>' +
      '  </div>'
    );
  }

  function renderRootHtml(state) {
    return '<div class="mock-shell" data-mock-root="1">' + renderShellInner(state) + '</div>';
  }

  // =========================================================================
  // 7. 幂等私有样式注入（严格使用 .mock-* 前缀）
  // =========================================================================

  function injectStyles() {
    if (document.getElementById('ljw-mockups-styles')) return;
    var style = document.createElement('style');
    style.id = 'ljw-mockups-styles';
    style.textContent = [
      '.mock-shell { display: flex; flex-direction: column; gap: 22px; }',
      '#mockups-workbench, #mockups-flows { scroll-margin-top: 88px; }',
      '.mock-toolbar { background: var(--bg-card, #FFFFFF); border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 14px; padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 4px 16px rgba(25, 46, 40, 0.04); }',
      '.mock-screen-nav { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 8px; }',
      '.mock-sw-btn { appearance: none; border: 1px solid var(--border-subtle, #E4DFD3); background: var(--bg-paper, #F7F4EC); color: var(--ink-primary, #1F2925); border-radius: 10px; padding: 8px 6px; cursor: pointer; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; transition: all 0.18s ease; text-align: left; }',
      '.mock-sw-btn:hover { border-color: var(--accent-jade, #2E6B56); background: #EDF3EE; }',
      '.mock-sw-btn.is-active { background: var(--bg-ink, #192E28); color: #F7F4EC; border-color: var(--bg-ink, #192E28); box-shadow: 0 4px 12px rgba(25, 46, 40, 0.2); }',
      '.mock-sw-btn.is-staff-btn:not(.is-active) { border-style: dashed; border-color: var(--accent-gold, #B68F4C); background: var(--accent-gold-soft, #FBF5E8); }',
      '.mock-sw-code { font-size: 11px; font-weight: 700; opacity: 0.72; letter-spacing: 0.5px; }',
      '.mock-sw-txt { font-size: 12px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }',
      '.mock-toolbar-opts { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; font-size: 12px; color: var(--ink-secondary, #52615A); border-top: 1px dashed var(--border-subtle, #E4DFD3); padding-top: 8px; }',
      '.mock-anno-toggle { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; font-weight: 600; color: var(--ink-primary, #1F2925); }',
      '.mock-anno-toggle input { accent-color: var(--accent-crimson, #A83B2E); }',
      '.mock-hint-txt { color: var(--ink-muted, #7C8B84); }',

      '.mock-workbench { display: grid; grid-template-columns: 375px minmax(0, 1fr); gap: 24px; align-items: start; }',
      '.mock-phone-col { position: sticky; top: 86px; }',
      '.mock-phone-frame { width: 375px; max-width: 100%; background: #14221D; border-radius: 42px; padding: 10px; box-shadow: 0 22px 50px rgba(20, 34, 29, 0.24), inset 0 0 0 1.5px rgba(214, 185, 123, 0.28); box-sizing: border-box; }',
      '.mock-phone-screen { position: relative; width: 100%; height: 676px; background: #F7F4EC; border-radius: 33px; overflow: hidden; display: flex; flex-direction: column; color: #1F2925; font-family: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif; }',

      '.mock-statusbar { height: 28px; padding: 0 18px; display: flex; align-items: center; justify-content: space-between; font-size: 11px; font-weight: 700; background: #FFFFFF; color: #192E28; flex-shrink: 0; }',
      '.mock-sb-island { width: 78px; height: 16px; background: #14221D; border-radius: 10px; }',
      '.mock-sb-icons { font-size: 10px; letter-spacing: 0.2px; }',

      '.mock-wx-navbar { height: 42px; padding: 0 12px; display: flex; align-items: center; justify-content: space-between; background: #FFFFFF; border-bottom: 1px solid #ECE7DA; flex-shrink: 0; }',
      '.mock-wx-navbar.is-staff { background: #192E28; color: #F7F4EC; border-bottom-color: #254239; }',
      '.mock-wx-left { width: 64px; display: flex; align-items: center; }',
      '.mock-wx-back { border: none; background: transparent; font-size: 22px; line-height: 1; cursor: pointer; color: inherit; padding: 2px 8px 2px 0; }',
      '.mock-wx-dot { width: 6px; height: 6px; border-radius: 50%; background: #B68F4C; }',
      '.mock-wx-title { font-size: 14px; font-weight: 700; letter-spacing: 0.4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
      '.mock-wx-capsule { height: 26px; padding: 0 9px; border-radius: 13px; border: 1px solid rgba(0, 0, 0, 0.14); background: rgba(255, 255, 255, 0.72); display: inline-flex; align-items: center; gap: 7px; font-size: 12px; cursor: pointer; color: #192E28; }',
      '.mock-wx-navbar.is-staff .mock-wx-capsule { background: rgba(255, 255, 255, 0.12); border-color: rgba(255, 255, 255, 0.22); color: #F7F4EC; }',
      '.mock-wx-capsule i { width: 1px; height: 12px; background: currentColor; opacity: 0.25; }',

      '.mock-phone-scroll { flex: 1; overflow-y: auto; overflow-x: hidden; padding: 10px 12px 18px; scroll-behavior: smooth; }',
      '.mock-phone-scroll::-webkit-scrollbar { width: 4px; }',
      '.mock-phone-scroll::-webkit-scrollbar-thumb { background: rgba(46, 107, 86, 0.25); border-radius: 4px; }',

      '.mock-tabbar { height: 54px; background: #FFFFFF; border-top: 1px solid #E4DFD3; display: grid; grid-template-columns: repeat(5, 1fr); flex-shrink: 0; padding-bottom: 2px; }',
      '.mock-tb-item { appearance: none; border: none; background: transparent; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; font-size: 10px; color: #7C8B84; cursor: pointer; }',
      '.mock-tb-item.is-active { color: #2E6B56; font-weight: 700; }',
      '.mock-tb-ico { width: 20px; height: 20px; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; background: transparent; }',
      '.mock-tb-item.is-active .mock-tb-ico { background: #EDF3EE; color: #192E28; }',

      '.mock-staff-footer { height: 48px; background: #192E28; color: #D7E2DC; padding: 0 14px; display: flex; align-items: center; justify-content: space-between; font-size: 11px; flex-shrink: 0; }',
      '.mock-staff-footer button { border: 1px solid #B68F4C; background: rgba(182, 143, 76, 0.16); color: #FBF5E8; border-radius: 14px; padding: 4px 10px; font-size: 11px; cursor: pointer; }',

      '.mock-anno-pin { position: absolute; top: -6px; right: -4px; width: 18px; height: 18px; border-radius: 50%; background: #A83B2E; color: #FFFFFF; font-size: 10px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(168, 59, 46, 0.45); z-index: 6; pointer-events: none; border: 1.5px solid #FFFFFF; }',
      '.mock-page { display: flex; flex-direction: column; gap: 10px; font-size: 12px; }',

      /* Screen 01 */
      '.mock-p01-masthead { display: flex; align-items: center; justify-content: space-between; gap: 8px; }',
      '.mock-brand-lockup { display: flex; align-items: center; gap: 7px; }',
      '.mock-brand-name { font-size: 13px; font-weight: 700; color: #192E28; line-height: 1.2; }',
      '.mock-brand-sub { font-size: 9.5px; color: #7C8B84; }',
      '.mock-store-pill { border: 1px solid #D7D1C2; background: #FFFFFF; border-radius: 16px; padding: 4px 9px; font-size: 10.5px; font-weight: 600; color: #192E28; display: inline-flex; align-items: center; gap: 5px; cursor: pointer; }',
      '.mock-dot-live { width: 6px; height: 6px; border-radius: 50%; background: #2E6B56; display: inline-block; }',
      '.mock-search-bar { position: relative; background: #FFFFFF; border: 1px solid #E4DFD3; border-radius: 18px; padding: 5px 11px; display: flex; align-items: center; gap: 6px; }',
      '.mock-search-icon { color: #7C8B84; font-size: 13px; }',
      '.mock-search-input { border: none; outline: none; background: transparent; font-size: 11.5px; color: #1F2925; flex: 1; min-width: 0; }',
      '.mock-search-clear { border: none; background: #E4DFD3; color: #192E28; border-radius: 50%; width: 16px; height: 16px; font-size: 11px; cursor: pointer; line-height: 1; }',
      '.mock-home-search-pop { background: #FFFFFF; border: 1px solid #D7D1C2; border-radius: 10px; padding: 4px; display: flex; flex-direction: column; gap: 3px; }',
      '.mock-search-hit { border: none; background: #F7F4EC; border-radius: 7px; padding: 6px 8px; display: flex; justify-content: space-between; font-size: 11px; cursor: pointer; color: #192E28; }',
      '.mock-search-empty { padding: 6px; font-size: 11px; color: #7C8B84; text-align: center; }',

      '.mock-hero-banner { position: relative; border-radius: 14px; padding: 14px; color: #FBF5E8; overflow: hidden; box-shadow: 0 6px 16px rgba(25, 46, 40, 0.16); }',
      '.mock-hero-banner .mock-anno-pin { top: 6px; right: 6px; }',
      '.mock-hero-jasmine { position: absolute; right: -10px; top: -8px; width: 92px; height: 92px; pointer-events: none; }',
      '.mock-hero-tag { display: inline-block; font-size: 9.5px; padding: 2px 7px; border-radius: 10px; background: rgba(255, 255, 255, 0.16); border: 1px solid rgba(255, 255, 255, 0.25); margin-bottom: 6px; }',
      '.mock-hero-title { font-size: 16px; font-weight: 700; line-height: 1.3; margin-bottom: 3px; position: relative; z-index: 1; }',
      '.mock-hero-sub { font-size: 10.5px; opacity: 0.9; line-height: 1.4; margin-bottom: 10px; position: relative; z-index: 1; }',
      '.mock-hero-foot { display: flex; align-items: center; justify-content: space-between; position: relative; z-index: 1; }',
      '.mock-hero-cta { border: none; background: #FBF5E8; color: #192E28; font-size: 11px; font-weight: 700; padding: 5px 11px; border-radius: 14px; cursor: pointer; }',
      '.mock-banner-dots { display: flex; gap: 5px; }',
      '.mock-dot-btn { width: 12px; height: 5px; border-radius: 3px; border: none; background: rgba(255, 255, 255, 0.38); cursor: pointer; padding: 0; }',
      '.mock-dot-btn.is-active { width: 20px; background: #FBF5E8; }',

      '.mock-kingkong-wrap { position: relative; background: #FFFFFF; border-radius: 12px; padding: 10px 6px; border: 1px solid #EAE4D7; }',
      '.mock-kingkong-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; }',
      '.mock-kk-item { position: relative; border: none; background: transparent; display: flex; flex-direction: column; align-items: center; gap: 5px; font-size: 10.5px; color: #1F2925; font-weight: 600; cursor: pointer; padding: 2px 0; }',
      '.mock-kk-ico { width: 34px; height: 34px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; color: #FBF5E8; }',
      '.mock-kk-jade { background: linear-gradient(135deg, #2E6B56, #1F4E3E); }',
      '.mock-kk-gold { background: linear-gradient(135deg, #C39B53, #9B7430); }',
      '.mock-kk-crimson { background: linear-gradient(135deg, #B54638, #8E2C20); }',
      '.mock-kk-ink { background: linear-gradient(135deg, #29453B, #162822); }',
      '.mock-kk-hot { position: absolute; top: -2px; right: 4px; font-style: normal; font-size: 8.5px; background: #A83B2E; color: #FFF; padding: 1px 4px; border-radius: 6px; }',

      '.mock-near-card { position: relative; background: #EDF3EE; border: 1px solid #CFE0D4; border-radius: 12px; padding: 10px; display: flex; flex-direction: column; gap: 6px; }',
      '.mock-near-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }',
      '.mock-near-title { font-size: 12.5px; font-weight: 700; color: #192E28; }',
      '.mock-status-tag { font-size: 9.5px; background: #2E6B56; color: #FFF; padding: 1px 5px; border-radius: 6px; font-weight: 500; margin-left: 4px; }',
      '.mock-near-meta { font-size: 10px; color: #52615A; margin-top: 2px; }',
      '.mock-btn-xs-jade { border: none; background: #192E28; color: #FBF5E8; border-radius: 14px; padding: 5px 10px; font-size: 10.5px; font-weight: 600; cursor: pointer; flex-shrink: 0; }',
      '.mock-near-bottom { display: flex; justify-content: space-between; font-size: 10.5px; color: #2E6B56; border-top: 1px dashed #C3D7C9; padding-top: 5px; }',

      '.mock-section-head { position: relative; display: flex; justify-content: space-between; align-items: center; font-size: 13px; font-weight: 700; color: #192E28; padding-top: 2px; }',
      '.mock-link-more { border: none; background: transparent; font-size: 10.5px; color: #7C8B84; cursor: pointer; }',
      '.mock-story-scroll { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 3px; }',
      '.mock-story-scroll::-webkit-scrollbar { height: 3px; }',
      '.mock-story-card { min-width: 175px; background: #FFFFFF; border: 1px solid #E4DFD3; border-radius: 10px; padding: 9px; text-align: left; cursor: pointer; flex-shrink: 0; }',
      '.mock-story-card.is-picked { border-color: #B68F4C; background: #FBF5E8; }',
      '.mock-story-tag { font-size: 9px; color: #A83B2E; background: #FCF0EE; padding: 1px 5px; border-radius: 4px; font-weight: 600; }',
      '.mock-story-title { font-size: 11.5px; font-weight: 700; color: #192E28; margin: 4px 0 2px; line-height: 1.3; }',
      '.mock-story-sub { font-size: 10px; color: #7C8B84; }',

      '.mock-hot-list { display: flex; flex-direction: column; gap: 7px; }',
      '.mock-hot-item { background: #FFFFFF; border: 1px solid #E4DFD3; border-radius: 11px; padding: 8px; display: flex; align-items: center; gap: 8px; cursor: pointer; }',
      '.mock-hot-rank { font-size: 12px; font-weight: 800; color: #B68F4C; width: 18px; text-align: center; }',
      '.mock-hot-thumb { width: 52px; height: 46px; flex-shrink: 0; }',
      '.mock-hot-info { flex: 1; min-width: 0; }',
      '.mock-hot-name { font-size: 12px; font-weight: 700; color: #192E28; display: flex; align-items: center; gap: 5px; }',
      '.mock-tag-mini { font-size: 9px; color: #2E6B56; background: #EDF3EE; padding: 1px 4px; border-radius: 4px; font-weight: 600; }',
      '.mock-hot-sub { font-size: 10px; color: #7C8B84; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin: 2px 0; }',
      '.mock-hot-price strong { color: #A83B2E; font-size: 13px; }',
      '.mock-hot-price span { font-size: 9.5px; color: #B68F4C; background: #FBF5E8; padding: 1px 4px; border-radius: 4px; }',
      '.mock-add-circle { width: 24px; height: 24px; border-radius: 50%; border: none; background: #2E6B56; color: #FFF; font-size: 15px; line-height: 1; cursor: pointer; flex-shrink: 0; }',

      /* Screen 02 */
      '.mock-fulfill-switch { position: relative; background: #EAE4D7; border-radius: 18px; padding: 3px; display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }',
      '.mock-mode-pill { border: none; background: transparent; border-radius: 15px; padding: 6px; font-size: 11.5px; font-weight: 600; color: #52615A; cursor: pointer; }',
      '.mock-mode-pill.is-active { background: #192E28; color: #FBF5E8; }',
      '.mock-fulfill-tip { background: #FBF5E8; border: 1px solid #E7D6B1; border-radius: 9px; padding: 6px 9px; font-size: 10.5px; color: #5E4820; display: flex; align-items: center; justify-content: space-between; gap: 6px; }',
      '.mock-mini-switch { border: 1px solid #B68F4C; background: #FFFFFF; color: #7A581B; border-radius: 10px; padding: 2px 7px; font-size: 10px; cursor: pointer; flex-shrink: 0; }',
      '.mock-cat-wrap { position: relative; }',
      '.mock-cat-tabs { position: relative; display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; }',
      '.mock-cat-tabs::-webkit-scrollbar { height: 2px; }',
      '.mock-cat-btn { border: 1px solid #E4DFD3; background: #FFFFFF; color: #52615A; border-radius: 14px; padding: 4px 10px; font-size: 10.5px; cursor: pointer; white-space: nowrap; }',
      '.mock-cat-btn.is-active { background: #2E6B56; color: #FFFFFF; border-color: #2E6B56; font-weight: 600; }',
      '.mock-prod-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }',
      '.mock-prod-card { background: #FFFFFF; border: 1px solid #E4DFD3; border-radius: 11px; overflow: hidden; display: flex; flex-direction: column; }',
      '.mock-prod-img { position: relative; height: 92px; padding: 4px; cursor: pointer; }',
      '.mock-prod-badge { position: absolute; top: 6px; left: 6px; font-size: 9px; background: rgba(25, 46, 40, 0.85); color: #FBF5E8; padding: 1px 5px; border-radius: 5px; }',
      '.mock-prod-body { padding: 7px 8px; display: flex; flex-direction: column; gap: 3px; flex: 1; }',
      '.mock-prod-title { font-size: 12px; font-weight: 700; color: #192E28; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
      '.mock-prod-flavor { font-size: 9.5px; color: #7C8B84; }',
      '.mock-prod-vip { font-size: 9.5px; color: #9A6F26; background: #FBF5E8; align-self: flex-start; padding: 1px 5px; border-radius: 4px; font-weight: 600; }',
      '.mock-prod-foot { display: flex; align-items: center; justify-content: space-between; margin-top: auto; padding-top: 4px; }',
      '.mock-prod-price { font-size: 13.5px; font-weight: 700; color: #A83B2E; }',
      '.mock-qty-ctrl { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 700; }',
      '.mock-qty-btn { width: 20px; height: 20px; border-radius: 50%; border: 1px solid #D7D1C2; background: #FFF; color: #192E28; cursor: pointer; line-height: 1; font-size: 12px; }',
      '.mock-qty-btn.is-plus { background: #2E6B56; border-color: #2E6B56; color: #FFF; }',
      '.mock-cart-bar { position: sticky; bottom: 0; background: #192E28; color: #FBF5E8; border-radius: 22px; padding: 6px 8px 6px 12px; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 6px 16px rgba(25, 46, 40, 0.25); z-index: 4; }',
      '.mock-cart-info { border: none; background: transparent; color: inherit; display: flex; align-items: center; gap: 8px; cursor: pointer; text-align: left; }',
      '.mock-cart-bag { position: relative; width: 28px; height: 28px; border-radius: 50%; background: #B68F4C; color: #192E28; font-weight: 800; font-size: 11px; display: inline-flex; align-items: center; justify-content: center; }',
      '.mock-cart-bag b { position: absolute; top: -3px; right: -4px; background: #A83B2E; color: #FFF; font-size: 9px; padding: 0 4px; border-radius: 8px; }',
      '.mock-cart-info strong { display: block; font-size: 13px; line-height: 1.1; }',
      '.mock-cart-info small { font-size: 9.5px; opacity: 0.82; }',
      '.mock-cart-go { border: none; background: #B68F4C; color: #192E28; font-weight: 700; font-size: 11px; padding: 6px 12px; border-radius: 16px; cursor: pointer; }',

      /* Product Detail Subview */
      '.mock-pdp-hero { position: relative; border-radius: 12px; padding: 10px; text-align: center; }',
      '.mock-pdp-back { position: absolute; top: 8px; left: 8px; border: none; background: rgba(255, 255, 255, 0.88); color: #192E28; border-radius: 12px; padding: 3px 8px; font-size: 10.5px; font-weight: 600; cursor: pointer; z-index: 2; }',
      '.mock-pdp-art { height: 116px; max-width: 150px; margin: 12px auto 6px; }',
      '.mock-pdp-badge-row { display: flex; justify-content: center; gap: 5px; flex-wrap: wrap; }',
      '.mock-pdp-pill { font-size: 9.5px; background: rgba(25, 46, 40, 0.78); color: #FBF5E8; padding: 2px 7px; border-radius: 8px; }',
      '.mock-pdp-card { background: #FFFFFF; border: 1px solid #E4DFD3; border-radius: 11px; padding: 10px; display: flex; flex-direction: column; gap: 6px; }',
      '.mock-pdp-price-row { display: flex; align-items: center; justify-content: space-between; }',
      '.mock-price-lg { font-size: 19px; font-weight: 800; color: #A83B2E; }',
      '.mock-vip-pill { font-size: 10px; background: #FBF5E8; color: #9A6F26; padding: 2px 6px; border-radius: 6px; font-weight: 600; }',
      '.mock-fulfill-badge { font-size: 9.5px; color: #2E6B56; background: #EDF3EE; padding: 2px 6px; border-radius: 6px; }',
      '.mock-pdp-title { font-size: 14.5px; font-weight: 700; color: #192E28; }',
      '.mock-pdp-sub { font-size: 11px; color: #52615A; }',
      '.mock-pdp-tags { display: flex; gap: 5px; }',
      '.mock-pdp-tags span { font-size: 9.5px; border: 1px solid #DFD8C8; padding: 1px 6px; border-radius: 5px; color: #52615A; }',
      '.mock-pdp-coupon-bar { border: 1px solid #EBCBC6; background: #FCF0EE; color: #A83B2E; border-radius: 9px; padding: 7px 10px; display: flex; justify-content: space-between; align-items: center; font-size: 11px; cursor: pointer; }',
      '.mock-pdp-sec-title { position: relative; font-size: 12px; font-weight: 700; color: #192E28; }',
      '.mock-radar-wrap { display: grid; grid-template-columns: 142px 1fr; gap: 6px; align-items: center; }',
      '.mock-radar-bars { display: flex; flex-direction: column; gap: 5px; }',
      '.mock-bar-row { display: grid; grid-template-columns: 48px 1fr 22px; align-items: center; gap: 5px; font-size: 10px; }',
      '.mock-bar-row div { height: 6px; background: #EAE4D7; border-radius: 4px; overflow: hidden; }',
      '.mock-bar-row i { display: block; height: 100%; background: #2E6B56; border-radius: 4px; }',
      '.mock-trace-row { display: flex; justify-content: space-between; gap: 8px; font-size: 10.5px; border-top: 1px dashed #ECE7DA; padding-top: 4px; }',
      '.mock-trace-row span { color: #7C8B84; flex-shrink: 0; }',
      '.mock-trace-row strong { color: #1F2925; text-align: right; font-weight: 600; }',
      '.mock-pdp-actions { position: sticky; bottom: 0; background: #FFFFFF; border: 1px solid #E4DFD3; border-radius: 14px; padding: 7px; display: grid; grid-template-columns: 1fr 1fr 1.1fr; gap: 6px; box-shadow: 0 -4px 12px rgba(0,0,0,0.06); }',
      '.mock-pdp-share { border: 1px solid #B68F4C; background: #FBF5E8; color: #8A611C; border-radius: 10px; padding: 7px 4px; font-size: 10.5px; font-weight: 700; cursor: pointer; }',
      '.mock-pdp-gift { border: 1px solid #A83B2E; background: #FCF0EE; color: #A83B2E; border-radius: 10px; padding: 7px 4px; font-size: 10.5px; font-weight: 700; cursor: pointer; }',
      '.mock-pdp-buy { border: none; background: #192E28; color: #FBF5E8; border-radius: 10px; padding: 7px 4px; font-size: 11px; font-weight: 700; cursor: pointer; }',

      /* Screen 03 */
      '.mock-store-tabs { position: relative; display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }',
      '.mock-st-btn { border: 1px solid #E4DFD3; background: #FFFFFF; border-radius: 10px; padding: 7px 8px; text-align: left; cursor: pointer; display: flex; flex-direction: column; gap: 2px; }',
      '.mock-st-btn strong { font-size: 11.5px; color: #192E28; }',
      '.mock-st-btn span { font-size: 9.5px; color: #7C8B84; }',
      '.mock-st-btn.is-active { border-color: #2E6B56; background: #EDF3EE; }',
      '.mock-date-strip { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }',
      '.mock-date-chip { border: 1px solid #E4DFD3; background: #FFFFFF; border-radius: 9px; padding: 5px 2px; display: flex; flex-direction: column; align-items: center; cursor: pointer; }',
      '.mock-date-chip b { font-size: 10.5px; color: #192E28; }',
      '.mock-date-chip span { font-size: 9.5px; color: #7C8B84; }',
      '.mock-date-chip.is-active { background: #192E28; border-color: #192E28; }',
      '.mock-date-chip.is-active b, .mock-date-chip.is-active span { color: #FBF5E8; }',
      '.mock-space-list { display: flex; flex-direction: column; gap: 8px; }',
      '.mock-space-card { position: relative; background: #FFFFFF; border: 1px solid #E4DFD3; border-radius: 11px; padding: 9px; display: flex; flex-direction: column; gap: 7px; }',
      '.mock-space-card.is-selected { border-color: #2E6B56; box-shadow: 0 3px 10px rgba(46, 107, 86, 0.12); }',
      '.mock-space-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; cursor: pointer; }',
      '.mock-space-name { font-size: 12.5px; font-weight: 700; color: #192E28; }',
      '.mock-space-name span { font-size: 10px; background: #EDF3EE; color: #2E6B56; padding: 1px 5px; border-radius: 4px; font-weight: 600; margin-left: 4px; }',
      '.mock-space-desc { font-size: 10px; color: #7C8B84; margin-top: 2px; }',
      '.mock-space-dep { text-align: right; flex-shrink: 0; }',
      '.mock-space-dep strong { display: block; font-size: 14px; color: #A83B2E; }',
      '.mock-space-dep small { font-size: 9px; color: #7C8B84; }',
      '.mock-slot-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 5px; }',
      '.mock-slot-btn { border: 1px solid #D7D1C2; background: #FAF8F2; border-radius: 8px; padding: 5px 7px; display: flex; justify-content: space-between; align-items: center; font-size: 10px; cursor: pointer; color: #192E28; }',
      '.mock-slot-btn em { font-style: normal; color: #2E6B56; font-weight: 600; }',
      '.mock-slot-btn.is-active { background: #2E6B56; border-color: #2E6B56; color: #FFF; }',
      '.mock-slot-btn.is-active em { color: #FBF5E8; }',
      '.mock-slot-btn.is-full { background: #EFECE5; color: #A5ACA8; border-color: #E4DFD3; cursor: not-allowed; }',
      '.mock-slot-btn.is-full em { color: #A5ACA8; }',
      '.mock-addon-box { position: relative; background: #FFFFFF; border: 1px solid #E4DFD3; border-radius: 11px; padding: 9px; display: flex; flex-direction: column; gap: 6px; }',
      '.mock-addon-title { font-size: 11.5px; font-weight: 700; color: #192E28; }',
      '.mock-addon-row { display: flex; align-items: center; gap: 6px; font-size: 10.5px; cursor: pointer; }',
      '.mock-addon-row span { flex: 1; color: #52615A; }',
      '.mock-addon-row strong { color: #A83B2E; }',
      '.mock-book-bar { position: sticky; bottom: 0; background: #192E28; color: #FBF5E8; border-radius: 14px; padding: 8px 10px; display: flex; justify-content: space-between; align-items: center; gap: 8px; }',
      '.mock-book-total { font-size: 11.5px; }',
      '.mock-book-total strong { font-size: 15px; color: #E8C675; }',
      '.mock-book-tip { font-size: 9.5px; opacity: 0.8; }',
      '.mock-book-submit { border: none; background: #B68F4C; color: #192E28; font-weight: 700; border-radius: 12px; padding: 7px 14px; font-size: 11.5px; cursor: pointer; flex-shrink: 0; }',

      /* Screen 04 */
      '.mock-act-banner { background: linear-gradient(135deg, #253932, #2E6B56); color: #FBF5E8; border-radius: 12px; padding: 10px 12px; display: flex; justify-content: space-between; align-items: center; gap: 8px; }',
      '.mock-act-banner strong { display: block; font-size: 13px; }',
      '.mock-act-banner span { font-size: 10px; opacity: 0.88; }',
      '.mock-act-list { display: flex; flex-direction: column; gap: 8px; }',
      '.mock-act-card { position: relative; background: #FFFFFF; border: 1px solid #E4DFD3; border-radius: 11px; padding: 10px; display: flex; flex-direction: column; gap: 5px; }',
      '.mock-act-top { display: flex; justify-content: space-between; align-items: center; }',
      '.mock-act-cat { font-size: 9.5px; background: #EDF3EE; color: #2E6B56; padding: 2px 6px; border-radius: 5px; font-weight: 700; }',
      '.mock-act-gate { font-size: 9.5px; background: #F7F4EC; color: #52615A; padding: 2px 6px; border-radius: 5px; font-weight: 600; }',
      '.mock-act-gate.is-vip { background: #FBF5E8; color: #9A6F26; border: 1px solid #E5CE9A; }',
      '.mock-act-title { font-size: 12.5px; font-weight: 700; color: #192E28; }',
      '.mock-act-desc { font-size: 10.5px; color: #52615A; line-height: 1.4; }',
      '.mock-act-meta { font-size: 10px; color: #7C8B84; }',
      '.mock-act-quota { display: flex; align-items: center; gap: 8px; font-size: 10px; color: #52615A; }',
      '.mock-quota-bar { flex: 1; height: 5px; background: #EAE4D7; border-radius: 4px; overflow: hidden; }',
      '.mock-quota-bar i { display: block; height: 100%; background: #A83B2E; border-radius: 4px; }',
      '.mock-act-foot { display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed #ECE7DA; padding-top: 6px; margin-top: 2px; }',
      '.mock-act-fee { font-size: 11px; font-weight: 700; color: #A83B2E; }',
      '.mock-act-btn { position: relative; border: none; background: #192E28; color: #FBF5E8; border-radius: 14px; padding: 5px 11px; font-size: 10.5px; font-weight: 600; cursor: pointer; }',
      '.mock-act-btn.is-joined { background: #EDF3EE; color: #2E6B56; border: 1px solid #2E6B56; }',

      /* Screen 05 */
      '.mock-demo-bar { position: relative; background: #FBF5E8; border: 1px solid #E5CE9A; border-radius: 10px; padding: 7px 9px; display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 10px; color: #6B4D18; }',
      '.mock-tier-pills { display: flex; gap: 4px; }',
      '.mock-tier-pill { border: 1px solid #D9C391; background: #FFFFFF; color: #6B4D18; border-radius: 8px; padding: 2px 7px; font-size: 10px; font-weight: 700; cursor: pointer; }',
      '.mock-tier-pill.is-active { background: #192E28; color: #FBF5E8; border-color: #192E28; }',
      '.mock-member-card { position: relative; border-radius: 14px; padding: 13px; border: 1px solid transparent; overflow: hidden; box-shadow: 0 8px 18px rgba(25, 46, 40, 0.14); }',
      '.mock-mc-flower { position: absolute; right: -12px; bottom: -16px; width: 88px; height: 88px; pointer-events: none; }',
      '.mock-mc-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px; position: relative; z-index: 1; }',
      '.mock-mc-theme { font-size: 10px; opacity: 0.82; }',
      '.mock-mc-name { font-size: 17px; font-weight: 800; margin-top: 1px; }',
      '.mock-mc-disc { font-size: 10.5px; font-weight: 700; padding: 3px 8px; border-radius: 12px; background: rgba(255, 255, 255, 0.2); border: 1px solid rgba(255, 255, 255, 0.28); }',
      '.mock-mc-prog { position: relative; z-index: 1; }',
      '.mock-mc-bar { height: 5px; background: rgba(128, 128, 128, 0.25); border-radius: 4px; overflow: hidden; margin-bottom: 5px; }',
      '.mock-mc-bar i { display: block; height: 100%; border-radius: 4px; }',
      '.mock-mc-num { font-size: 10px; }',
      '.mock-sec-title-sm { position: relative; font-size: 12px; font-weight: 700; color: #192E28; }',
      '.mock-benefit-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }',
      '.mock-benefit-cell { background: #FFFFFF; border: 1px solid #E4DFD3; border-radius: 9px; padding: 7px 4px; text-align: center; }',
      '.mock-benefit-cell.is-unlocked { border-color: #B68F4C; background: #FFFDFA; }',
      '.mock-benefit-cell.is-locked { opacity: 0.48; background: #F1EFE9; }',
      '.mock-ben-ico { width: 24px; height: 24px; border-radius: 50%; margin: 0 auto 4px; background: #EDF3EE; color: #2E6B56; font-weight: 700; font-size: 11px; display: flex; align-items: center; justify-content: center; }',
      '.mock-benefit-cell.is-locked .mock-ben-ico { background: #E0DDD4; color: #7C8B84; }',
      '.mock-ben-name { font-size: 10px; font-weight: 700; color: #192E28; }',
      '.mock-ben-desc { font-size: 8.5px; color: #7C8B84; margin-top: 1px; }',
      '.mock-points-card { position: relative; background: #FFFFFF; border: 1px solid #E4DFD3; border-radius: 11px; padding: 9px; display: flex; flex-direction: column; gap: 7px; }',
      '.mock-pts-head { display: flex; justify-content: space-between; align-items: center; }',
      '.mock-pts-head span { font-size: 10px; color: #7C8B84; display: block; }',
      '.mock-pts-head strong { font-size: 16px; color: #192E28; }',
      '.mock-pts-rule { border: none; background: transparent; color: #2E6B56; font-size: 10.5px; cursor: pointer; }',
      '.mock-redeem-row { display: flex; justify-content: space-between; align-items: center; background: #F7F4EC; border-radius: 8px; padding: 7px 9px; }',
      '.mock-redeem-row strong { display: block; font-size: 11px; }',
      '.mock-redeem-row small { font-size: 9.5px; color: #7C8B84; }',
      '.mock-btn-redeem { border: none; background: #2E6B56; color: #FFF; border-radius: 12px; padding: 5px 10px; font-size: 10px; font-weight: 600; cursor: pointer; }',
      '.mock-btn-redeemed { border: 1px solid #C8D4CD; background: #EDF3EE; color: #7C8B84; border-radius: 12px; padding: 5px 10px; font-size: 10px; }',
      '.mock-topup-box { position: relative; background: #FFFFFF; border: 1px solid #E4DFD3; border-radius: 11px; padding: 9px; display: flex; flex-direction: column; gap: 7px; }',
      '.mock-topup-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }',
      '.mock-topup-card { border: 1px solid #E4DFD3; background: #FAF8F2; border-radius: 9px; padding: 8px; text-align: left; cursor: pointer; display: flex; flex-direction: column; gap: 2px; }',
      '.mock-topup-card.is-active { border-color: #B68F4C; background: #FBF5E8; }',
      '.mock-topup-card strong { font-size: 13px; color: #192E28; }',
      '.mock-topup-card span { font-size: 10.5px; color: #A83B2E; font-weight: 600; }',
      '.mock-topup-card em { font-style: normal; font-size: 9.5px; color: #7C8B84; }',
      '.mock-topup-btn { border: none; background: #192E28; color: #FBF5E8; border-radius: 10px; padding: 7px; font-size: 11.5px; font-weight: 700; cursor: pointer; }',

      /* Screen 06 */
      '.mock-coupon-list { display: flex; flex-direction: column; gap: 6px; }',
      '.mock-coupon-card { background: #FFFFFF; border: 1px solid #EBD7CE; border-radius: 10px; display: grid; grid-template-columns: 62px 1fr 56px; overflow: hidden; }',
      '.mock-cp-left { background: linear-gradient(135deg, #A83B2E, #8B2B20); color: #FBF5E8; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 6px 4px; }',
      '.mock-cp-left strong { font-size: 14px; line-height: 1.1; }',
      '.mock-cp-left span { font-size: 9px; opacity: 0.88; margin-top: 2px; }',
      '.mock-cp-mid { padding: 6px 8px; display: flex; flex-direction: column; justify-content: center; }',
      '.mock-cp-name { font-size: 11px; font-weight: 700; color: #192E28; }',
      '.mock-cp-cond { font-size: 9.5px; color: #7C8B84; margin-top: 2px; }',
      '.mock-cp-btn { border: none; border-left: 1px dashed #E4DFD3; background: #FCF0EE; color: #A83B2E; font-size: 10px; font-weight: 700; cursor: pointer; line-height: 1.25; }',
      '.mock-cp-btn.is-claimed { background: #EDF3EE; color: #2E6B56; }',
      '.mock-calc-panel { background: #FFFFFF; border: 1.5px solid #2E6B56; border-radius: 12px; padding: 10px; display: flex; flex-direction: column; gap: 8px; }',
      '.mock-calc-head strong { display: block; font-size: 12.5px; color: #192E28; }',
      '.mock-calc-head span { font-size: 10px; color: #52615A; }',
      '.mock-calc-step { position: relative; display: flex; flex-direction: column; gap: 5px; }',
      '.mock-calc-step label { font-size: 10.5px; font-weight: 700; color: #192E28; }',
      '.mock-calc-pills { display: grid; grid-template-columns: repeat(2, 1fr); gap: 4px; }',
      '.mock-c-pill { border: 1px solid #DFD8C8; background: #FAF8F2; border-radius: 7px; padding: 4px 5px; font-size: 10px; cursor: pointer; color: #192E28; }',
      '.mock-c-pill.is-active { background: #192E28; color: #FBF5E8; border-color: #192E28; font-weight: 600; }',
      '.mock-mutex-alert { background: #FCF0EE; border: 1px solid #E3ABA4; color: #A83B2E; font-size: 10px; padding: 4px 7px; border-radius: 6px; font-weight: 600; }',
      '.mock-mutex-tip { background: #FBF5E8; color: #7C5C21; font-size: 9.5px; padding: 4px 7px; border-radius: 6px; }',
      '.mock-calc-coupon-opts { display: flex; flex-direction: column; gap: 4px; }',
      '.mock-c-opt { border: 1px solid #DFD8C8; background: #FFFFFF; border-radius: 7px; padding: 5px 8px; display: flex; justify-content: space-between; align-items: center; font-size: 10.5px; cursor: pointer; color: #192E28; }',
      '.mock-c-opt em { font-style: normal; font-size: 9.5px; color: #7C8B84; }',
      '.mock-c-opt.is-active { border-color: #2E6B56; background: #EDF3EE; font-weight: 700; }',
      '.mock-c-opt.is-disc-opt.is-active { border-color: #A83B2E; background: #FCF0EE; color: #A83B2E; }',
      '.mock-c-opt.is-disabled { background: #EFECE5; color: #9EA6A2; border-style: dashed; }',
      '.mock-c-opt.is-disabled em { color: #A83B2E; }',
      '.mock-calc-switches { display: flex; flex-direction: column; gap: 4px; font-size: 10.5px; color: #1F2925; background: #F7F4EC; padding: 6px 8px; border-radius: 8px; }',
      '.mock-calc-switches label { display: flex; align-items: center; gap: 5px; cursor: pointer; }',
      '.mock-calc-breakdown { position: relative; border-top: 1px dashed #D7D1C2; padding-top: 6px; display: flex; flex-direction: column; gap: 3px; }',
      '.mock-cb-row { display: flex; justify-content: space-between; font-size: 10px; color: #52615A; }',
      '.mock-cb-row b.is-minus { color: #2E6B56; }',
      '.mock-cb-final { display: flex; justify-content: space-between; align-items: center; background: #192E28; color: #FBF5E8; border-radius: 9px; padding: 7px 10px; margin-top: 4px; }',
      '.mock-cb-final span { display: block; font-size: 10.5px; }',
      '.mock-cb-final small { font-size: 9px; opacity: 0.82; }',
      '.mock-cb-final strong { font-size: 17px; color: #E8C675; }',

      /* Screen 07 */
      '.mock-amb-card { position: relative; background: linear-gradient(135deg, #192E28 0%, #27483D 100%); color: #FBF5E8; border-radius: 13px; padding: 12px; display: flex; flex-direction: column; gap: 10px; }',
      '.mock-amb-head { display: flex; align-items: center; gap: 8px; }',
      '.mock-amb-avatar { width: 32px; height: 32px; border-radius: 50%; background: #B68F4C; color: #192E28; font-weight: 800; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }',
      '.mock-amb-title { font-size: 13px; font-weight: 700; }',
      '.mock-amb-sub { font-size: 9.5px; opacity: 0.85; }',
      '.mock-amb-cash { margin-left: auto; border: none; background: #B68F4C; color: #192E28; border-radius: 14px; padding: 4px 11px; font-size: 11px; font-weight: 700; cursor: pointer; }',
      '.mock-amb-metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; border-top: 1px solid rgba(255, 255, 255, 0.14); padding-top: 8px; text-align: center; }',
      '.mock-amb-metrics span { display: block; font-size: 9.5px; opacity: 0.78; }',
      '.mock-amb-metrics strong { font-size: 13px; color: #F3D99B; }',
      '.mock-compliance-bar { position: relative; background: #FCF0EE; border: 1px solid #E7BEB8; border-radius: 9px; padding: 7px 9px; font-size: 10px; color: #7E261C; }',
      '.mock-compliance-bar strong { display: block; margin-bottom: 2px; }',
      '.mock-amb-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }',
      '.mock-amb-tab { border: 1px solid #E4DFD3; background: #FFFFFF; border-radius: 9px; padding: 6px; font-size: 11px; font-weight: 600; cursor: pointer; color: #52615A; }',
      '.mock-amb-tab.is-active { background: #2E6B56; color: #FFF; border-color: #2E6B56; }',
      '.mock-amb-goods { display: flex; flex-direction: column; gap: 7px; }',
      '.mock-amb-item { position: relative; background: #FFFFFF; border: 1px solid #E4DFD3; border-radius: 10px; padding: 8px; display: flex; align-items: center; gap: 8px; }',
      '.mock-amb-thumb { width: 48px; height: 42px; flex-shrink: 0; }',
      '.mock-amb-info { flex: 1; min-width: 0; }',
      '.mock-amb-name { font-size: 12px; font-weight: 700; color: #192E28; }',
      '.mock-amb-price { font-size: 10px; color: #7C8B84; margin-top: 2px; }',
      '.mock-amb-price span { color: #A83B2E; font-weight: 700; }',
      '.mock-poster-btn { border: none; background: #192E28; color: #FBF5E8; border-radius: 12px; padding: 5px 9px; font-size: 10px; font-weight: 600; cursor: pointer; flex-shrink: 0; }',
      '.mock-client-list { position: relative; display: flex; flex-direction: column; gap: 6px; }',
      '.mock-client-row { background: #FFFFFF; border: 1px solid #E4DFD3; border-radius: 9px; padding: 8px 10px; display: flex; justify-content: space-between; align-items: center; }',
      '.mock-client-row strong { display: block; font-size: 11.5px; color: #192E28; }',
      '.mock-client-row span { font-size: 9.5px; color: #7C8B84; }',
      '.mock-client-earn { font-size: 12.5px; font-weight: 700; color: #2E6B56; }',

      /* Screen 08 */
      '.mock-staff-head { position: relative; background: #192E28; color: #FBF5E8; border-radius: 11px; padding: 9px 11px; display: flex; justify-content: space-between; align-items: center; }',
      '.mock-staff-role { font-size: 9.5px; color: #E8C675; display: block; }',
      '.mock-staff-store { font-size: 13px; font-weight: 700; }',
      '.mock-staff-sw { border: 1px solid rgba(255, 255, 255, 0.35); background: rgba(255, 255, 255, 0.12); color: #FFF; border-radius: 12px; padding: 4px 9px; font-size: 10px; cursor: pointer; }',
      '.mock-verify-box { position: relative; display: flex; gap: 6px; }',
      '.mock-code-input { flex: 1; border: 1.5px solid #2E6B56; background: #FFFFFF; border-radius: 9px; padding: 7px 10px; font-size: 12px; font-weight: 700; letter-spacing: 1px; outline: none; }',
      '.mock-code-btn { border: none; background: #A83B2E; color: #FFF; border-radius: 9px; padding: 0 14px; font-size: 12px; font-weight: 700; cursor: pointer; }',
      '.mock-staff-tabs { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; }',
      '.mock-stf-tab { border: 1px solid #E4DFD3; background: #FFFFFF; border-radius: 8px; padding: 6px 3px; font-size: 10px; font-weight: 600; cursor: pointer; color: #52615A; }',
      '.mock-stf-tab.is-active { background: #2E6B56; color: #FFF; border-color: #2E6B56; }',
      '.mock-queue-list { display: flex; flex-direction: column; gap: 7px; }',
      '.mock-q-card { background: #FFFFFF; border: 1px solid #E4DFD3; border-radius: 10px; padding: 9px; display: flex; flex-direction: column; gap: 3px; }',
      '.mock-q-top { display: flex; justify-content: space-between; font-size: 10.5px; }',
      '.mock-q-top strong { color: #192E28; letter-spacing: 0.4px; }',
      '.mock-q-top span { color: #B68F4C; font-weight: 600; }',
      '.mock-q-user { font-size: 11px; font-weight: 600; color: #2E6B56; }',
      '.mock-q-items { font-size: 10.5px; color: #52615A; }',
      '.mock-q-foot { display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed #ECE7DA; padding-top: 5px; margin-top: 2px; }',
      '.mock-q-foot span { font-size: 11px; font-weight: 700; color: #192E28; }',
      '.mock-scan-btn { border: none; background: #192E28; color: #FBF5E8; border-radius: 12px; padding: 5px 11px; font-size: 10.5px; font-weight: 600; cursor: pointer; }',
      '.mock-q-empty { background: #EDF3EE; border-radius: 10px; padding: 14px; text-align: center; font-size: 11px; color: #2E6B56; }',
      '.mock-verified-sec { position: relative; background: #FFFFFF; border: 1px solid #E4DFD3; border-radius: 10px; padding: 9px; display: flex; flex-direction: column; gap: 5px; }',
      '.mock-ver-head { display: flex; justify-content: space-between; align-items: center; font-size: 11px; font-weight: 700; color: #192E28; }',
      '.mock-ver-head em { font-style: normal; font-size: 9.5px; color: #2E6B56; background: #EDF3EE; padding: 1px 6px; border-radius: 6px; }',
      '.mock-ver-row { display: flex; justify-content: space-between; align-items: center; background: #F7F4EC; border-radius: 7px; padding: 5px 8px; font-size: 10px; }',
      '.mock-ver-row strong { display: block; color: #192E28; }',
      '.mock-ver-row span { color: #7C8B84; }',
      '.mock-ver-ok { color: #2E6B56 !important; font-weight: 700; }',
      '.mock-ver-hint { font-size: 10px; color: #7C8B84; }',

      /* Modals & Toast inside phone */
      '.mock-modal-mask { position: absolute; inset: 0; background: rgba(16, 27, 23, 0.58); display: flex; align-items: flex-end; justify-content: center; padding: 12px; z-index: 20; }',
      '.mock-modal-sheet { width: 100%; background: #FFFFFF; border-radius: 18px; padding: 14px; display: flex; flex-direction: column; gap: 9px; max-height: 92%; overflow-y: auto; box-shadow: 0 10px 28px rgba(0,0,0,0.28); }',
      '.mock-m-title { font-size: 14px; font-weight: 700; color: #192E28; text-align: center; }',
      '.mock-m-sub { font-size: 11px; color: #52615A; text-align: center; }',
      '.mock-m-store { border: 1px solid #E4DFD3; background: #FAF8F2; border-radius: 10px; padding: 9px 10px; display: flex; justify-content: space-between; align-items: center; text-align: left; cursor: pointer; }',
      '.mock-m-store strong { display: block; font-size: 12px; color: #192E28; }',
      '.mock-m-store span { font-size: 10px; color: #7C8B84; }',
      '.mock-m-store em { font-style: normal; font-size: 10.5px; color: #2E6B56; font-weight: 700; }',
      '.mock-m-store.is-active { border-color: #2E6B56; background: #EDF3EE; }',
      '.mock-voucher-box { background: #F7F4EC; border: 1px dashed #B68F4C; border-radius: 12px; padding: 10px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 5px; }',
      '.mock-v-store { font-size: 12px; font-weight: 700; color: #192E28; }',
      '.mock-v-time { font-size: 11px; color: #2E6B56; font-weight: 600; }',
      '.mock-v-code { font-size: 13px; font-weight: 800; letter-spacing: 1px; color: #A83B2E; }',
      '.mock-v-dep { font-size: 10.5px; color: #52615A; }',
      '.mock-v-rule { font-size: 10px; color: #7C8B84; background: #FAF8F2; padding: 7px 9px; border-radius: 8px; line-height: 1.45; }',
      '.mock-m-detail { background: #FAF8F2; border-radius: 9px; padding: 8px 10px; display: flex; flex-direction: column; gap: 5px; font-size: 11px; }',
      '.mock-m-detail div { display: flex; justify-content: space-between; }',
      '.mock-m-detail span { color: #7C8B84; }',
      '.mock-m-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }',
      '.mock-m-primary { border: none; background: #192E28; color: #FBF5E8; border-radius: 11px; padding: 9px; font-size: 12px; font-weight: 700; cursor: pointer; width: 100%; }',
      '.mock-m-sec { border: 1px solid #D7D1C2; background: #FFFFFF; color: #52615A; border-radius: 11px; padding: 9px; font-size: 12px; font-weight: 600; cursor: pointer; }',
      '.mock-poster-canvas { background: linear-gradient(160deg, #FBF8F0 0%, #EFE8D8 100%); border: 2px solid #B68F4C; border-radius: 12px; padding: 10px; display: flex; flex-direction: column; gap: 6px; }',
      '.mock-pc-top { display: flex; justify-content: space-between; align-items: center; font-size: 10px; font-weight: 700; color: #192E28; }',
      '.mock-pc-art { height: 84px; width: 110px; margin: 2px auto; }',
      '.mock-pc-name { font-size: 14px; font-weight: 800; text-align: center; color: #192E28; }',
      '.mock-pc-sub { font-size: 9.5px; color: #52615A; text-align: center; }',
      '.mock-pc-foot { display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed #D1C6AE; padding-top: 6px; }',
      '.mock-pc-foot strong { display: block; font-size: 16px; color: #A83B2E; }',
      '.mock-pc-foot span { font-size: 9px; color: #52615A; }',
      '.mock-m-cart-list { display: flex; flex-direction: column; gap: 5px; }',
      '.mock-mc-item { display: flex; justify-content: space-between; font-size: 11.5px; padding: 5px 8px; background: #F7F4EC; border-radius: 7px; }',
      '.mock-toast { position: absolute; top: 82px; left: 16px; right: 16px; background: rgba(25, 46, 40, 0.94); color: #FBF5E8; border: 1px solid #B68F4C; border-radius: 10px; padding: 8px 11px; font-size: 11px; text-align: center; z-index: 30; box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25); }',

      /* Right Synchronized Analysis Panel */
      '.mock-analysis { background: var(--bg-card, #FFFFFF); border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 16px; box-shadow: 0 6px 24px rgba(25, 46, 40, 0.05); }',
      '.mock-an-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 10px; border-bottom: 1px solid var(--border-subtle, #E4DFD3); padding-bottom: 14px; }',
      '.mock-an-eyebrow { font-size: 11.5px; font-weight: 700; color: var(--accent-gold, #B68F4C); letter-spacing: 0.6px; margin-bottom: 3px; }',
      '.mock-an-title { margin: 0; font-size: 19px; color: var(--bg-ink, #192E28); font-weight: 700; }',
      '.mock-sync-pill { display: inline-flex; align-items: center; gap: 6px; background: var(--bg-jade-soft, #EDF3EE); color: var(--accent-jade, #2E6B56); border: 1px solid #C8DDD0; border-radius: 16px; padding: 4px 11px; font-size: 12px; font-weight: 600; }',
      '.mock-an-block { background: var(--bg-paper, #F7F4EC); border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 12px; padding: 14px 16px; }',
      '.mock-an-label { font-size: 13.5px; font-weight: 700; color: var(--bg-ink, #192E28); margin-bottom: 8px; }',
      '.mock-an-goal { margin: 0 0 8px; font-size: 13.5px; line-height: 1.65; color: var(--ink-primary, #1F2925); }',
      '.mock-an-kpi { font-size: 12.5px; color: var(--accent-jade, #2E6B56); background: #FFFFFF; border: 1px dashed #B9D1C3; border-radius: 8px; padding: 7px 10px; }',
      '.mock-an-anno-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }',
      '.mock-an-anno-list li { display: flex; align-items: flex-start; gap: 10px; }',
      '.mock-an-num { width: 22px; height: 22px; border-radius: 50%; background: var(--accent-crimson, #A83B2E); color: #FFF; font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 1px; }',
      '.mock-an-anno-list strong { display: block; font-size: 13px; color: var(--bg-ink, #192E28); margin-bottom: 2px; }',
      '.mock-an-anno-list p { margin: 0; font-size: 12.5px; line-height: 1.55; color: var(--ink-secondary, #52615A); }',
      '.mock-an-flow { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; line-height: 1.55; color: var(--ink-primary, #1F2925); }',
      '.mock-an-boundary { background: var(--accent-crimson-soft, #FCF0EE); border-color: #E7C2BC; }',
      '.mock-an-boundary .mock-an-label { color: var(--accent-crimson, #A83B2E); }',
      '.mock-an-boundary p { margin: 0; font-size: 13px; line-height: 1.6; color: #5C231C; }',
      '.mock-tech-note { margin-top: 9px; padding-top: 8px; border-top: 1px dashed #DFB3AC; font-size: 12px; color: var(--ink-secondary, #52615A); }',

      /* Bottom Flows Summary */
      '.mock-flows-card { padding: 18px 20px; }',
      '.mock-flows-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 14px; }',
      '.mock-flows-head h3 { margin: 0 0 4px; font-size: 16px; color: var(--bg-ink, #192E28); }',
      '.mock-flows-head p { margin: 0; font-size: 13px; color: var(--ink-secondary, #52615A); }',
      '.mock-swatch-row { display: flex; flex-wrap: wrap; gap: 8px; }',
      '.mock-sw-chip { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; background: var(--bg-paper, #F7F4EC); border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 14px; padding: 3px 9px; color: var(--ink-primary, #1F2925); }',
      '.mock-sw-chip i { width: 11px; height: 11px; border-radius: 50%; border: 1px solid rgba(0,0,0,0.12); display: inline-block; }',
      '.mock-flow-steps { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }',
      '.mock-fs-node { flex: 1 1 140px; border: 1px solid var(--border-subtle, #E4DFD3); background: var(--bg-paper, #F7F4EC); border-radius: 10px; padding: 10px 12px; text-align: left; cursor: pointer; transition: all 0.16s ease; }',
      '.mock-fs-node:hover { border-color: var(--accent-jade, #2E6B56); background: #EDF3EE; }',
      '.mock-fs-node.is-staff { border-style: dashed; border-color: var(--accent-gold, #B68F4C); background: var(--accent-gold-soft, #FBF5E8); }',
      '.mock-fs-node b { display: block; font-size: 13px; color: var(--bg-ink, #192E28); margin-bottom: 2px; }',
      '.mock-fs-node span { font-size: 11.5px; color: var(--ink-secondary, #52615A); }',
      '.mock-fs-arrow { color: var(--accent-gold, #B68F4C); font-weight: 800; font-size: 16px; }',

      '@media (max-width: 1180px) {',
      '  .mock-screen-nav { grid-template-columns: repeat(4, minmax(0, 1fr)); }',
      '  .mock-workbench { grid-template-columns: minmax(0, 1fr); }',
      '  .mock-phone-col { position: static; display: flex; justify-content: center; }',
      '}',
      '@media (max-width: 600px) {',
      '  .mock-screen-nav { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
      '  .mock-phone-frame { width: 100%; max-width: 375px; }',
      '  .mock-fs-arrow { display: none; }',
      '}',
      '@media print {',
      '  .mock-toolbar { display: none; }',
      '  .mock-workbench { grid-template-columns: 360px minmax(0, 1fr); gap: 16px; }',
      '  .mock-phone-col { position: static; }',
      '  .mock-phone-screen { height: auto; min-height: 600px; }',
      '  .mock-phone-scroll { overflow: visible; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  // =========================================================================
  // 8. 模块注册与交互生命周期（DOM 严格限定在 containerEl）
  // =========================================================================

  function createInitialState() {
    return {
      activeScreen: '01',
      showAnnotations: true,
      selectedStore: 'wudadao',
      bannerIndex: 0,
      homeSearchQuery: '',
      activeStoryIdx: 0,
      fulfillmentMode: 'delivery',
      shopCategory: 'all',
      selectedProductId: null,
      cart: { mantianxing: 1, zhigu: 1 },
      bookingDateIdx: 0,
      bookingSpaceId: 'zhigu',
      bookingSlot: '14:00-16:00',
      bookingAddons: { snack: false, masterTalk: false },
      activityCat: 'all',
      registeredActivities: {},
      memberLevel: 2,
      points: 1280,
      redeemedGift: false,
      topupSelected: 500,
      claimedCoupons: { new99: true },
      calcLevel: 2,
      calcCoupon: 'vip299',
      calcUsePoints: true,
      calcFreeShipping: true,
      ambassadorTab: 'goods',
      staffStore: 'wudadao',
      staffQueueTab: 'pickup',
      staffCodeInput: '',
      staffOrders: {
        pickup: INITIAL_STAFF_QUEUES.pickup.map(function (x) { return Object.assign({}, x); }),
        booking: INITIAL_STAFF_QUEUES.booking.map(function (x) { return Object.assign({}, x); }),
        activity: INITIAL_STAFF_QUEUES.activity.map(function (x) { return Object.assign({}, x); })
      },
      verifiedOrders: [],
      modal: null,
      toast: null
    };
  }

  window.LJW_MODULES.mockups = {
    id: 'mockups',
    navLabel: '小程序界面图样',
    title: '高保真可交互微信小程序界面设计图样',
    subtitle: '8大核心页面真机模拟与同步产品拆解：支持点击跳转、商详雷达、雅间选座、优惠互斥演算、茶使海报及门店扫码核销全链路闭环体验',
    subAnchors: [
      { id: 'mockups-workbench', label: '8屏真机交互模拟器' },
      { id: 'mockups-flows', label: '全域流转与视觉规范' }
    ],

    render: function () {
      return renderRootHtml(createInitialState());
    },

    init: function (containerEl) {
      if (!containerEl) return;
      injectStyles();

      var mountEl = containerEl.querySelector('[data-mock-root]') || containerEl.querySelector('.ljw-section-body');
      if (!mountEl) {
        mountEl = document.createElement('div');
        mountEl.className = 'mock-shell';
        mountEl.setAttribute('data-mock-root', '1');
        containerEl.appendChild(mountEl);
      }

      var state = createInitialState();
      var toastTimer = null;
      var isComposing = false;

      function showToast(msg) {
        state.toast = msg;
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
          state.toast = null;
          render(false);
        }, 2800);
      }

      function render(resetPhoneScroll) {
        var prevScrollEl = mountEl.querySelector('[data-phone-scroll]');
        var prevScroll = prevScrollEl ? prevScrollEl.scrollTop : 0;
        var activeInputSel = null;
        if (document.activeElement && mountEl.contains(document.activeElement)) {
          activeInputSel = document.activeElement.getAttribute('data-action');
        }

        mountEl.innerHTML = renderShellInner(state);

        var nextScrollEl = mountEl.querySelector('[data-phone-scroll]');
        if (nextScrollEl) {
          nextScrollEl.scrollTop = resetPhoneScroll ? 0 : prevScroll;
        }
        if (activeInputSel) {
          var el = mountEl.querySelector('[data-action="' + activeInputSel + '"]');
          if (el && el.tagName === 'INPUT') {
            el.focus();
            var valLen = el.value.length;
            try { el.setSelectionRange(valLen, valLen); } catch (e) {}
          }
        }
      }

      function verifyOrderByIdOrCode(orderId, codeStr) {
        var queues = state.staffOrders;
        var found = null;
        var foundTab = null;
        var foundIdx = -1;

        ['pickup', 'booking', 'activity'].forEach(function (tab) {
          if (found) return;
          for (var i = 0; i < queues[tab].length; i++) {
            var item = queues[tab][i];
            if ((orderId && item.id === orderId) || (codeStr && item.code === codeStr)) {
              found = item;
              foundTab = tab;
              foundIdx = i;
              break;
            }
          }
        });

        if (!found) {
          showToast('未找到核销码「' + (codeStr || '') + '」，试试输入 882419 或点击卡片核销');
          return false;
        }
        if (found.store !== state.staffStore) {
          state.staffStore = found.store;
        }
        queues[foundTab].splice(foundIdx, 1);
        state.verifiedOrders.unshift(found);
        state.staffCodeInput = '';
        showToast('核销成功(' + found.code + ')！已自动触发会员消费成长值 + 发放复购关怀券');
        return true;
      }

      // Render fresh initial interactive DOM
      render(true);

      mountEl.addEventListener('click', function (ev) {
        var target = ev.target.closest('[data-action]');
        if (!target || !mountEl.contains(target)) return;

        var action = target.getAttribute('data-action');
        var resetScroll = false;

        if (action === 'close-modal-mask') {
          if (ev.target === target) {
            state.modal = null;
          } else {
            return;
          }
        } else if (action === 'nav-screen') {
          var scr = target.getAttribute('data-screen');
          if (scr && SCREEN_SPECS[scr]) {
            state.activeScreen = scr;
            state.selectedProductId = null;
            state.modal = null;
            resetScroll = true;
          }
        } else if (action === 'wx-back') {
          if (state.activeScreen === '02' && state.selectedProductId) {
            state.selectedProductId = null;
          } else {
            state.activeScreen = '01';
          }
          resetScroll = true;
        } else if (action === 'set-banner') {
          state.bannerIndex = Number(target.getAttribute('data-idx')) || 0;
        } else if (action === 'clear-home-search') {
          state.homeSearchQuery = '';
        } else if (action === 'pick-story') {
          state.activeStoryIdx = Number(target.getAttribute('data-idx')) || 0;
          showToast('已切换非遗专栏故事 · 可在运营后台随时更新图文');
        } else if (action === 'open-product') {
          state.activeScreen = '02';
          state.selectedProductId = target.getAttribute('data-pid');
          state.homeSearchQuery = '';
          resetScroll = true;
        } else if (action === 'close-product') {
          state.selectedProductId = null;
          resetScroll = true;
        } else if (action === 'set-fulfill') {
          state.fulfillmentMode = target.getAttribute('data-mode');
        } else if (action === 'set-shop-cat') {
          state.shopCategory = target.getAttribute('data-cat');
        } else if (action === 'add-cart') {
          ev.stopPropagation();
          var pid = target.getAttribute('data-pid');
          state.cart[pid] = (state.cart[pid] || 0) + 1;
          showToast('已加入茶袋：' + findProduct(pid).name);
        } else if (action === 'dec-cart') {
          ev.stopPropagation();
          var dpid = target.getAttribute('data-pid');
          if ((state.cart[dpid] || 0) > 0) state.cart[dpid] -= 1;
        } else if (action === 'set-store' || action === 'pick-store-close') {
          var sid = target.getAttribute('data-store');
          if (STORES[sid]) {
            state.selectedStore = sid;
            if (sid === 'yupinxuan' && state.bookingSpaceId !== 'sanzuo') {
              state.bookingSpaceId = 'jinmen';
              state.bookingSlot = '14:00-16:00';
            } else if (sid === 'wudadao' && state.bookingSpaceId === 'jinmen') {
              state.bookingSpaceId = 'zhigu';
              state.bookingSlot = '14:00-16:00';
            }
          }
          if (action === 'pick-store-close') state.modal = null;
        } else if (action === 'set-book-date') {
          state.bookingDateIdx = Number(target.getAttribute('data-idx')) || 0;
        } else if (action === 'select-space') {
          var spId = target.getAttribute('data-space');
          state.bookingSpaceId = spId;
          for (var i = 0; i < SPACES.length; i++) {
            if (SPACES[i].id === spId) {
              for (var j = 0; j < SPACES[i].slots.length; j++) {
                if (SPACES[i].slots[j].status === 'avail') {
                  state.bookingSlot = SPACES[i].slots[j].time;
                  break;
                }
              }
            }
          }
        } else if (action === 'pick-slot') {
          state.bookingSpaceId = target.getAttribute('data-space');
          state.bookingSlot = target.getAttribute('data-slot');
        } else if (action === 'submit-booking') {
          var days = getFutureDays();
          var dayObj = days[state.bookingDateIdx] || days[0];
          var spObj = SPACES[0];
          for (var sIdx = 0; sIdx < SPACES.length; sIdx++) {
            if (SPACES[sIdx].id === state.bookingSpaceId) { spObj = SPACES[sIdx]; break; }
          }
          var dep = spObj.deposit + (state.bookingAddons.snack ? 58 : 0) + (state.bookingAddons.masterTalk ? 88 : 0);
          var code = String(640100 + ((state.bookingDateIdx * 73 + dep) % 890));
          state.modal = {
            type: 'booking-voucher',
            data: {
              storeName: STORES[state.selectedStore].shortName,
              spaceName: spObj.name,
              dateLabel: dayObj.label + '(' + dayObj.date + ')',
              slot: state.bookingSlot,
              deposit: dep,
              code: code
            }
          };
        } else if (action === 'set-act-cat') {
          state.activityCat = target.getAttribute('data-cat');
        } else if (action === 'open-act-confirm') {
          var aid = target.getAttribute('data-aid');
          var actObj = ACTIVITIES.filter(function (a) { return a.id === aid; })[0];
          if (actObj) state.modal = { type: 'activity-confirm', data: actObj };
        } else if (action === 'confirm-activity') {
          var caid = target.getAttribute('data-aid');
          state.registeredActivities[caid] = true;
          state.modal = null;
          showToast('报名成功！可随时点击卡片「查看签到码」');
        } else if (action === 'open-checkin') {
          var chid = target.getAttribute('data-aid');
          var chObj = ACTIVITIES.filter(function (a) { return a.id === chid; })[0];
          if (chObj) state.modal = { type: 'activity-checkin', data: chObj };
        } else if (action === 'set-member-lvl') {
          state.memberLevel = Number(target.getAttribute('data-lvl')) || 1;
        } else if (action === 'redeem-gift') {
          if (state.points >= 500 && !state.redeemedGift) {
            state.points -= 500;
            state.redeemedGift = true;
            showToast('兑换成功！已扣500积分，赠「传统高碎尝鲜装」兑换券');
          }
        } else if (action === 'select-topup') {
          state.topupSelected = Number(target.getAttribute('data-val')) || 500;
        } else if (action === 'confirm-topup') {
          state.modal = null;
          showToast('储值模拟成功！余额已入账（提示：实际消费扣款时记入成长值）');
        } else if (action === 'claim-coupon') {
          var cid = target.getAttribute('data-cid');
          if (!state.claimedCoupons[cid]) {
            state.claimedCoupons[cid] = true;
            showToast('领券成功！已自动同步至下方结算演算器');
            if (cid === 'new99' || cid === 'vip299' || cid === 'zhigu88') {
              state.calcCoupon = cid;
            } else if (cid === 'ship0') {
              state.calcFreeShipping = true;
            }
          } else {
            if (cid === 'new99' || cid === 'vip299' || cid === 'zhigu88') {
              state.calcCoupon = cid;
              showToast('已在下方结算演算器中选中该卡券');
            } else if (cid === 'room50') {
              state.activeScreen = '03';
              resetScroll = true;
            } else {
              state.activeScreen = '02';
              resetScroll = true;
            }
          }
        } else if (action === 'set-calc-lvl') {
          state.calcLevel = Number(target.getAttribute('data-lvl')) || 1;
        } else if (action === 'set-calc-coupon') {
          var cp = target.getAttribute('data-coupon');
          if (state.calcCoupon === 'zhigu88' && (cp === 'new99' || cp === 'vip299')) {
            showToast('折扣券与满减券互斥！请先取消「直沽香针88折券」后再选满减券');
            render(false);
            return;
          }
          state.calcCoupon = state.calcCoupon === cp ? 'none' : cp;
        } else if (action === 'set-amb-tab') {
          state.ambassadorTab = target.getAttribute('data-tab');
        } else if (action === 'open-poster') {
          var ppid = target.getAttribute('data-pid');
          state.modal = { type: 'poster', data: findProduct(ppid) };
        } else if (action === 'save-poster') {
          state.modal = null;
          showToast('专属推广太阳码海报已生成（演示模式已模拟保存至相册）');
        } else if (action === 'toggle-staff-store') {
          state.staffStore = state.staffStore === 'wudadao' ? 'yupinxuan' : 'wudadao';
        } else if (action === 'set-staff-tab') {
          state.staffQueueTab = target.getAttribute('data-tab');
        } else if (action === 'staff-verify-item') {
          verifyOrderByIdOrCode(target.getAttribute('data-oid'), null);
        } else if (action === 'staff-verify-code') {
          verifyOrderByIdOrCode(null, state.staffCodeInput.trim());
        } else if (action === 'open-modal') {
          state.modal = { type: target.getAttribute('data-modal'), data: null };
        } else if (action === 'close-modal') {
          state.modal = null;
        } else if (action === 'go-calc-from-cart') {
          state.modal = null;
          state.activeScreen = '06';
          resetScroll = true;
        } else if (action === 'toast') {
          showToast(target.getAttribute('data-msg'));
        } else {
          return;
        }

        render(resetScroll);
      });

      mountEl.addEventListener('change', function (ev) {
        var target = ev.target;
        if (!target || !mountEl.contains(target)) return;
        var action = target.getAttribute('data-action');
        if (!action) return;

        if (action === 'toggle-anno') {
          state.showAnnotations = !!target.checked;
        } else if (action === 'toggle-addon') {
          var addon = target.getAttribute('data-addon');
          state.bookingAddons[addon] = !!target.checked;
        } else if (action === 'toggle-calc-points') {
          state.calcUsePoints = !!target.checked;
        } else if (action === 'toggle-calc-ship') {
          state.calcFreeShipping = !!target.checked;
        } else {
          return;
        }
        render(false);
      });

      mountEl.addEventListener('compositionstart', function () {
        isComposing = true;
      });

      mountEl.addEventListener('compositionend', function (ev) {
        isComposing = false;
        var target = ev.target;
        if (!target || !mountEl.contains(target)) return;
        if (target.getAttribute('data-action') === 'home-search') {
          state.homeSearchQuery = target.value || '';
          render(false);
        }
      });

      mountEl.addEventListener('input', function (ev) {
        var target = ev.target;
        if (!target || !mountEl.contains(target)) return;
        var action = target.getAttribute('data-action');
        if (action === 'home-search') {
          state.homeSearchQuery = target.value || '';
          if (!isComposing) render(false);
        } else if (action === 'staff-code-input') {
          state.staffCodeInput = target.value || '';
        }
      });

      mountEl.addEventListener('keydown', function (ev) {
        var target = ev.target;
        if (!target || !mountEl.contains(target)) return;
        if (ev.key === 'Enter' && target.getAttribute('data-action') === 'staff-code-input') {
          ev.preventDefault();
          verifyOrderByIdOrCode(null, (target.value || '').trim());
          render(false);
        }
      });
    }
  };
})();
