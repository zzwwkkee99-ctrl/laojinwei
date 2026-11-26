(function () {
  'use strict';

  window.LJW_MODULES = window.LJW_MODULES || {};

  var STYLE_ID = 'ljw-feat-styles';

  var DOMAINS = [
    {
      id: 'content',
      code: '域 01',
      name: '品牌宣传与非遗内容',
      tone: 'crimson',
      summary: '传承张津生非遗拼配技艺，用达沃斯/天津礼物/棉.tea 故事建立「北方第一香」认知与内容导购',
      subModules: [
        { name: '1.1 非遗技艺与传承专栏', featureIds: ['F-01', 'F-02', 'F-04'] },
        { name: '1.2 荣誉联名与全媒引流', featureIds: ['F-03', 'F-05', 'F-06'] }
      ]
    },
    {
      id: 'mall',
      code: '域 02',
      name: '线上线下全渠道商城',
      tone: 'jade',
      summary: '打通口粮高碎/非遗礼盒/便携创新/文创联名四大产品线，隔离总仓快递池与双店自提池',
      subModules: [
        { name: '2.1 四大茶品矩阵与商详溯源', featureIds: ['F-07', 'F-08', 'F-09'] },
        { name: '2.2 双履约下单与多仓库存', featureIds: ['F-10', 'F-11', 'F-12'] }
      ]
    },
    {
      id: 'teahouse',
      code: '域 03',
      name: '茶社空间与雅间预约',
      tone: 'gold',
      summary: '盘活五大道茶社与御品轩旗舰馆雅间（「直沽厅」「海河阁」「津门轩」）及散座分时预约',
      subModules: [
        { name: '3.1 门店导览与雅间时段选座', featureIds: ['F-13', 'F-14', 'F-15'] },
        { name: '3.2 定金抵扣与爽约熔断风控', featureIds: ['F-16', 'F-17', 'F-18'] }
      ]
    },
    {
      id: 'events',
      code: '域 04',
      name: '非遗沙龙活动预约',
      tone: 'crimson',
      summary: '承载品鉴会、手工窨花拼配课、津味相声茶会、24节气雅集与企业定制沙龙报名签到',
      subModules: [
        { name: '4.1 品牌活动矩阵与门槛报名', featureIds: ['F-19', 'F-20', 'F-21'] },
        { name: '4.2 成团流团自动退与电子签到', featureIds: ['F-22', 'F-23', 'F-24'] }
      ]
    },
    {
      id: 'member',
      code: '域 05',
      name: '会员等级与储值权益',
      tone: 'ink',
      summary: '构建 Lv.1 初见茶客→Lv.4 津卫茶主成长体系，实付入账防刷级，联动积分兑换与储值赠礼',
      subModules: [
        { name: '5.1 四级成长卡面与权益账本', featureIds: ['F-25', 'F-26', 'F-27'] },
        { name: '5.2 梯级储值赠礼与积分消耗', featureIds: ['F-28', 'F-29', 'F-30'] }
      ]
    },
    {
      id: 'promo',
      code: '域 06',
      name: '优惠券与营销促活',
      tone: 'gold',
      summary: '6 大类场景卡券联动「满天星高碎」周期复购唤醒，底层焊死瀑布计价与 ¥0.01 防零元购',
      subModules: [
        { name: '6.1 全场景卡券与周期唤醒', featureIds: ['F-31', 'F-32', 'F-33'] },
        { name: '6.2 计价互斥引擎与资损封底', featureIds: ['F-34', 'F-35', 'F-36'] }
      ]
    },
    {
      id: 'distribution',
      code: '域 07',
      name: '津卫茶使分销体系',
      tone: 'crimson',
      summary: '严格遵循无入门费 + 一级直推 + 二级团队管理奖，首触锁客归因，过 T+7 售后期微信零钱结算',
      subModules: [
        { name: '7.1 合规准入与国风带参海报', featureIds: ['F-37', 'F-38', 'F-39'] },
        { name: '7.2 锁客图谱与 T+7 清结算', featureIds: ['F-40', 'F-41', 'F-42'] }
      ]
    },
    {
      id: 'platform',
      code: '域 08',
      name: '核销工作台、消息与驾驶舱',
      tone: 'jade',
      summary: '一端聚合门店扫码核销、微信订阅消息唤醒、企微私域承接及总部全渠道经营审计看板',
      subModules: [
        { name: '8.1 门店移动扫码核销工作台', featureIds: ['F-43', 'F-44'] },
        { name: '8.2 触达编排与总部经营驾驶舱', featureIds: ['F-45', 'F-46', 'F-47', 'F-48'] }
      ]
    }
  ];

  var FEATURES = [
    // 域 01：品牌宣传与非遗内容 (6)
    {
      id: 'F-01',
      domainId: 'content',
      subModule: '非遗技艺与传承专栏',
      name: '张津生非遗拼配技艺数字展馆',
      desc: '以图文长卷与短视频卡片呈现天津市非遗「茉莉花茶拼配技艺」发展史、代表性传承人张津生监制标准及百年老津衛工艺脉络。',
      scenario: '外地游客选购「天津礼物」前，点击首页非遗专题了解张津生大师监制背景，建立品质信任后直接加购「直沽香针」。',
      opsConfig: '支持上传非遗图文长卷、短视频封面、传承人语录与时间轴节点排序',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '富文本 JSON Schema 渲染 + CDN 静态资源懒加载'
    },
    {
      id: 'F-02',
      domainId: 'content',
      subModule: '非遗技艺与传承专栏',
      name: '40+ 经典拼配配方溯源档案',
      desc: '结构化展示老津衛恢复创新的 40+ 拼配配方档案，按茶坯产地、窨花次数、核心香气与「北方第一香」「杀口」风味强度检索。',
      scenario: '老茶客对比「传统高碎」与「满天星高碎」的拼配花底差异，查完溯源档案后一键跳转对应口粮茶商详页购买。',
      opsConfig: '配方库字段维护（茶坯/窨次/香型标签）、关联推荐商品 SKU 绑定',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 2 深化增长',
      techNote: '配方主表与商品 SPU 多对多关联索引'
    },
    {
      id: 'F-03',
      domainId: 'content',
      subModule: '荣誉联名与全媒引流',
      name: '权威背书与跨界联名专题馆',
      desc: '集中展示 2018 达沃斯会议用茶、「天津礼物」认证、奥凯航空跨界合作及棉3创意街区「棉.tea」联名品牌故事与产品。',
      scenario: 'Z世代在棉3创意街区喝过「棉.tea」后扫码入端，浏览联名专题种草「一周茶饮7日装」与「津味大茶缸」。',
      opsConfig: '联名专题模块开关、荣誉徽章展示顺序与专题底部商品坑位编排',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '可配置专题页模板引擎（Banner + 商品流组件）'
    },
    {
      id: 'F-04',
      domainId: 'content',
      subModule: '非遗技艺与传承专栏',
      name: '节气茶饮图鉴与冲泡指南',
      desc: '结合二十四节气推荐应季茉莉花茶及冲泡水温、投茶量、出汤时长指南，并在文末自动挂载对应茶品与节气雅集报名入口。',
      scenario: '清明或秋分节气，用户收到公众号/首页节气图鉴推送，查看「茉莉云芽」盖碗冲泡法并顺手报名线下节气雅集。',
      opsConfig: '按节气定时发布日程、图文内嵌商品卡与活动卡组件配置',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 2 深化增长',
      techNote: '定时上下架调度 + 内容内嵌组件动态挂载'
    },
    {
      id: 'F-05',
      domainId: 'content',
      subModule: '荣誉联名与全媒引流',
      name: '视频号与公众号内容带参直跳',
      desc: '打通老津衛官方微信视频号直播切片、公众号推文与小程序商详/活动页带参直跳，并统计各内容渠道引流成交归因。',
      scenario: '老津衛视频号讲解「上合礼叙·津门香针」送礼文化时挂载小程序链接，观众点击 1 秒直达礼盒下单页。',
      opsConfig: '各内容渠道专属 scene 参数生成、视频号挂载路径复制与引流 ROI 查看',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 3 全域拓展',
      techNote: 'UnionID 同人打通 + 渠道归因埋点追踪'
    },
    {
      id: 'F-06',
      domainId: 'content',
      subModule: '荣誉联名与全媒引流',
      name: '首页品牌海报与金钢区编排',
      desc: '提供品牌首页主视觉双海报轮播、4 大金钢区入口（茶坊购茶/茶社订座/非遗活动/领券中心）及津味热销榜动态配置。',
      scenario: '春节年货节期间，运营 2 分钟将首页头图由日常高碎切换为「津门八景非遗礼盒」，金钢区高亮年节领券入口。',
      opsConfig: 'Banner 图替换、跳转路由选择、金钢区角标文案与热销榜手动/自动排序切换',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '首页装修配置快照缓存（毫秒级下发）'
    },

    // 域 02：线上线下全渠道商城 (6)
    {
      id: 'F-07',
      domainId: 'mall',
      subModule: '四大茶品矩阵与商详溯源',
      name: '四大系列产品矩阵与风味标签筛选',
      desc: '按经典津味口粮（传统高碎/满天星高碎/茉莉香片/茉莉茗眉/苏萌毫/茉莉毛尖）、非遗高端礼赠、年轻便携创新、文创联名四大系列导购。',
      scenario: '习惯浓香耐泡的老天津卫在“经典津味口粮”分类点击「杀口」标签，快速锁定「满天星高碎(¥58/250g)」下单。',
      opsConfig: '品类树结构管理、风味标签库（浓香杀口/清雅鲜爽/送礼体面）与商品会员价设置',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '多维标签倒排检索 + 规格价格矩阵模型'
    },
    {
      id: 'F-08',
      domainId: 'mall',
      subModule: '四大茶品矩阵与商详溯源',
      name: '高保真商详风味雷达与非遗溯源卡',
      desc: '每个茶品商详内置 SVG 四维风味评分条（花香浓度/茶韵醇厚/耐泡度/鲜爽回甘）、窖制次数、茶坯产地及张津生传承人监制卡。',
      scenario: '年轻用户不懂「茉莉云芽」与「茉莉红茶（万茶皆可茉莉）」口感差异，看四维风味雷达后放心下单尝鲜。',
      opsConfig: '每个 SPU 四维风味打分滑块（0-100）、窖次产地文案及冲泡水温建议配置',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '前端纯 SVG 雷达/条形图数据驱动渲染'
    },
    {
      id: 'F-09',
      domainId: 'mall',
      subModule: '四大茶品矩阵与商详溯源',
      name: '高端礼盒多规格与企业集采询单',
      desc: '围绕「上合礼叙·津门香针(¥580)」「直沽香针(¥298)」「津门八景非遗礼盒」提供手提袋/贺卡选配及企业大宗定制企微直连。',
      scenario: '企业行政节前采购 80 套「津门八景」作伴手礼，超过普通购物车限额时点击“企业定制大单”，一键对接专属大客户企微。',
      opsConfig: '礼盒附赠配件配置、阶梯团购起订量提示与企业定制企微活码绑定',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 2 深化增长',
      techNote: '大宗询单阈值拦截 + 企微客服组件拉起'
    },
    {
      id: 'F-10',
      domainId: 'mall',
      subModule: '双履约下单与多仓库存',
      name: '快递寄递与到店自提双模切换',
      desc: '商城顶部及结算页显式支持「快递寄递 / 到店自提」无缝切换，自提时按 LBS 自动推荐五大道茶社或御品轩旗舰馆自提吧台。',
      scenario: '在五大道散步的游客下单「棉.tea 联名款」与「一周茶饮7日装」，选择“五大道店自提”，省去运费并顺便逛茶社。',
      opsConfig: '各门店是否开放自提开关、免邮门槛金额设置与默认快递模板配置',
      terminals: ['C端小程序', '门店核销端', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '履约路由策略模式（Express vs StorePickup）'
    },
    {
      id: 'F-11',
      domainId: 'mall',
      subModule: '双履约下单与多仓库存',
      name: '总仓快递池与双店自提池独立库存',
      desc: '物理隔离总仓快递库存与五大道茶社/御品轩旗舰馆门店自提库存，严禁跨池串货；提交订单占库 15 分钟，超时未付自动释放。',
      scenario: '总仓「直沽香针」售罄补货期间，五大道茶社自提库存尚余 12 盒，系统仅允许选五大道自提购买，避免无货可发客诉。',
      opsConfig: '分仓库存独立录入、安全库存低水位告警阈值、预售礼盒预计发货日配置',
      terminals: ['门店核销端', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '分仓库存原子扣减 + Redis/定时任务 15m TTL 回滚'
    },
    {
      id: 'F-12',
      domainId: 'mall',
      subModule: '双履约下单与多仓库存',
      name: '「送TA心意」微信好友礼赠转赠',
      desc: '支持购买「茉莉白毫」「津门八景」等礼盒后暂不填收货地址，生成精致微信礼品卡发给好友，由受赠方自行填写收件地址发货。',
      scenario: '外地客户中秋想送天津客户一份地道老津衛礼茶但不好意思直接问地址，点击「送TA心意」微信发卡片由对方填写收货。',
      opsConfig: '支持礼赠玩法商品白名单、礼品卡国风封面图及未领取超时自动退款天数设置',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 3 全域拓展',
      techNote: 'GiftOrder 挂起状态机 + 48h 未领原路退回触发'
    },

    // 域 03：茶社空间与雅间预约 (6)
    {
      id: 'F-13',
      domainId: 'teahouse',
      subModule: '门店导览与雅间时段选座',
      name: '双店 LBS 距店路由与实景导览',
      desc: '展示老津卫茶社（五大道重庆道店）与御品轩旗舰馆（古文化街店）距用户实时公里数、实时余间提示、营业时间与一键腾讯地图导航。',
      scenario: '周末带朋友逛古文化街的用户打开首页附近茶社卡片，看到御品轩距自己 0.6km 且余 2 间雅间，一键点进预订。',
      opsConfig: '门店经纬度坐标、营业时段、联系电话、茶社氛围实景图文与自提吧台指引配置',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: 'Haversine 距离计算 + wx.openLocation 降级兜底'
    },
    {
      id: 'F-14',
      domainId: 'teahouse',
      subModule: '门店导览与雅间时段选座',
      name: '雅间与品茗散座分时胶囊选座',
      desc: '支持按未来 5 天横向选日，分别预订五大道/御品轩内整间雅间（「直沽厅」4-6人、「海河阁」6-8人、「津门轩」8-10人）及「品茗散座」(2人)。',
      scenario: '商务接待 6 位客人需要安静环境，选御品轩「海河阁」14:00-16:00 时段胶囊直接锁房；两人小坐则选品茗大堂散座。',
      opsConfig: '各门店房型列表、容纳人数、2h/3h 切片时段模板及节假日特殊价格/停用锁房设置',
      terminals: ['C端小程序', '门店核销端', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '整间槽位排期矩阵（明确不做拼桌选座）'
    },
    {
      id: 'F-15',
      domainId: 'teahouse',
      subModule: '门店导览与雅间时段选座',
      name: '非遗拼配体验区与增值服务加购',
      desc: '在茶社订座确认前支持加选「非遗拼配体验区」工位预约，以及「津味茶点拼盘(+¥58)」「茶艺师非遗拼配讲解(+¥88)」等增值包。',
      scenario: '带外地朋友来五大道店喝茶，下单「直沽厅」时顺手勾选茶点拼盘与 88 元非遗讲解，到店体验感拉满同时门店提升客单。',
      opsConfig: '增值服务包上架/定价、非遗拼配体验工位配额及茶艺师排班可约开关',
      terminals: ['C端小程序', '门店核销端', '运营后台'],
      phase: 'Phase 2 深化增长',
      techNote: '主预约单绑定附加服务子项（AddonItem）模型'
    },
    {
      id: 'F-16',
      domainId: 'teahouse',
      subModule: '定金抵扣与爽约熔断风控',
      name: '预约定金收缴与到店抵扣茶资',
      desc: '预订雅间/散座线上支付定金（如直沽厅 ¥120、海河阁 ¥160、散座 ¥30），生成预约凭证二维码，到店核销后定金可全额抵扣茶资。',
      scenario: '客人到店扫码核销「直沽厅」入座喝了 ¥360 茶水，结账时店员凭已核销预约单直接减免线上预付的 ¥120 定金。',
      opsConfig: '各房型定金金额设定、可用抵扣券范围及门店抵扣规则说明文案配置',
      terminals: ['C端小程序', '门店核销端', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '定金专账单据 + 核销状态触发离线抵扣凭证'
    },
    {
      id: 'F-17',
      domainId: 'teahouse',
      subModule: '定金抵扣与爽约熔断风控',
      name: '阶梯退改规则与爽约 3 次熔断',
      desc: '开场前 >2 小时取消全额退定金；2 小时内取消扣除 50% 定金；开场超时 30 分钟未核销自动释放房源并记 1 次爽约，连续 3 次冻结约座 7 天。',
      scenario: '某客人提前 4 小时取消「海河阁」，系统秒退 ¥160；另一账号连续三次订座不到店，系统自动限制其 7 天内再次线上抢占黄金雅间。',
      opsConfig: '退改免费时间窗口、违约扣款比例配置及特殊天气/客诉人工豁免爽约记录操作',
      terminals: ['C端小程序', '门店核销端', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '定时扫描释位任务 + 爽约计数器（7d 冷却锁）'
    },
    {
      id: 'F-18',
      domainId: 'teahouse',
      subModule: '定金抵扣与爽约熔断风控',
      name: '雅间时段并发锁位与冲突防重',
      desc: '在多用户同时抢订五大道周末「直沽厅」黄金午后时段时，利用槽位行锁保证唯一锁位成功，未中签者即时收到提示改选其他时段。',
      scenario: '国庆假期五大道茶社爆满，两位茶客同时点击周六 14:00-16:00「直沽厅」，仅先锁位者进入支付，杜绝“一房双订”现场冲突。',
      opsConfig: '查看实时房间锁占状态监控、紧急电话占座时后台一键后台代锁时段',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '房型ID + 日期 + 时段唯一索引约束与乐观锁'
    },

    // 域 04：非遗沙龙活动预约 (6)
    {
      id: 'F-19',
      domainId: 'events',
      subModule: '品牌活动矩阵与门槛报名',
      name: '五大非遗沙龙 IP 活动大厅',
      desc: '展示非遗拼配品鉴会、手工窨花拼配体验课、津味相声茶会、二十四节气茉莉雅集、企业定制茶文化沙龙五大 IP 排期与详情。',
      scenario: '年轻人周末想找有天津特色的沉浸式体验，打开活动大厅筛选“相声茶会”和“拼配体验课”，一眼看到时间地点和大师主讲亮点。',
      opsConfig: '活动分类管理、图文详情、主讲茶艺师/传承人简介、举办门店及定价配置',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '活动 SPUs 与排期场次（Session）两级数据结构'
    },
    {
      id: 'F-20',
      domainId: 'events',
      subModule: '品牌活动矩阵与门槛报名',
      name: '余位进度可视化与等级门槛准入',
      desc: '实时显示“余 3 席 / 限 16 人”进度条；支持配置「公开报名」或「Lv.2 津门雅士及以上专享」「Lv.3 窨香知音特邀」准入控制。',
      scenario: '张津生大师亲授的小规模高级品鉴会仅限 12 席且要求 Lv.3 及以上会员报名，未达标用户点击时友好引导升级攻略或先看公开课。',
      opsConfig: '最大成团席位上限、最低成团人数门槛、准入最低会员等级及每人限报人数设置',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '活动鉴权拦截器（校验 MemberLevel >= minLevel）'
    },
    {
      id: 'F-21',
      domainId: 'events',
      subModule: '品牌活动矩阵与门槛报名',
      name: '在线报名表单与电子签到码生成',
      desc: '支持采集参与人姓名/手机号/同行人数（如带 1 位朋友体验相声茶会），支付/免费锁席后生成「已报名·查看签到码」专属凭证。',
      scenario: '用户报名周末 99 元手工拼配体验课并支付成功，活动卡片即时更新为「已报名」，点击即可展示签到二维码供现场扫码。',
      opsConfig: '自定义报名表单字段（如茶饮口味偏好、过敏源备注）、付费/免费模式切换',
      terminals: ['C端小程序', '门店核销端', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '唯一报名凭证 SignTicket 生成与签名防伪'
    },
    {
      id: 'F-22',
      domainId: 'events',
      subModule: '成团流团自动退与电子签到',
      name: '最低成团人数校验与流团自动退款',
      desc: '支持设置活动最低开班人数（如 6 人成团），若开场前 24 小时仍未达标，系统自动触发流团状态、原路全额退款并群发通知。',
      scenario: '周四晚间「手工窨花拼配课」截止开场前 24h 仅 3 人报名，系统自动取消该场次并将已付 ¥99 全额退回用户微信账户。',
      opsConfig: '最低成团人数阈值、流团判定时间窗口（默认开场前 24h）及流团补偿券自动附赠配置',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 2 深化增长',
      techNote: 'Cron 批处理巡检 + 微信批量原路退款补偿队列'
    },
    {
      id: 'F-23',
      domainId: 'events',
      subModule: '成团流团自动退与电子签到',
      name: '行前强提醒与已核销不可退校验',
      desc: '在活动开场前 24 小时及 2 小时通过微信订阅消息推送门店路线与签到码；一旦现场扫码签到核销后，订单锁定不再支持自助退款。',
      scenario: '已报名周六津味相声茶会的茶客上午收到微信服务通知，点击通知直接出示签到码入场，核销后防止恶意退单白嫖活动。',
      opsConfig: '订阅消息提醒提前量（如 24h/2h）、开场前禁止自助取消截止线配置',
      terminals: ['C端小程序', '门店核销端', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '不可逆状态机校验（CheckedIn 禁止流转 Refunding）'
    },
    {
      id: 'F-24',
      domainId: 'events',
      subModule: '成团流团自动退与电子签到',
      name: '现场扫码签到与沙龙转化券直发',
      desc: '茶艺师扫码签到核销时自动记录实到出勤率，并在核销成功瞬间向参与者账户下发“现场专属正价买茶立减券”，推动沙龙转购。',
      scenario: '16 位客人参加完五大道拼配品鉴会扫码签到后，手机立刻收到一张“满 299 减 50 现场专享礼盒券”，当场下单带走「直沽香针」。',
      opsConfig: '绑定签到即送卡券 ID、活动结束后回顾相册上传与参与者定向标签沉淀',
      terminals: ['门店核销端', '运营后台'],
      phase: 'Phase 2 深化增长',
      techNote: 'EventCheckedIn 事件总线触发异步发券监听器'
    },

    // 域 05：会员等级与储值权益 (6)
    {
      id: 'F-25',
      domainId: 'member',
      subModule: '四级成长卡面与权益账本',
      name: '四级新中式视觉卡面与成长进度条',
      desc: '打造 Lv.1 初见茶客(0) → Lv.2 津门雅士(500) → Lv.3 窨香知音(2000) → Lv.4 津卫茶主(6000) 四重进阶卡面（宣纸→竹青→黛墨→鎏金）及实时进度展示。',
      scenario: '当前拥有 1,680 成长值的 Lv.2 津门雅士在会员中心直观看到“再消费 320 元即可晋升 Lv.3 窨香知音解锁雅间优先权”。',
      opsConfig: '4 级成长值门槛阈值、卡面样式说明、等级有效期（永久或年度保级规则）设定',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '等级规则引擎动态计算下一等级差额'
    },
    {
      id: 'F-26',
      domainId: 'member',
      subModule: '四级成长卡面与权益账本',
      name: '实付入账成长值账本与退单冲正',
      desc: '严格按商城/茶社/活动实际消费金额（含储值扣款）累计成长值与积分；储值充值瞬间不送成长值；退款时等比例扣回成长值与积分。',
      scenario: '防止用户先充 ¥6000 秒升 Lv.4 领完高阶券就申请退卡；若退货订单已使用赠送积分，系统自动记负积分或按规则在退款账本扣回。',
      opsConfig: '消费 1 元对应成长值/积分倍率、支持查看每笔成长值增减流水与异常人工冲正',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '复式记账 Ledger 表（禁止充卡瞬时入账成长值）'
    },
    {
      id: 'F-27',
      domainId: 'member',
      subModule: '四级成长卡面与权益账本',
      name: '8 大分级会员权益宫格与自动鉴权',
      desc: '清晰展示已解锁与待解锁权益：如茶社 9 折、生日双倍积分、月度免邮券、新品优先购、非遗雅集特邀席位、大宗礼盒专属折扣等 8 项权益。',
      scenario: 'Lv.4 津卫茶主在五大道茶社订座及商城购茶时，系统自动识别其茶社 9 折与免邮权限，无需顾客手动申报或出示纸质卡。',
      opsConfig: '8 大权益项与 Lv.1~Lv.4 映射勾选矩阵、权益发放周期（每月/每年/生日当月）配置',
      terminals: ['C端小程序', '门店核销端', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '权益权限策略表（BenefitMatrix）实时鉴权'
    },
    {
      id: 'F-28',
      domainId: 'member',
      subModule: '梯级储值赠礼与积分消耗',
      name: '梯度储值赠礼与全渠道通兑余额',
      desc: '配置「充 ¥500 送 ¥60」「充 ¥1000 送 ¥150 + 雅间抵扣券」等储值档位，区分本金与赠金专户，线上买茶与线下茶社茶资全渠道通兑。',
      scenario: '常来御品轩喝茶的熟客充值 ¥1000 储值卡，立即获赠 ¥150 赠金与 1 张雅间 50 元抵扣券，后续买高碎或付茶资直接扣储值。',
      opsConfig: '储值梯度金额配置、赠金金额、随赠卡券包 ID、单笔消费本金/赠金优先扣减比例设置',
      terminals: ['C端小程序', '门店核销端', '运营后台'],
      phase: 'Phase 2 深化增长',
      techNote: '本金/赠金双账户拆账模型（严格非资金池专户管理）'
    },
    {
      id: 'F-29',
      domainId: 'member',
      subModule: '梯级储值赠礼与积分消耗',
      name: '积分兑换尝鲜好礼与文创周边',
      desc: '设立会员积分兑换区，支持用可用积分兑换「传统高碎尝鲜装(500积分)」「棉.tea 联名帆布袋」「非遗盖碗折扣券」等实体/虚拟好礼。',
      scenario: '老茶客攒了 620 积分快到年底清零，打开会员中心兑换一份「传统高碎 50g 尝鲜装」，下单选下次门店自提顺便取走。',
      opsConfig: '积分礼品池商品配置、所需积分值、每人限兑次数、兑换自提/随单寄送规则设定',
      terminals: ['C端小程序', '门店核销端', '运营后台'],
      phase: 'Phase 2 深化增长',
      techNote: '纯积分/积分+现金兑换单据流（不产生分销佣金）'
    },
    {
      id: 'F-30',
      domainId: 'member',
      subModule: '梯级储值赠礼与积分消耗',
      name: '结账积分抵现与 30% 上限风控',
      desc: '支持在商城结算页一键勾选使用积分抵现（如 100 积分=¥1），系统底层硬性封顶单笔订单积分最多抵扣折后实付金额的 30%。',
      scenario: '老茶客买两罐「满天星高碎」折后 ¥100，账户有 10,000 积分也只能最多抵扣 ¥30（消耗 3,000 积分），保护产品毛利率。',
      opsConfig: '积分抵扣汇率、单笔最高抵扣比例上限（封顶 ≤ 30%）及起抵门槛积分配置',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: 'Min(userPointsValue, Math.floor(afterCouponPay * 0.30))'
    },

    // 域 06：优惠券与营销促活 (6)
    {
      id: 'F-31',
      domainId: 'promo',
      subModule: '全场景卡券与周期唤醒',
      name: '六大场景卡券库与领券中心',
      desc: '支持新人满99减20、会员专享满299减50、茶社雅间50元抵扣券、免费品茗体验券、包邮券及单品折扣券（如直沽香针88折）配置与领取。',
      scenario: '新用户进入领券中心一次性领取新人满减券与免费品茗体验券，按钮即刻变为「已领取·去使用」直导商城与茶社预约。',
      opsConfig: '券面额/折扣率、适用范围（指定茶品/全场/雅间）、有效期（固定日或领后N天）及总发行量',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: 'CouponTemplate 与 UserCouponInstance 原子库存发券'
    },
    {
      id: 'F-32',
      domainId: 'promo',
      subModule: '全场景卡券与周期唤醒',
      name: '人群标签定向派券与生日关怀',
      desc: '支持按会员等级（Lv.1~Lv.4）、门店偏好（五大道/御品轩）、累计消费额定向派发隐形专享券，并在生日当月自动派发关怀礼券。',
      scenario: '五大道茶社工作日午后上座率偏低，运营向近 60 天逛过五大道店的 Lv.2+ 客群定向下发一张“周中雅间 50 元券”激活闲时产能。',
      opsConfig: '客群筛选器（等级/门店/最近消费天数）、定时批量派券任务与派发后消息提醒开关',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 2 深化增长',
      techNote: '客群 SQL/标签快照任务 + 异步批处理发券'
    },
    {
      id: 'F-33',
      domainId: 'promo',
      subModule: '全场景卡券与周期唤醒',
      name: '口粮茶 30 天饮用周期复购唤醒',
      desc: '针对「满天星高碎(250g)」「传统高碎(200g)」设定典型饮用消耗周期（默认 25~30 天），临近耗尽未复购自动触发关怀券与订阅消息唤醒。',
      scenario: '老茶客上月买了 1 罐满天星高碎，第 28 天微信收到“您的老津衛口粮茶快喝完了吧？送上10元高碎复购券”服务通知，顺畅复购。',
      opsConfig: '高复购 SKU 周期天数设定、自动触发复购券模板绑定及沉睡天数门槛设置',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 3 全域拓展',
      techNote: 'SKU 消费周期预测定时器 + 防骚扰频控开关'
    },
    {
      id: 'F-34',
      domainId: 'promo',
      subModule: '计价互斥引擎与资损封底',
      name: '固定顺序瀑布式优惠叠加引擎',
      desc: '结算计价顺序写死为：商品原价/限时价 → 会员等级折 → 优惠券 → 积分抵扣 → 免邮券 → 最终实付，向消费者与运营透明展示分步减免。',
      scenario: '用户买「直沽香针(¥298)」+「满天星高碎(¥58)」共 ¥356，依次享受 Lv.3 折扣、满减券减 ¥50、积分抵现与包邮，每步立省多少一目了然。',
      opsConfig: '配置单品限时促销价与会员折参与白名单（底层瀑布计算顺序禁止随意篡改防冲突）',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '唯一确定性 PricingPipeline 管道（前后端共用口径）'
    },
    {
      id: 'F-35',
      domainId: 'promo',
      subModule: '计价互斥引擎与资损封底',
      name: '折扣券与满减券智能互斥校验',
      desc: '系统强制执行「折扣券与满减券互斥」，用户在结账选券时，选中「直沽香针88折券」则满减券自动置灰并提示原因，同时给出最优省钱推荐。',
      scenario: '客人同时领了“满299减50”和“88折券”，结账勾选88折券后系统自动灰显满减券并高亮提示“用满减券实际多省 ¥14”，体验清晰无纠纷。',
      opsConfig: '券类型互斥组标记、允许与包邮券叠加开关、是否自动预选最高优惠券设置',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '互斥规则矩阵校验 + 最优组合贪心试算'
    },
    {
      id: 'F-36',
      domainId: 'promo',
      subModule: '计价互斥引擎与资损封底',
      name: '¥0.01 最低实付封底与防薅风控',
      desc: '无论多重优惠与积分叠加，任何非纯积分兑换订单的最低现金/储值实付封底线为 ¥0.01；并支持单 ID/同设备新人券限领与核销频控拦截。',
      scenario: '极端测试下小件商品叠加新人券后计算接近 0 元，引擎强制兜底实付 ¥0.01，确保微信支付回调正常且彻底堵死零元购资损漏洞。',
      opsConfig: '单人单券最大持有上限、新人券严格首单判断开关与黄牛异常领券拦截报警阈值',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: 'Math.max(0.01, computedPay) 硬底线 + 设备指纹风控'
    },

    // 域 07：津卫茶使分销体系 (6)
    {
      id: 'F-37',
      domainId: 'distribution',
      subModule: '合规准入与国风带参海报',
      name: '津卫茶使零门槛免费申请与协议签署',
      desc: '支持普通消费者或消费达标老客免费申请成为「津卫茶使」，严格禁止“交钱购买大礼包才能成为推广员”的传销违规门槛，在线签署合规协议。',
      scenario: '常买老津衛的茶友在会员中心看到“成为津卫茶使分享好茶”，点击免费阅读并签署《津卫茶使推广协议》，零元开通推广资格。',
      opsConfig: '开通模式选择（完全无门槛即时开通 / 需实付满1单后免费申请 / 人工审核开通）及协议文本编辑',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: 'Ambassador 资质表（严禁关联 PaidEntrySKU 字段）'
    },
    {
      id: 'F-38',
      domainId: 'distribution',
      subModule: '合规准入与国风带参海报',
      name: '国风专属带参太阳码海报合成',
      desc: '调用微信太阳码接口结合宣纸朱砂印章视觉模板，实时合成带茶使昵称、茶品亮点与专属推荐参数的海报，支持保存相册发朋友圈。',
      scenario: '茶使想推广「上合礼叙·津门香针(¥580)」，点击「生成推广海报」1 秒产出带达沃斯背书与专属太阳码的国风长图。',
      opsConfig: '国风海报底图模板管理、印章/推荐语默认文案及海报商品佣金标签展示开关',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: 'wxacode.getUnlimited + 客户端 Canvas 离线绘图'
    },
    {
      id: 'F-39',
      domainId: 'distribution',
      subModule: '合规准入与国风带参海报',
      name: '高佣主推货架与「分享赚」预估挂件',
      desc: '在茶使中心设立高佣主推茶品列表（标明预估赚多少元），同时在茶叶商详页为茶使角色动态显示「分享赚 ¥14.9」悬浮引导条。',
      scenario: '茶使浏览「直沽香针(¥298)」商详页时看到底部「分享赚 ¥44.7」，点击直接拉起微信转发卡片发给正在找中秋礼盒的同事。',
      opsConfig: '参与分销的商品白名单（口粮茶与礼盒差异化设佣）、主推榜单置顶排序配置',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '前端按当前用户 isAmbassador 态动态渲染预估佣金'
    },
    {
      id: 'F-40',
      domainId: 'distribution',
      subModule: '锁客归因与 T+7 清结算',
      name: '首次点击锁客与保护期关系图谱',
      desc: '被推荐好友首次点击茶使分享卡片或扫码即建立锁客关系（支持配置 30 天或永久保护期），并可在「我的茶友」列表查看保护期倒计时与贡献订单。',
      scenario: '朋友扫了茶使 A 的「满天星高碎」海报没立刻买，3 天后自己打开小程序买了两盒「直沽香针」，因在 30 天锁客保护期内，佣金依然稳稳归属茶使 A。',
      opsConfig: '锁客保护期天数配置（如 30 天/90 天/永久）、保护期内是否允许抢客覆盖规则设定',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: 'First-Touch 归因关系表 + expireAt 有效期字段'
    },
    {
      id: 'F-41',
      domainId: 'distribution',
      subModule: '锁客归因与 T+7 清结算',
      name: '严格两级佣金体系与越级封堵',
      desc: '仅支持「一级直推佣金（如 10%~15%）」与「二级团队管理奖（如 3%）」，系统底层硬编码阻断三级及以上链路与自购返佣作弊。',
      scenario: '茶使 A 邀请 B 成为茶使，B 卖出一套「直沽香针」，B 拿一级直推 15%，A 拿二级管理奖 3%；若 B 再发展 C，A 与 C 之间绝无任何佣金关联。',
      opsConfig: '单品或全局一级直推比例（0%~20%安全区间）、二级管理奖比例（≤5%）及自购是否返佣开关',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '图深度校验 MAX_DEPTH = 2 硬拦截（合规基石）'
    },
    {
      id: 'F-42',
      domainId: 'distribution',
      subModule: '锁客归因与 T+7 清结算',
      name: 'T+7 冻结解冻账期与微信零钱提现',
      desc: '订单签收/核销后佣金进入「待结算」，度过 7 天无理由售后期（T+7）无退货自动解冻至「可提现」，通过微信商家转账到零钱提现；退款实时扣回冻结佣金。',
      scenario: '好友周一下单礼盒茶使显示“待结算 ¥44.7”，好友周五突然全额退货，冻结佣金自动清零；若无退货，下周一自动解冻可秒提微信零钱。',
      opsConfig: '结算冻结天数（默认 T+7）、最低提现门槛（如满 ¥10 可提）、单日提现限额与财务打款审核开关',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '冻结台账状态机 + 微信商家转账到零钱 V3 API'
    },

    // 域 08：核销工作台、消息触达与数据驾驶舱 (6)
    {
      id: 'F-43',
      domainId: 'platform',
      subModule: '门店移动扫码核销工作台',
      name: '三队列聚合扫码与短码核销工作台',
      desc: '门店移动核销端集中展示「到店自提单」「茶社预约单」「活动签到码」三大队列，支持摄像头扫码与手动输入 6 位核销码秒级核销。',
      scenario: '五大道店周末客流大，茶艺师用工作台手机端连扫 3 位自提客人和 1 桌「海河阁」预约客人，瞬间完成交付与开台并记录核销员工。',
      opsConfig: '门店员工账号授权开通/停用、所属门店绑定（五大道/御品轩隔离权限）',
      terminals: ['门店核销端', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '统一核销中心 VerifyToken 校验 + 门店归属权鉴权'
    },
    {
      id: 'F-44',
      domainId: 'platform',
      subModule: '门店移动扫码核销工作台',
      name: '自提备货流转与门店核销日结台账',
      desc: '店员收到自提单后点击「确认备货完成」唤醒顾客取茶；每日闭店前可按门店查看“今日已核销”自提茶叶数量、雅间数与定金抵扣汇总。',
      scenario: '御品轩店员早晨处理 5 笔到店自提单，打包贴单后逐一点击备货完成，晚上盘点核销台账与茶架实物库存完全吻合。',
      opsConfig: '开启/关闭备货确认节点、门店日结单导出与门店店长对账权限分配',
      terminals: ['门店核销端', '运营后台'],
      phase: 'Phase 2 深化增长',
      techNote: '门店维度日结聚合视图（DailyStoreReconciliation）'
    },
    {
      id: 'F-45',
      domainId: 'platform',
      subModule: '触达编排与总部经营驾驶舱',
      name: '微信订阅消息全链路事件触达',
      desc: '统一管理下单成功、自提备妥、雅间开场前 2h 提醒、活动成团/流团、卡券临期及佣金解冻 6 类微信服务通知，点击直达小程序对应凭证页。',
      scenario: '客人预订明天下午「直沽厅」，开场前 2 小时微信弹出提醒通知“老津衛五大道茶社直沽厅等您品茗”，显著降低忘约爽约率。',
      opsConfig: '消息模板 ID 映射、触发开关、发送文案变量填充及免打扰静默时段（如22:00-08:00）设定',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 1 MVP',
      techNote: '事件总线订阅模式 + 模板推送重试补偿队列'
    },
    {
      id: 'F-46',
      domainId: 'platform',
      subModule: '触达编排与总部经营驾驶舱',
      name: '企微客服与门店活码私域承接',
      desc: '在企业团购、雅间超大团队咨询、售后疑难场景无缝拉起微信客服或展示对应门店茶艺师企微活码，把公域访客与到店客沉淀为企业微信好友。',
      scenario: '有公司 HR 想包场御品轩「津门轩」办 20 人企业沙龙并定制伴手礼，点开“联系茶艺师定制”直接加到御品轩旗舰馆店长企微。',
      opsConfig: '分门店/分业务场景企微活码上传、微信客服 corpId 路由及工作时间外自动欢迎语配置',
      terminals: ['C端小程序', '运营后台'],
      phase: 'Phase 2 深化增长',
      techNote: 'wx.openCustomerServiceChat 渠道参数透传'
    },
    {
      id: 'F-47',
      domainId: 'platform',
      subModule: '触达编排与总部经营驾驶舱',
      name: '总部全渠道经营数据驾驶舱',
      desc: '聚合展示线上商城 GMV、门店自提占比、五大道/御品轩雅间上座率、四大系列茶品销量榜、4 级会员分布及 30 天复购率核心北极星指标。',
      scenario: '老津衛运营总监每周一早会打开驾驶舱，对比「满天星高碎」复购曲线与五大道茶社工作日午后空置率，快速拍板下周发券策略。',
      opsConfig: '看板日期维度筛选（今日/近7日/近30日/自定义）、按门店对比过滤与经营日报 Excel 导出',
      terminals: ['运营后台'],
      phase: 'Phase 1 MVP',
      techNote: 'T+1 离线数仓统计 + 当日实时订单增量汇总'
    },
    {
      id: 'F-48',
      domainId: 'platform',
      subModule: '触达编排与总部经营驾驶舱',
      name: '营销 ROI 归因、茶使榜与风控审计日志',
      desc: '评估每张优惠券与每场沙龙的投入产出 ROI、统计津卫茶使拉新排行榜，并留痕记录后台改价、手工退单、爽约豁免及佣金打款审计日志。',
      scenario: '活动复盘时运营查到“99元手工拼配课”带来 22% 的正价礼盒转化（ROI 1:4.2），财务同步可回溯每一笔异常强退操作人。',
      opsConfig: '审计日志只读检索（按操作人/时间/动作）、TOP 茶使导出及异常高额优惠告警通知人设置',
      terminals: ['运营后台'],
      phase: 'Phase 3 全域拓展',
      techNote: '不可篡改 AuditLog 流水表 + 营销归因漏斗模型'
    }
  ];

  var TERMINALS = ['全部', 'C端小程序', '门店核销端', '运营后台'];
  var PHASES = ['全部', 'Phase 1 MVP', 'Phase 2 深化增长', 'Phase 3 全域拓展'];
  var HOT_KEYWORDS = ['高碎', '自提', '佣金', '雅间', '核销', '达沃斯', '棉.tea', '直沽厅'];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getDomainMap() {
    var map = {};
    for (var i = 0; i < DOMAINS.length; i++) {
      map[DOMAINS[i].id] = DOMAINS[i];
    }
    return map;
  }

  function getFeatureMap() {
    var map = {};
    for (var i = 0; i < FEATURES.length; i++) {
      map[FEATURES[i].id] = FEATURES[i];
    }
    return map;
  }

  function phaseBadgeClass(phase) {
    if (phase === 'Phase 1 MVP') return 'ljw-badge ljw-badge--jade';
    if (phase === 'Phase 2 深化增长') return 'ljw-badge ljw-badge--gold';
    return 'ljw-badge ljw-badge--ink';
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.feat-root { display: flex; flex-direction: column; gap: 28px; }',
      '.feat-subblock { scroll-margin-top: 84px; }',
      '.feat-subhead { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 10px; margin-bottom: 14px; padding-bottom: 10px; border-bottom: 1px solid var(--border-subtle, #E4DFD3); }',
      '.feat-subhead h3 { margin: 0; font-size: 1.2rem; color: var(--bg-ink, #192E28); font-weight: 700; }',
      '.feat-subhead-note { font-size: 0.86rem; color: var(--ink-secondary, #52615A); }',
      '',
      '/* Panorama Tree */',
      '.feat-tree-overview { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; margin-bottom: 14px; }',
      '.feat-tree-stats { display: flex; flex-wrap: wrap; gap: 8px; }',
      '.feat-tree-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }',
      '.feat-tree-card { background: var(--bg-card, #FFFFFF); border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 10px; padding: 15px 16px; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 2px 10px rgba(25, 46, 40, 0.04); }',
      '.feat-tree-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; padding-bottom: 9px; border-bottom: 1px solid var(--border-subtle, #E4DFD3); }',
      '.feat-tree-title-wrap { display: flex; flex-direction: column; gap: 3px; }',
      '.feat-tree-title { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; font-size: 0.98rem; font-weight: 700; color: var(--bg-ink, #192E28); }',
      '.feat-tree-summary { font-size: 0.8rem; color: var(--ink-secondary, #52615A); line-height: 1.45; }',
      '.feat-tree-jump { font-family: inherit; font-size: 0.75rem; font-weight: 600; padding: 4px 10px; border-radius: 999px; border: 1px solid var(--border-subtle, #E4DFD3); background: var(--bg-paper, #F7F4EC); color: var(--accent-jade, #2E6B56); cursor: pointer; white-space: nowrap; flex-shrink: 0; transition: all 0.15s ease; }',
      '.feat-tree-jump:hover { background: var(--accent-jade, #2E6B56); color: #FFFFFF; border-color: var(--accent-jade, #2E6B56); }',
      '.feat-tree-branches { display: flex; flex-direction: column; gap: 8px; }',
      '.feat-branch { background: var(--bg-paper, #F7F4EC); border-left: 3px solid var(--accent-gold, #B68F4C); border-radius: 0 8px 8px 0; padding: 8px 11px; }',
      '.feat-branch-title { font-size: 0.82rem; font-weight: 700; color: var(--bg-ink, #192E28); margin-bottom: 5px; }',
      '.feat-branch-leaves { display: flex; flex-wrap: wrap; gap: 6px; }',
      '.feat-leaf-chip { display: inline-flex; align-items: center; gap: 5px; padding: 3px 8px; border-radius: 6px; background: #FFFFFF; border: 1px solid var(--border-subtle, #E4DFD3); font-size: 0.76rem; color: var(--ink-primary, #1F2925); line-height: 1.35; }',
      '.feat-leaf-id { font-weight: 700; color: var(--accent-crimson, #A83B2E); font-size: 0.72rem; }',
      '',
      '/* Filter Controls & Explorer */',
      '.feat-controls-card { background: var(--bg-card, #FFFFFF); border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 12px; padding: 16px 18px; display: flex; flex-direction: column; gap: 12px; margin-bottom: 16px; box-shadow: 0 2px 10px rgba(25, 46, 40, 0.04); }',
      '.feat-filter-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }',
      '.feat-filter-label { font-size: 0.8rem; font-weight: 700; color: var(--bg-ink, #192E28); min-width: 68px; }',
      '.feat-pills-group { display: flex; flex-wrap: wrap; gap: 6px; flex: 1; }',
      '.feat-search-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding-top: 8px; border-top: 1px dashed var(--border-subtle, #E4DFD3); }',
      '.feat-search-box { position: relative; flex: 1 1 280px; max-width: 480px; display: flex; align-items: center; }',
      '.feat-search-icon { position: absolute; left: 11px; color: var(--ink-muted, #7C8B84); pointer-events: none; display: inline-flex; }',
      '.feat-search-input { width: 100%; font-family: inherit; font-size: 0.86rem; padding: 8px 32px 8px 34px; border-radius: 999px; border: 1px solid var(--border-subtle, #E4DFD3); background: var(--bg-paper, #F7F4EC); color: var(--ink-primary, #1F2925); transition: border-color 0.16s ease, background-color 0.16s ease; }',
      '.feat-search-input:focus { outline: none; border-color: var(--accent-jade, #2E6B56); background: #FFFFFF; box-shadow: 0 0 0 3px rgba(46, 107, 86, 0.12); }',
      '.feat-search-clear { position: absolute; right: 8px; width: 22px; height: 22px; border-radius: 50%; border: none; background: rgba(25, 46, 40, 0.08); color: var(--ink-secondary, #52615A); cursor: pointer; display: none; align-items: center; justify-content: center; font-size: 0.78rem; }',
      '.feat-search-clear.is-visible { display: inline-flex; }',
      '.feat-hot-tags { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; font-size: 0.76rem; color: var(--ink-muted, #7C8B84); }',
      '.feat-hot-btn { font-family: inherit; font-size: 0.74rem; padding: 2px 8px; border-radius: 4px; border: 1px solid var(--border-subtle, #E4DFD3); background: var(--bg-paper, #F7F4EC); color: var(--ink-secondary, #52615A); cursor: pointer; }',
      '.feat-hot-btn:hover { border-color: var(--accent-gold, #B68F4C); color: var(--bg-ink, #192E28); background: var(--accent-gold-soft, #FBF5E8); }',
      '.feat-summary-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 14px; border-radius: 8px; background: var(--bg-jade-soft, #EDF3EE); border: 1px solid rgba(46, 107, 86, 0.25); margin-bottom: 14px; font-size: 0.85rem; color: var(--bg-ink, #192E28); }',
      '.feat-summary-left { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }',
      '.feat-reset-btn { font-family: inherit; font-size: 0.8rem; font-weight: 600; padding: 5px 12px; border-radius: 999px; border: 1px solid var(--accent-crimson, #A83B2E); background: #FFFFFF; color: var(--accent-crimson, #A83B2E); cursor: pointer; transition: all 0.15s ease; }',
      '.feat-reset-btn:hover { background: var(--accent-crimson, #A83B2E); color: #FFFFFF; }',
      '',
      '/* Feature List Cards (Responsive, zero horizontal overflow) */',
      '.feat-list { display: flex; flex-direction: column; gap: 11px; }',
      '.feat-item { background: var(--bg-card, #FFFFFF); border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 10px; padding: 14px 16px; display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1.35fr) minmax(0, 1.1fr); gap: 14px; align-items: start; box-shadow: 0 2px 8px rgba(25, 46, 40, 0.03); transition: border-color 0.16s ease; }',
      '.feat-item:hover { border-color: var(--accent-gold, #B68F4C); }',
      '.feat-item-col { min-width: 0; display: flex; flex-direction: column; gap: 6px; }',
      '.feat-item-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }',
      '.feat-item-id { font-size: 0.74rem; font-weight: 700; padding: 2px 7px; border-radius: 4px; background: var(--bg-ink, #192E28); color: #F7F4EC; }',
      '.feat-item-submod { font-size: 0.76rem; color: var(--ink-muted, #7C8B84); font-weight: 500; }',
      '.feat-item-name { margin: 0; font-size: 0.98rem; font-weight: 700; color: var(--bg-ink, #192E28); line-height: 1.35; }',
      '.feat-item-desc { font-size: 0.83rem; line-height: 1.58; color: var(--ink-primary, #1F2925); }',
      '.feat-item-box { background: var(--bg-paper, #F7F4EC); border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 7px; padding: 8px 10px; font-size: 0.8rem; line-height: 1.5; color: var(--ink-secondary, #52615A); }',
      '.feat-item-box strong { color: var(--bg-ink, #192E28); font-weight: 700; }',
      '.feat-ops-box { background: var(--accent-gold-soft, #FBF5E8); border: 1px solid rgba(182, 143, 76, 0.35); border-left: 3px solid var(--accent-gold, #B68F4C); border-radius: 0 7px 7px 0; padding: 8px 10px; font-size: 0.8rem; line-height: 1.5; color: #4A340F; }',
      '.feat-tech-line { font-size: 0.74rem; color: var(--ink-muted, #7C8B84); padding: 4px 8px; border-radius: 5px; background: #F5F7F6; border: 1px dashed rgba(46, 107, 86, 0.25); }',
      '.feat-badges-wrap { display: flex; flex-wrap: wrap; gap: 5px; }',
      '.feat-term-tag { font-size: 0.72rem; padding: 2px 7px; border-radius: 4px; background: var(--bg-paper, #F7F4EC); border: 1px solid var(--border-subtle, #E4DFD3); color: var(--ink-secondary, #52615A); font-weight: 600; }',
      '.feat-empty { text-align: center; padding: 36px 20px; background: var(--bg-card, #FFFFFF); border: 1px dashed var(--border-subtle, #E4DFD3); border-radius: 10px; color: var(--ink-secondary, #52615A); }',
      '',
      '@media (max-width: 1100px) {',
      '  .feat-tree-grid { grid-template-columns: 1fr; }',
      '  .feat-item { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
      '  .feat-item-col:last-child { grid-column: 1 / -1; }',
      '}',
      '@media (max-width: 720px) {',
      '  .feat-item { grid-template-columns: 1fr; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function renderPanoramaTree() {
    var featureMap = getFeatureMap();

    var treeCards = DOMAINS.map(function (dom) {
      var domCount = 0;
      var branchesHtml = dom.subModules.map(function (sub) {
        domCount += sub.featureIds.length;
        var leavesHtml = sub.featureIds.map(function (fid) {
          var feat = featureMap[fid];
          if (!feat) return '';
          return '<span class="feat-leaf-chip"><span class="feat-leaf-id">' + escapeHtml(feat.id) + '</span><span>' + escapeHtml(feat.name) + '</span></span>';
        }).join('');

        return [
          '<div class="feat-branch">',
          '  <div class="feat-branch-title">' + escapeHtml(sub.name) + '</div>',
          '  <div class="feat-branch-leaves">' + leavesHtml + '</div>',
          '</div>'
        ].join('');
      }).join('');

      return [
        '<div class="feat-tree-card">',
        '  <div class="feat-tree-head">',
        '    <div class="feat-tree-title-wrap">',
        '      <div class="feat-tree-title">',
        '        <span class="ljw-badge ljw-badge--' + escapeHtml(dom.tone) + '">' + escapeHtml(dom.code) + '</span>',
        '        <span>' + escapeHtml(dom.name) + '</span>',
        '        <span class="ljw-badge">' + domCount + ' 项</span>',
        '      </div>',
        '      <div class="feat-tree-summary">' + escapeHtml(dom.summary) + '</div>',
        '    </div>',
        '    <button type="button" class="feat-tree-jump" data-jump-domain="' + escapeHtml(dom.id) + '">筛选此域 ↓</button>',
        '  </div>',
        '  <div class="feat-tree-branches">' + branchesHtml + '</div>',
        '</div>'
      ].join('');
    }).join('');

    var p1Count = FEATURES.filter(function (f) { return f.phase === 'Phase 1 MVP'; }).length;
    var p2Count = FEATURES.filter(function (f) { return f.phase === 'Phase 2 深化增长'; }).length;
    var p3Count = FEATURES.filter(function (f) { return f.phase === 'Phase 3 全域拓展'; }).length;

    return [
      '<section id="feat-panorama-tree" class="feat-subblock">',
      '  <div class="feat-subhead">',
      '    <h3>2.1 全景功能树（8 大域 · 48 项细粒度功能导览）</h3>',
      '    <span class="feat-subhead-note">清晰呈现“业务域 → 子模块 → 核心功能点”三层树状结构，点击「筛选此域」联动下表</span>',
      '  </div>',
      '  <div class="feat-tree-overview">',
      '    <div class="feat-tree-stats">',
      '      <span class="ljw-badge ljw-badge--ink">7 大核心业务域 + 1 大基础支撑域</span>',
      '      <span class="ljw-badge ljw-badge--jade">Phase 1 MVP：' + p1Count + ' 项</span>',
      '      <span class="ljw-badge ljw-badge--gold">Phase 2 深化增长：' + p2Count + ' 项</span>',
      '      <span class="ljw-badge">Phase 3 全域拓展：' + p3Count + ' 项</span>',
      '    </div>',
      '  </div>',
      '  <div class="feat-tree-grid">' + treeCards + '</div>',
      '</section>'
    ].join('');
  }

  function renderFeatureItems(list, domainMap) {
    if (!list.length) {
      return [
        '<div class="feat-empty">',
        '  <p style="margin:0 0 10px 0;font-size:0.95rem;font-weight:600;color:var(--bg-ink,#192E28);">未找到匹配当前条件的功能点</p>',
        '  <p style="margin:0 0 14px 0;font-size:0.84rem;">可尝试清空关键词，或点击下方一键重置所有筛选条件。</p>',
        '  <button type="button" class="feat-reset-btn" data-feat-reset="1">一键重置筛选</button>',
        '</div>'
      ].join('');
    }

    return list.map(function (feat) {
      var dom = domainMap[feat.domainId] || { name: feat.domainId, code: '', tone: 'ink' };
      var terminalsHtml = feat.terminals.map(function (t) {
        return '<span class="feat-term-tag">' + escapeHtml(t) + '</span>';
      }).join('');

      return [
        '<article class="feat-item" data-feat-id="' + escapeHtml(feat.id) + '">',
        '  <div class="feat-item-col">',
        '    <div class="feat-item-meta">',
        '      <span class="feat-item-id">' + escapeHtml(feat.id) + '</span>',
        '      <span class="ljw-badge ljw-badge--' + escapeHtml(dom.tone) + '">' + escapeHtml(dom.name) + '</span>',
        '      <span class="feat-item-submod">' + escapeHtml(feat.subModule) + '</span>',
        '    </div>',
        '    <h4 class="feat-item-name">' + escapeHtml(feat.name) + '</h4>',
        '    <div class="feat-item-desc">' + escapeHtml(feat.desc) + '</div>',
        '    <div class="feat-tech-line ljw-tech-detail">工程实现提示：' + escapeHtml(feat.techNote) + '</div>',
        '  </div>',
        '  <div class="feat-item-col">',
        '    <div class="feat-item-box"><strong>核心业务场景举例：</strong>' + escapeHtml(feat.scenario) + '</div>',
        '    <div class="feat-ops-box ljw-ops-focus"><strong>运营后台可配置项：</strong>' + escapeHtml(feat.opsConfig) + '</div>',
        '  </div>',
        '  <div class="feat-item-col">',
        '    <div style="font-size:0.75rem;color:var(--ink-muted,#7C8B84);font-weight:600;">归属端与上线期次</div>',
        '    <div class="feat-badges-wrap">' + terminalsHtml + '</div>',
        '    <div style="margin-top:4px;"><span class="' + phaseBadgeClass(feat.phase) + '">' + escapeHtml(feat.phase) + '</span></div>',
        '  </div>',
        '</article>'
      ].join('');
    }).join('');
  }

  function renderExplorerSection() {
    var domainCounts = {};
    var p1Total = 0;
    var p2Total = 0;
    var p3Total = 0;
    for (var i = 0; i < FEATURES.length; i++) {
      var d = FEATURES[i].domainId;
      domainCounts[d] = (domainCounts[d] || 0) + 1;
      if (FEATURES[i].phase === 'Phase 1 MVP') p1Total++;
      else if (FEATURES[i].phase === 'Phase 2 深化增长') p2Total++;
      else p3Total++;
    }

    var domainTabsHtml = [
      '<button type="button" class="ljw-tab-btn is-active" data-feat-domain="all" aria-selected="true">全部域 (' + FEATURES.length + ')</button>'
    ].concat(DOMAINS.map(function (dom) {
      return '<button type="button" class="ljw-tab-btn" data-feat-domain="' + escapeHtml(dom.id) + '" aria-selected="false">' + escapeHtml(dom.code + ' ' + dom.name) + ' (' + (domainCounts[dom.id] || 0) + ')</button>';
    })).join('');

    var terminalPillsHtml = TERMINALS.map(function (term, idx) {
      var active = idx === 0 ? ' is-active' : '';
      return '<button type="button" class="ljw-pill' + active + '" data-feat-terminal="' + escapeHtml(term) + '" aria-pressed="' + (idx === 0 ? 'true' : 'false') + '">' + escapeHtml(term === '全部' ? '全部端属' : term) + '</button>';
    }).join('');

    var phasePillsHtml = PHASES.map(function (ph, idx) {
      var active = idx === 0 ? ' is-active' : '';
      return '<button type="button" class="ljw-pill' + active + '" data-feat-phase="' + escapeHtml(ph) + '" aria-pressed="' + (idx === 0 ? 'true' : 'false') + '">' + escapeHtml(ph === '全部' ? '全部建设期次' : ph) + '</button>';
    }).join('');

    var hotHtml = HOT_KEYWORDS.map(function (kw) {
      return '<button type="button" class="feat-hot-btn" data-feat-hot="' + escapeHtml(kw) + '">' + escapeHtml(kw) + '</button>';
    }).join('');

    var domainMap = getDomainMap();

    return [
      '<section id="feat-inventory-explorer" class="feat-subblock">',
      '  <div class="feat-subhead">',
      '    <h3>2.2 可交互全量功能构架清单与多维过滤器</h3>',
      '    <span class="feat-subhead-note">支持按 8 大域 Tab、三端归属、建设期次及关键词实时联动筛选（总计 ' + FEATURES.length + ' 项）</span>',
      '  </div>',
      '  <div class="feat-controls-card">',
      '    <div class="ljw-tabs" role="tablist" aria-label="按业务域筛选">' + domainTabsHtml + '</div>',
      '    <div class="feat-filter-row">',
      '      <span class="feat-filter-label">所属端：</span>',
      '      <div class="feat-pills-group">' + terminalPillsHtml + '</div>',
      '    </div>',
      '    <div class="feat-filter-row">',
      '      <span class="feat-filter-label">建设期次：</span>',
      '      <div class="feat-pills-group">' + phasePillsHtml + '</div>',
      '    </div>',
      '    <div class="feat-search-row">',
      '      <div class="feat-search-box">',
      '        <span class="feat-search-icon" aria-hidden="true">',
      '          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
      '        </span>',
      '        <input type="search" id="feat-search-input" class="feat-search-input" placeholder="输入关键词搜索：高碎、自提、佣金、雅间、核销、达沃斯..." aria-label="搜索功能清单关键词">',
      '        <button type="button" id="feat-search-clear" class="feat-search-clear" aria-label="清空搜索词">×</button>',
      '      </div>',
      '      <div class="feat-hot-tags">',
      '        <span>快捷热搜：</span>' + hotHtml,
      '      </div>',
      '    </div>',
      '  </div>',
      '  <div id="feat-summary-bar" class="feat-summary-bar" aria-live="polite">',
      '    <div class="feat-summary-left">',
      '      <span>当前命中 <strong id="feat-match-count">' + FEATURES.length + '</strong> / ' + FEATURES.length + ' 项细粒度功能</span>',
      '      <span id="feat-phase-breakdown" class="ljw-badge ljw-badge--jade">Phase 1: ' + p1Total + ' · Phase 2: ' + p2Total + ' · Phase 3: ' + p3Total + '</span>',
      '    </div>',
      '    <button type="button" class="feat-reset-btn" data-feat-reset="1">一键重置筛选</button>',
      '  </div>',
      '  <div id="feat-list-container" class="feat-list">',
      renderFeatureItems(FEATURES, domainMap),
      '  </div>',
      '</section>'
    ].join('');
  }

  window.LJW_MODULES.features = {
    id: 'features',
    navLabel: '全量功能构架',
    title: '全量功能构架与模块清单',
    subtitle: '覆盖 7 大核心业务域与 1 大基础支撑域，共拆解 48 项细粒度可执行功能点，明确端属分工、运营可配置能力与三期演进路线',
    subAnchors: [
      { id: 'feat-panorama-tree', label: '8大域全景功能树导览' },
      { id: 'feat-inventory-explorer', label: '全量功能构架清单与筛选' }
    ],
    render: function () {
      return [
        '<div class="feat-root">',
        renderPanoramaTree(),
        renderExplorerSection(),
        '</div>'
      ].join('');
    },
    init: function (containerEl) {
      injectStyles();
      if (!containerEl) return;

      var state = {
        domain: 'all',
        terminal: '全部',
        phase: '全部',
        keyword: ''
      };

      var domainMap = getDomainMap();
      var listEl = containerEl.querySelector('#feat-list-container');
      var countEl = containerEl.querySelector('#feat-match-count');
      var breakdownEl = containerEl.querySelector('#feat-phase-breakdown');
      var searchInput = containerEl.querySelector('#feat-search-input');
      var searchClear = containerEl.querySelector('#feat-search-clear');

      function syncFilterButtons() {
        var domBtns = containerEl.querySelectorAll('[data-feat-domain]');
        for (var i = 0; i < domBtns.length; i++) {
          var isDom = domBtns[i].getAttribute('data-feat-domain') === state.domain;
          domBtns[i].classList.toggle('is-active', isDom);
          domBtns[i].setAttribute('aria-selected', isDom ? 'true' : 'false');
        }

        var termBtns = containerEl.querySelectorAll('[data-feat-terminal]');
        for (var j = 0; j < termBtns.length; j++) {
          var isTerm = termBtns[j].getAttribute('data-feat-terminal') === state.terminal;
          termBtns[j].classList.toggle('is-active', isTerm);
          termBtns[j].setAttribute('aria-pressed', isTerm ? 'true' : 'false');
        }

        var phaseBtns = containerEl.querySelectorAll('[data-feat-phase]');
        for (var k = 0; k < phaseBtns.length; k++) {
          var isPh = phaseBtns[k].getAttribute('data-feat-phase') === state.phase;
          phaseBtns[k].classList.toggle('is-active', isPh);
          phaseBtns[k].setAttribute('aria-pressed', isPh ? 'true' : 'false');
        }

        if (searchInput && searchInput.value !== state.keyword) {
          searchInput.value = state.keyword;
        }
        if (searchClear) {
          searchClear.classList.toggle('is-visible', state.keyword.trim().length > 0);
        }
      }

      function applyFilters() {
        var kw = state.keyword.trim().toLowerCase();
        var matched = FEATURES.filter(function (feat) {
          if (state.domain !== 'all' && feat.domainId !== state.domain) return false;
          if (state.terminal !== '全部' && feat.terminals.indexOf(state.terminal) === -1) return false;
          if (state.phase !== '全部' && feat.phase !== state.phase) return false;

          if (kw) {
            var dom = domainMap[feat.domainId];
            var haystack = [
              feat.id,
              dom ? dom.name : '',
              feat.subModule,
              feat.name,
              feat.desc,
              feat.scenario,
              feat.opsConfig,
              feat.terminals.join(' '),
              feat.phase,
              feat.techNote
            ].join(' ').toLowerCase();
            if (haystack.indexOf(kw) === -1) return false;
          }
          return true;
        });

        var p1 = 0;
        var p2 = 0;
        var p3 = 0;
        for (var i = 0; i < matched.length; i++) {
          if (matched[i].phase === 'Phase 1 MVP') p1++;
          else if (matched[i].phase === 'Phase 2 深化增长') p2++;
          else p3++;
        }

        if (countEl) countEl.textContent = String(matched.length);
        if (breakdownEl) {
          breakdownEl.textContent = 'Phase 1: ' + p1 + ' · Phase 2: ' + p2 + ' · Phase 3: ' + p3;
        }
        if (listEl) {
          listEl.innerHTML = renderFeatureItems(matched, domainMap);
        }
      }

      function resetAll() {
        state.domain = 'all';
        state.terminal = '全部';
        state.phase = '全部';
        state.keyword = '';
        syncFilterButtons();
        applyFilters();
      }

      containerEl.addEventListener('click', function (evt) {
        var domBtn = evt.target.closest('[data-feat-domain]');
        if (domBtn && containerEl.contains(domBtn)) {
          state.domain = domBtn.getAttribute('data-feat-domain');
          syncFilterButtons();
          applyFilters();
          return;
        }

        var termBtn = evt.target.closest('[data-feat-terminal]');
        if (termBtn && containerEl.contains(termBtn)) {
          state.terminal = termBtn.getAttribute('data-feat-terminal');
          syncFilterButtons();
          applyFilters();
          return;
        }

        var phaseBtn = evt.target.closest('[data-feat-phase]');
        if (phaseBtn && containerEl.contains(phaseBtn)) {
          state.phase = phaseBtn.getAttribute('data-feat-phase');
          syncFilterButtons();
          applyFilters();
          return;
        }

        var hotBtn = evt.target.closest('[data-feat-hot]');
        if (hotBtn && containerEl.contains(hotBtn)) {
          state.keyword = hotBtn.getAttribute('data-feat-hot') || '';
          syncFilterButtons();
          applyFilters();
          return;
        }

        var jumpBtn = evt.target.closest('[data-jump-domain]');
        if (jumpBtn && containerEl.contains(jumpBtn)) {
          state.domain = jumpBtn.getAttribute('data-jump-domain') || 'all';
          state.terminal = '全部';
          state.phase = '全部';
          state.keyword = '';
          syncFilterButtons();
          applyFilters();
          var explorerEl = containerEl.querySelector('#feat-inventory-explorer');
          if (explorerEl && explorerEl.scrollIntoView) {
            explorerEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          return;
        }

        var resetBtn = evt.target.closest('[data-feat-reset]');
        if (resetBtn && containerEl.contains(resetBtn)) {
          resetAll();
          return;
        }

        if (evt.target === searchClear) {
          state.keyword = '';
          syncFilterButtons();
          applyFilters();
          if (searchInput) searchInput.focus();
        }
      });

      if (searchInput) {
        searchInput.addEventListener('input', function () {
          state.keyword = searchInput.value || '';
          if (searchClear) {
            searchClear.classList.toggle('is-visible', state.keyword.trim().length > 0);
          }
          applyFilters();
        });
      }

      // 首次初始化同步汇总计数，避免手写静态数值偏差
      applyFilters();
    }
  };
})();
