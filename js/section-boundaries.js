(function () {
  'use strict';

  window.LJW_MODULES = window.LJW_MODULES || {};

  var STYLE_ID = 'ljw-bnd-styles';

  var IN_OUT_SCOPE = [
    {
      cat: 'trade',
      catLabel: '交易履约',
      domain: '商城订单与库存履约',
      inScope: '线上买茶（经典高碎、礼盒、一周茶饮等）拆单履约、总仓快递池与门店自提池独立扣减、门店扫码核销、售后仅退款/退货退款闭环。',
      outScope: '不做工厂窨制生产排产、原茶拼配原料采购 MRP、多级批发商进销存 ERP 及原材料批次质检流转。',
      reason: '聚焦 C 端零售与门店 O2O 闭环；工厂与总账库存一期由运营人工同步，三期再按需对接外部 ERP。'
    },
    {
      cat: 'trade',
      catLabel: '交易履约',
      domain: '同城配送与快递物流',
      inScope: '总仓对接主流快递单号回传与轨迹查询、LBS 定位推荐最近自提门店（五大道/御品轩）、预留第三方聚合即时配送 API 挂载位。',
      outScope: '绝不自建专送骑手调度系统、骑手端抢单 App 与自研地图实时骑手轨迹监控底座。',
      reason: '茶叶属于标品/礼盒且门店仅 2 家，自建运力 ROI 极低；同城急送直接调用顺丰同城/达达聚合接口即可。'
    },
    {
      cat: 'space',
      catLabel: '门店空间',
      domain: '茶社空间预约与核销',
      inScope: '五大道茶社/御品轩旗舰馆雅间（「直沽厅」「海河阁」「津门轩」）与散座按 2h/3h 时段锁位、定金收退、茶点预选及店员扫码核销。',
      outScope: '不做餐饮级桌台点菜加菜、后厨 KDS 分单出餐打印、实时翻台叫号大屏及包间内扫码呼叫器硬件联动。',
      reason: '老津衛茶社核心是「预约制非遗品茗空间」，不是高频翻台快餐厅，重型点餐系统会严重拖慢一期上线节奏。'
    },
    {
      cat: 'space',
      catLabel: '门店空间',
      domain: '非遗沙龙与体验课',
      inScope: '张津生品鉴会、手工窨花拼配体验课、津味相声茶会、二十四节气雅集的排期发布、最低成团人数校验、自动流团退款与扫码签到。',
      outScope: '不做线上视频录播课程付费点播平台（LMS）、课后作业打卡批改、在线考试及音视频流媒体版权加密。',
      reason: '体验课强调线下闻香拼配与津味面对面交流，线上仅承担票务预约与活动前触达。'
    },
    {
      cat: 'growth',
      catLabel: '营销会员',
      domain: '津卫茶使社交分销',
      inScope: '严格合规的二级分销：一级直推佣金 + 二级团队管理奖、带参太阳码海报、首次点击锁客期、确认收货 T+7 自动结算与退款扣回。',
      outScope: '绝不做三级及以上无限级代理返利、交钱买礼包才给茶使资格的入门门槛、区域代理级差囤货分润。',
      reason: '守住国家《禁止传销条例》与腾讯《微信小程序运营规范》红线，防止小程序遭永久封禁。'
    },
    {
      cat: 'growth',
      catLabel: '营销会员',
      domain: '会员储值与积分账本',
      inScope: '4 级会员体系（初见茶客→津门雅士→窨香知音→津卫茶主）、直营储值本金+赠金账本、实付成长值累计与商城/茶社积分抵现。',
      outScope: '不做可跨品牌商户通用结算、可余额提现套现、或支持用户之间自由转赠储值余额的类金融虚拟资金池。',
      reason: '遵循商务部单用途商业预付卡备案规定，避免触及二清牌照与洗钱套现合规风险。'
    },
    {
      cat: 'growth',
      catLabel: '营销会员',
      domain: '优惠计价与风控引擎',
      inScope: '固定 6 步串行计价管道、单笔限用 1 张优惠券、积分最多抵扣 30%、全单实付最低封底 ¥0.01、新人券手机号防刷校验。',
      outScope: '不做运营可自由勾选任意多张券无限叠加、跨级交叉折上折及允许负金额/零元白嫖的开放式规则树。',
      reason: '把风控死线焊死在底层引擎中，确保任何促销活动误配都不会导致品牌大面积资损。'
    },
    {
      cat: 'eco',
      catLabel: '合规生态',
      domain: '内容传播与直播联动',
      inScope: '非遗拼配故事图文专题、40+配方风味档案、产品溯源卡片关联一键加购、官方微信视频号主页跳转与直播预约挂载。',
      outScope: '不在小程序内自研重型直播推流底座、低延迟连麦互动房、也不开放用户自由发帖/发图的 UGC 茶友社区。',
      reason: '视频号已是微信生态最优直播载体；不自建 UGC 社区可彻底规避《互联网信息服务》内容审核及涉政涉黄风险。'
    },
    {
      cat: 'eco',
      catLabel: '合规生态',
      domain: '门店移动核销与收银',
      inScope: '店员微信小程序轻量化扫码核销工作台（核销自提茶品、雅间预约码、活动签到码）及门店当日核销明细查询。',
      outScope: '不做离线局域网重型收银主机、散茶电子称重秤实时串口读取、多屏收银硬件外设驱动定制开发。',
      reason: '门店通过轻量化移动端 1 秒扫码即可完成闭环，极大降低店员培训与硬件采购成本。'
    },
    {
      cat: 'eco',
      catLabel: '合规生态',
      domain: '私域唤醒与消息触达',
      inScope: '微信官方一次性订阅消息（发货、备货自提、开席提醒、流团退款）及门店/订单页企业微信茶顾问活码顺畅引流。',
      outScope: '不做模拟微信个人号自动加好友/自动群发插件、未授权营销短信轰炸平台及第三方非官方外挂群控接口。',
      reason: '全面拥抱微信官方合规私域链路，保障品牌企微与小程序账号长期安全。'
    }
  ];

  var DOMAIN_BOUNDARIES = [
    {
      id: 'content',
      label: '品牌内容',
      badge: '40+非遗配方 · 文化种草',
      supported: [
        '展示非遗传承人张津生「茉莉花茶拼配技艺」专题、2018达沃斯用茶/「天津礼物」/奥凯航空/棉3「棉.tea」背书长页。',
        '支持 40+ 经典拼配配方风味档案卡（干茶、汤色、花香浓度、杀口度四维可视化），并在文案中嵌入茶品直达购买卡片。',
        '支持绑定老津衛官方微信视频号组件：首页展示直播状态胶囊，点击直接唤起视频号直播间或短视频动态。',
        '支持精选官方茶评与人工后台审核后置顶的优质买家秀展示。'
      ],
      hardLimits: [
        '严禁商品详情及故事专栏出现医疗/保健功效宣称（如「降三高」「抗癌」「助眠治病」等违反《广告法》词汇）。',
        '不支持前端用户自由发布图文帖子、弹幕或未经审核实时上墙的 UGC 评论区（不申请社交社区类目）。',
        '小程序内不嵌套自定义第三方 H5 外链跳转外部电商平台，且禁止视频自动带声强制全屏播放。'
      ],
      fallbacks: [
        '视频号未开播或接口异常时，首页直播悬浮胶囊自动降级隐藏，不露出空白占位框。',
        '富文本内容统一经过后端白名单 XSS 过滤与敏感词库机审，命中违禁词禁止保存发布。',
        '图文加载失败提供品牌宣纸底纹占位与本地默认茶脉图谱文字摘要。'
      ],
      opsNote: '给运营的话：品牌文化页不是静态说明书，每篇故事结尾都自带「同款好茶卡片」，读完非遗拼配直接顺手下单，但文案里千万别写治病养生疗效。',
      techNote: '技术实现：内容块采用结构化 JSON Schema + 富文本安全子集（禁止 script/iframe），关联 SKU 实时读取商品中心价格与上架状态，避免图文与库存脱节。'
    },
    {
      id: 'mall',
      label: '茶坊售卖',
      badge: '双仓隔离 · 15分钟锁库存',
      supported: [
        '支持「快递寄递（总仓直发）」与「到店自提（五大道茶社/御品轩旗舰馆）」双履约模式，在结算页清晰区分。',
        '支持全系产品线销售：经典口粮（传统高碎/满天星高碎/香片）、礼赠（上合礼叙·津门香针/直沽香针）、便携创新（一周茶饮/茉莉云芽/茉莉红茶）及联名文创（棉.tea）。',
        '支持预售商品设置预计发货日期（如节前定制礼盒批次），商品详情页明确展示发货倒计时与预期时效。',
        '支持多规格包装选择（如 200g 简装、250g 铁罐装、礼盒手提袋选配）及订单拆单/按包裹追踪物流。'
      ],
      hardLimits: [
        '总仓快递库存池与各门店自提库存池严格物理隔离配置，严禁系统自动跨池串货扣减（防门店现场无货可提）。',
        '用户提交订单后预占对应仓库存 15 分钟；超时未支付自动关闭订单并秒级释放库存回原池。',
        '单笔订单同一 SKU 常规限购 99 件；高碎特惠体验装/新人专享装可按「同账号/同手机号 7 天限购 1~2 件」风控锁死。',
        '订单支付后若总仓已打单出库，不支持线上直接修改收货地址或改快递为自提（需走拦截或退货重拍）。'
      ],
      fallbacks: [
        '极端高并发抢购（如新茶礼盒首发）采用库存原子扣减：若扣减失败立即友好提示「当前茶品已售罄或被他人锁单，15分钟后若有未支付释放可再试」。',
        '门店自提订单若顾客超过 7 天未到店核销，第 5 天发送一次服务提醒，超期未取由店长核实后发起后台协商退款释放门店货架占压。',
        '顾客到店想临时更换自提茶品，严禁口头私换：通过「原单未核销极速原路退 + 现场扫码重拍现货」确保账实 100% 吻合。'
      ],
      opsNote: '给运营的话：总仓的货和五大道/御品轩店里的货在后台是分开填库存的！切记店里剩几罐就在门店池填几罐，千万别把总仓数字填进门店里。',
      techNote: '技术实现：基于 Redis DECRBY 预占令牌 + 延迟队列（15min TTL 关单回滚）+ 数据库乐观锁版本号校验，确保零超卖、不串仓。'
    },
    {
      id: 'teahouse',
      label: '茶社预约',
      badge: '整间时段锁 · 爽约信用风控',
      supported: [
        '覆盖「老津卫五大道茶社」与「御品轩旗舰馆」两店空间预订，支持未来 7 日时段实时可视化选期。',
        '雅间（「直沽厅」4-6人、「海河阁」6-8人、「津门轩」8-10人）按固定 2 小时或 3 小时整间包场时段预订，展示可抵扣茶资的定金金额。',
        '「非遗品茗散座（2人位）」支持按固定 2 小时时段预订，支持预选门店基础茶席或增值服务（茶点拼盘 +¥58、非遗拼配讲解 +¥88）。',
        '支付预约定金后生成唯一 6 位核销码 + 动态二维码，到店由茶艺师扫码核销，定金直接抵扣到店茶资消费。'
      ],
      hardLimits: [
        '雅间仅支持「整间按固定时段」整租预订，不支持多人拼桌选座、不支持按具体桌号/靠窗座位细粒度选座，也不支持用户自定义任意半小时跨度。',
        '退改规则硬性锁定：预约开场前 2 小时（含）外自助取消，100% 原路全额退还定金；开场前 2 小时内取消，系统自动扣除 50% 定金作为空房留位损耗。',
        '核销超时限制：预约开场后超时 30 分钟仍未到店核销，系统自动释放该席位/雅间供门店现场接待，定金不予退还，并记 1 次爽约。',
        '连续或累计近 30 天内爽约达 3 次，自动触发风控冻结该账号「线上约座资格」7 天。'
      ],
      fallbacks: [
        '开场前 2 小时向用户发送一次性订阅消息「品茗临期提醒」（含门店导航与一键致电茶社按钮）。',
        '遇不可抗力（如暴雨停水、雅间设施临时维修）店长可在后台发起【门店原因全额免责退改】并自动补发茶社无门槛抵扣券安抚。',
        '老茶客确遇堵车提前致电说明，店长凭核实记录在门店工作台使用月度额度【特批延时留位/后台顺延改期】，留痕审计。'
      ],
      opsNote: '给运营的话：雅间卖的是「整段时间」，不搞散客拼桌！2小时内退订扣一半定金、迟到半小时自动放位，既防恶意占房又保证茶艺师能安心提前备水备茶。',
      techNote: '技术实现：以「store_id + room_id + date + slot_index」构建数据库联合唯一约束防并发撞单，结合定时扫表任务处理开场 +30min 自动超时释放与信用分扣减。'
    },
    {
      id: 'activity',
      label: '活动预约',
      badge: '成团校验 · 自动流团退费',
      supported: [
        '支持 4 大核心活动 IP 运营：非遗拼配品鉴会、手工窨花拼配体验课、津味相声茶会、二十四节气茉莉雅集。',
        '每场活动支持独立配置：总名额上限、最低开班成团人数（如满 6 人开课）、活动场地（五大道/御品轩）、主讲人（如张津生传承人专场）。',
        '支持设置参与门槛：全员公开报名、或限定会员等级（如「Lv.2 津门雅士及以上专享」/「Lv.4 津卫茶主特邀免单」）。',
        '支持一人最多为同行亲友代报 2~4 个名额，支付/占席后生成独立「活动签到二维码」，现场扫一码完成入场签核。'
      ],
      hardLimits: [
        '最低成团流团机制：距活动开场前 24 小时若有效报名人数未达最低成团门槛，系统自动判定「流团」，禁止继续强行扣款开场。',
        '一旦活动现场已完成扫码签到核销，该订单状态变为「已履约」，严禁用户在线申请任何理由的退款。',
        '活动名额一经锁定，在开场前 24 小时内不支持线上自助无损取消（避免临开场退票导致场地原料浪费与成团人数跌破红线）。',
        '免费特邀类活动每人每场限占 1 席，且如爽约不到场同样计入门店活动信用记录，限制下期热门场次报名优先级。'
      ],
      fallbacks: [
        '触发自动流团时：系统 5 分钟内向所有已缴费用户发起微信支付原路全额退款，并推送《流团通知与致歉礼券》订阅消息（如赠一张 15 元商城无门槛茶券）。',
        '若差 1~2 人成团但品牌方决定正常开班，运营必须在距开场 >24 小时的窗口期前，于后台点击【下调最低成团数 / 人工确认成团】以拦截自动流团任务。',
        '活动因故改期由运营统一操作场地时间顺延，系统自动弹窗通知用户选择「接受改期」或「一键全额退票」。'
      ],
      opsNote: '给运营的话：体验课最怕「来了俩人老师空讲赔本」，开课前24小时凑不齐人系统自动帮咱退钱解围；要是您想凑够线下客人照样开课，记得提前一天在后台点「确认成团」！',
      techNote: '技术实现：Cron/延迟任务在 start_time - 24h 节点校验 paid_count >= min_group_size，未达标即原子更新场次为 CANCELLED 并异步驱动批量退款队列（幂等防重退）。'
    },
    {
      id: 'member',
      label: '会员体系',
      badge: '4级成长 · 实付计值防刷',
      supported: [
        '4 级会员成长架构：Lv.1 初见茶客（0 成长值）→ Lv.2 津门雅士（500）→ Lv.3 窨香知音（2000）→ Lv.4 津卫茶主（6000）。',
        '支持权益自动兑现：等级专属商品折扣（Lv.2 95折 / Lv.3 92折 / Lv.4 88折）、生日月双倍积分、每月包邮券、新品优先购与茶社约座优惠。',
        '支持品牌直营电子储值卡多档位充值（如充 ¥500 赠 ¥60、充 ¥1000 赠 ¥150+雅间抵扣券），微信端展示主本金与赠金分账明细。',
        '支持全渠道消费积分获取（¥1 实付 = 1 积分，按等级倍率加成）及积分商城小额茶品兑换 / 下单抵现。'
      ],
      hardLimits: [
        '核心铁律——充值不计成长值：会员在储值充值瞬间严禁发放成长值与升级；仅在实际使用储值余额/微信支付买茶、喝茶核销消费时，按实付消耗本金计入成长值，杜绝「充完升级撸礼品再退卡」套利。',
        '退款同步扣回铁律：订单发生全额或部分退款时，系统强制扣回该订单产出的对应成长值与积分（若发生降级自动触发等级回落）。',
        '若订单产出的积分已被用户消耗导致积分余额不足扣回，系统记录「负积分账户」并在其后续消费赚取时优先冲抵，或按 100 积分 = ¥1 从应退现金中据实扣除。',
        '储值卡余额严禁直接提现、严禁用户间私下划转、单账户储值余额上限依法不超过 ¥5,000（记名制）。'
      ],
      fallbacks: [
        '储值退卡诉求处理：严格核算「总实付充值本金 - 累计已消耗正价/本金折算额」，退还剩余本金（赠金及未用赠券全部回收作废），经财务复核原路退回支付渠道。',
        '老茶客线下零散消费漏积分时，支持店长凭 48 小时内有效核销/收银单据在后台提交【有限额度手工补录】，全过程写入操作审计日志。',
        '会员等级每年做一次保级核算时，若年度成长值略差（如差 10% 以内），系统支持配置「90 天宽限保级过渡期」保持体验温度。'
      ],
      opsNote: '给运营的话：充钱的那一刻不给升级，等客人真正用储值买走茶叶喝进嘴里才算成长值——这条死规矩帮咱彻底堵死「先充钱升顶级领完生日礼再退卡」的漏洞！',
      techNote: '技术实现：采用复式记账思想设计 `member_ledger`（区分 principal 实付本金与 bonus 赠金，消费按充赠比例分摊扣减），成长值/积分变更事件全量绑定 order_id 幂等触发。'
    },
    {
      id: 'promo',
      label: '优惠体系',
      badge: '6步死序 · ¥0.01封底线',
      supported: [
        '支持主流高转化营销工具：新人礼券（满99减20）、全场/品类满减券（满299减50）、单品折扣券（直沽香针88折）、免邮券、茶社定金抵扣券。',
        '支持单品限时秒杀（如新品尝鲜价）、节气拼团特惠及满额包邮阶梯配置（如满 ¥128 包邮）。',
        '支持积分下单直接抵扣现金（100 积分 = ¥1），结账页自动推荐「当前最优省钱组合」。',
        '计价引擎对外暴露统一「价格试算接口」，保证商详预览价、购物车预估价、结算确认页、最终微信支付拉起价 4 处 100% 一致。'
      ],
      hardLimits: [
        '计价优先级硬编码不可越权改序：① 限时活动价（秒杀/拼团） → ② 会员等级折扣 → ③ 优惠券（满减/折扣券） → ④ 积分抵扣 → ⑤ 免邮券 → ⑥ 实付/储值扣款。',
        '单笔订单整单最低实付封底线为 ¥0.01（防止多端组合叠加漏洞导致零元购资损及微信支付 ¥0 调起异常）。',
        '单笔订单积分抵扣金额上限严格限制为「券后商品实付金额的 30%」，绝不允许全额积分白拿。',
        '同一笔订单严禁同时使用「满减券」与「商品折扣券」，每次下单最多使用 1 张商品优惠券 + 1 张免邮券。'
      ],
      fallbacks: [
        '若运营不慎配置了过低门槛大额券引发异常领用，后台提供「紧急停领 + 未核销批次一键作废」熔断按钮，已在购物车未支付的立即重算拦截。',
        '一旦订单部分商品发起售后退款，优惠券均摊金额按各商品券前应付占比精准拆分退回对应实付金额，已使用的单张优惠券在部分退时不予返还（仅全单取消/全额退未发货时返还）。',
        '积分抵扣计算出现小数点分位余数时，统一采用向下取整（Floor）规则保留到分，保证商户侧不额外吃亏。'
      ],
      opsNote: '给运营的话：不用担心手滑配错活动亏本！系统把算账顺序写死了：先看特价，再算会员折，然后减券，最多再用积分抵30%，最后怎么着也得收至少1分钱。',
      techNote: '技术实现：PricingPipeline 责任链模式（纯函数无副作用），所有金额单位统一采用「整数分（int64）」，彻底杜绝 JavaScript/浮点数精度误差（如 0.1+0.2 问题）。'
    },
    {
      id: 'dist',
      label: '分销返佣',
      badge: '合规二级 · T+7清结算',
      supported: [
        '建立「津卫茶使」社交分享机制：严格执行一级直推佣金（如 10%~15% 按茶品设置）+ 二级团队管理奖（如 3%），共两级激励。',
        '支持自动生成含茶使专属参数太阳码的品牌/单品推广海报（带张津生非遗背书与茶叶卖点），支持好友微信聊天卡片转发。',
        '支持后台按单个 SKU 精准设置佣金比例，或针对引流款/特价高碎单独设定「不参与分销（0% 佣金）」。',
        '支持茶使个人工作台实时查看「累计赚得」「待结算（7天锁定期）」「可提现余额」及「我的茶友」锁客清单。'
      ],
      hardLimits: [
        '合规红线：绝对禁止第三级及更深层级返佣；绝对禁止设置「花 ¥399 买茶使大礼包才能获得推广资格」的付费门槛，必须实行免费注册申请或无捆绑历史消费达标制。',
        '关系绑定机制：采用「首次点击分享链接/太阳码锁客 + 保护期（默认 30 天或可配永久保护）」，保护期内不得被其他茶使抢绑覆盖；自买不返或严控自买自佣刷单（默认关闭自推自买返佣，防变相全员打折）。',
        '结算解冻硬周期（T+7）：佣金必须在买家确认收货（或系统超时自动签收）并完整度过 7 天无理由售后期后，才由「待结算」转入「可提现」。',
        '佣金核算基数仅包含客户实际支付金额（微信实付 + 储值实付本金部分），运费、优惠券减免、积分抵现、储值赠金部分一律不计佣。'
      ],
      fallbacks: [
        '买家在 T+7 保护期内发起任何金额的退款/退货，系统即时同步等比例（或全额）扣回茶使的「待结算佣金」并推送变更明细，严防套佣流失。',
        '单笔提现设置最小起提门槛（如满 ¥10 可提）与单日最高提现次数（每日 1 次），大额异常提现触发运营后台人工审核开关。',
        '若发现茶使在外部渠道发布虚假「躺赚/日入过千」涉传销违禁宣传，后台支持一键【冻结茶使推广权限与提现】并取消其佣金资格。'
      ],
      opsNote: '给运营的话：茶使一定要「免费就能申请」或「喝够几斤茶自动升级」，千万不能卖入门大礼包！客户退货系统会自动把待发佣金扣回来，咱绝对不白白亏佣金。',
      techNote: '技术实现：分销关系链树表限制 depth <= 2 防环校验；结算账务采用延迟解冻事件驱动状态机（PENDING_RECEIPT → FROZEN_7D → SETTLED / CLAWBACK），对接微信「商家转账到零钱」或电商收付通分账。'
    }
  ];

  var MATRIX_ITEMS = [
    { id: 'vip', short: '会员折扣', name: '会员等级折扣', desc: 'Lv.2(95折) / Lv.3(92折) / Lv.4(88折)' },
    { id: 'fullcut', short: '满减券', name: '全场/品类满减券', desc: '如 新人满99减20、满299减50' },
    { id: 'itemdisc', short: '商品折扣券', name: '单品/指定折扣券', desc: '如 直沽香针专享88折券' },
    { id: 'seckill', short: '秒杀/拼团', name: '单品秒杀/拼团价', desc: '限时直降一口价或两人成团价' },
    { id: 'freepost', short: '免邮券', name: '运费免邮券', desc: '未达包邮门槛时抵扣快递运费' },
    { id: 'points', short: '积分抵现', name: '积分抵扣现金', desc: '100积分=¥1，最高抵扣30%' },
    { id: 'stored', short: '储值支付', name: '储值卡余额支付', desc: '使用品牌充赠余额结账' },
    { id: 'comm', short: '分销基数', name: '津卫茶使佣金基数', desc: '决定这笔优惠后钱算不算入返佣' }
  ];

  // Key: sorted pair or row_col lookup. 'D'=Diagonal, 'Y'=叠加, 'N'=互斥, 'C'=条件叠加
  var MATRIX_DATA = {
    'vip_vip': { s: 'D', txt: '同项对比', detail: '会员仅按当前最高生效等级享受唯一对应折扣（例如 Lv.4 仅享 88 折，不会同时叠 Lv.3）。' },
    'vip_fullcut': { s: 'Y', txt: '可叠加', detail: '✅ 会员折后金额若仍满足满减券门槛（如折后≥¥299），可继续叠加满减券抵扣，礼遇感极强。' },
    'vip_itemdisc': { s: 'C', txt: '条件叠加', detail: '⚠️ 规则限定：若折扣券后台勾选「可折上折」则支持叠加；但默认普通折扣券与会员折扣「取最优互斥」（避免 88折×88折 击穿毛利）。' },
    'vip_seckill': { s: 'N', txt: '严格互斥', detail: '❌ 限时秒杀、节气拼团、新人一元试饮等特价一口价商品，一律不叠加会员等级折扣，按活动价直付。' },
    'vip_freepost': { s: 'Y', txt: '可叠加', detail: '✅ 会员等级折扣计算在商品价上，免邮券计算在快递运费上，二者完全可叠加（Lv.3/Lv.4 还自带月度免邮券）。' },
    'vip_points': { s: 'Y', txt: '可叠加', detail: '✅ 享受完会员折扣后，剩余商品应付金额仍支持使用积分抵扣（不超过券后商品应付金额的 30%）。' },
    'vip_stored': { s: 'Y', txt: '可叠加', detail: '✅ 会员折扣仅决定应付总额，最终结账完全支持使用品牌储值卡余额扣款，且消费实付本金部分正常累计成长值。' },
    'vip_comm': { s: 'C', txt: '折后计佣', detail: '⚠️ 津卫茶使佣金严格以「会员折后实际成交净额」为计算基数，绝不按原价虚高计佣。' },

    'fullcut_fullcut': { s: 'N', txt: '互斥(限1张)', detail: '❌ 单笔订单最多只能选择使用 1 张商品优惠券，两张满减券不可叠加拼凑使用。' },
    'fullcut_itemdisc': { s: 'N', txt: '严格互斥', detail: '❌ 「满减券」与「商品折扣券」同属订单主优惠券通道，系统强制二选一互斥（自动默认帮用户选省钱最多的那张）。' },
    'fullcut_seckill': { s: 'N', txt: '严格互斥', detail: '❌ 购物车若包含限时秒杀/拼团特价商品，特价商品金额不计入满减券的凑单门槛基数，且不参与满减分摊。' },
    'fullcut_freepost': { s: 'Y', txt: '可叠加', detail: '✅ 满减券减商品费，免邮券减快递费，双通道并行可同时使用（总计 1 张商品券 + 1 张免邮券）。' },
    'fullcut_points': { s: 'Y', txt: '可叠加', detail: '✅ 先扣减满减券，再用满减后的余额乘以 30% 计算本单积分最高可抵现上限，同时封底实付 ≥ ¥0.01。' },
    'fullcut_stored': { s: 'Y', txt: '可叠加', detail: '✅ 用完满减券后的应付尾款，可自由选择微信支付或品牌储值卡余额支付。' },
    'fullcut_comm': { s: 'C', txt: '减后计佣', detail: '⚠️ 满减券减免的补贴金额由品牌承担，不计入分销佣金基数；佣金仅按减券后实付金额核算。' },

    'itemdisc_itemdisc': { s: 'N', txt: '互斥(限1张)', detail: '❌ 单笔订单限用 1 张商品折扣券，不支持多张折扣券连环打折。' },
    'itemdisc_seckill': { s: 'N', txt: '严格互斥', detail: '❌ 限时秒杀/拼团一口价商品不可再叠用商品折扣券，防止双重折扣导致低价击穿成本。' },
    'itemdisc_freepost': { s: 'Y', txt: '可叠加', detail: '✅ 商品折扣券与免邮券互不冲突，若折后未达包邮线仍可用免邮券免运费。' },
    'itemdisc_points': { s: 'Y', txt: '可叠加', detail: '✅ 商品折扣券扣减完成后，可在折后余额基础上继续用积分抵扣最多 30%。' },
    'itemdisc_stored': { s: 'Y', txt: '可叠加', detail: '✅ 使用折扣券后的净额支持储值余额付款，支付瞬间按实付本金比例发放成长值。' },
    'itemdisc_comm': { s: 'C', txt: '折后计佣', detail: '⚠️ 仅以应用商品折扣券之后的实际成交金额作为津卫茶使佣金计算基准。' },

    'seckill_seckill': { s: 'C', txt: '按品独立', detail: '⚠️ 不同秒杀商品可同一购物车结算，但单款秒杀品严禁突破活动单人限购件数（如限购 2 件）。' },
    'seckill_freepost': { s: 'C', txt: '条件叠加', detail: '⚠️ 常规秒杀/拼团品若后台未勾「禁用免邮券」，可使用免邮券；但「1元试饮/9.9元引流装」默认强制不包邮且禁用免邮券（或独立配置运费）。' },
    'seckill_points': { s: 'N', txt: '严格互斥', detail: '❌ 秒杀及拼团特惠价已属底价促销，默认禁止再用积分抵现（保留纯低价锁客简洁体验）。' },
    'seckill_stored': { s: 'Y', txt: '可叠加', detail: '✅ 抢购秒杀品和拼团下单支持储值卡余额快捷扣款，提升抢购支付成功率。' },
    'seckill_comm': { s: 'N', txt: '不计佣金', detail: '❌ 秒杀引流品与拼团低毛利商品默认不参与津卫茶使分销返佣（或由后台特批极低固定引流赏金），默认不计佣。' },

    'freepost_freepost': { s: 'N', txt: '互斥(限1张)', detail: '❌ 单笔订单最多减免一次运费，不可叠加使用多张免邮券折现。' },
    'freepost_points': { s: 'Y', txt: '可叠加', detail: '✅ 商品部分用积分抵现后，若实付下降导致原本包邮变成不包邮，仍可使用免邮券免除快递费（但积分本身不可用于直接抵扣运费）。' },
    'freepost_stored': { s: 'Y', txt: '可叠加', detail: '✅ 免邮券抵扣运费后，剩余商品费正常用储值支付。' },
    'freepost_comm': { s: 'N', txt: '运费不计佣', detail: '❌ 快递运费及免邮券补贴金额均不进入分销佣金计算基数，分销只激励商品本身销售。' },

    'points_points': { s: 'D', txt: '单账户限30%', detail: '单笔订单积分最多抵扣券后应付金额的 30%，且封底实付不少于 ¥0.01。' },
    'points_stored': { s: 'Y', txt: '可叠加', detail: '✅ 积分抵扣掉最多 30% 货款后，剩余 70%+ 实付尾款可用储值卡余额直接支付。' },
    'points_comm': { s: 'N', txt: '抵现不计佣', detail: '❌ 积分抵现属于平台既有负债兑付，该部分折算金额不计入茶使佣金基数（只算实际支付部分）。' },

    'stored_stored': { s: 'D', txt: '本赠混合扣', detail: '使用储值卡结账时，系统按该账户「实付本金总额 : 赠金总额」比例同步扣减本金与赠金。' },
    'stored_comm': { s: 'C', txt: '本金计佣', detail: '⚠️ 若客户使用储值支付：按消耗的「储值实付本金」计算分销佣金，充卡赠送的「赠金消耗部分」不计佣金，精准控本！' },

    'comm_comm': { s: 'D', txt: '基数公式', detail: '佣金基数 = 微信现金实付（不含运费）+ 消耗的储值实付本金；受 T+7 售后期冻结保护。' }
  };

  var COMPLIANCE_PILLARS = [
    {
      code: '红线 01',
      title: '微信类目与食品经营资质合规',
      level: 'crimson',
      summary: '茶品售卖与茶社预约双业务线必须与小程序主体资质严丝合缝匹配，杜绝未授权经营或夸大医疗宣称。',
      items: [
        '微信小程序须同时申请「商家自营-食品饮料」与「餐饮服务-茶馆/饮品店」双类目。',
        '上传主体名下有效的《食品经营许可证》或《仅销售预包装食品备案凭证》；五大道茶社、御品轩旗舰馆若为不同工商主体，须补充总分店授权函及各自门店证照。',
        '所有茶叶详情页清晰公示生产许可证号（SC）、配料表、净含量、保质期与产地信息，内容词库拦截「治病」「降血压」「抗癌」等违禁疗效词。'
      ]
    },
    {
      code: '红线 02',
      title: '单用途商业预付卡储值备案合规',
      level: 'gold',
      summary: '老津衛在线储值（如充500送60）属于单用途商业预付卡范畴，必须遵守商务部管理办法资金边界。',
      items: [
        '严格闭环在「天津老津衛直营体系」内使用，绝不向外部商户/联名第三方开放通用资金池结算。',
        '单卡最高充值与账户沉淀余额封顶：记名电子储值卡严格 ≤ ¥5,000（绝不开设无限额万元大额卡）。',
        '前端显著公示《老津衛会员储值服务协议》：明确余额不可提现、不可透支、不可转赠他人，退卡按剩余实付本金原路退回且回收赠金与对应权益。'
      ]
    },
    {
      code: '红线 03',
      title: '二级分销与腾讯防封号铁律',
      level: 'crimson',
      summary: '《微信小程序运营规范》对多级分销零容忍，必须从产品机制与前端文案双维守死边界。',
      items: [
        '奖励层级死守「2 级上限」（一级直推 + 二级团队管理奖），数据库结构及接口层拒绝第三级裂变关系及无限代极差奖金。',
        '严禁「付费成为津卫茶使」或「购买 ¥299 专属茶礼包解锁分销资格」；必须实行零门槛免费申请或历史纯消费无捆绑达标升级。',
        '文案合规自查：小程序所有界面、海报、分享卡片严禁出现「躺赚」「暴富」「代理商」「多级分销」「拉人头」字样，统一使用「津卫茶使」「分享好茶赚茶资」。'
      ]
    },
    {
      code: '红线 04',
      title: '订阅消息一次性授权触达边界',
      level: 'jade',
      summary: '微信严厉打击无节制模板消息骚扰，所有主动触达必须走合规「一次性订阅消息」场景触发。',
      items: [
        '仅在关键交互节点（点击「立即支付」「确认预约雅间」「确认报名活动」）顺滑唤起微信授权弹框，禁止页面一打开无故弹出授权。',
        '严格限制在强服务履约场景：快递发货通知、门店自提备货完成通知、茶社开席前 2 小时提醒、活动流团退款通知、高碎周期到期前授权关怀提醒。',
        '严禁利用服务通知模板字段夹带纯促销广告文案或高频群发优惠券轰炸，否则将面临接口封禁。'
      ]
    },
    {
      code: '红线 05',
      title: '《隐私保护指引》与最小权限采集规范',
      level: 'ink',
      summary: '严格落实微信官方最新隐私授权弹窗标准，坚持「先浏览后授权、用时再申请」最小化原则。',
      items: [
        '小程序冷启动进入首页、浏览非遗故事与商品列表时，**绝对不强制弹窗**要求登录、获取手机号或获取头像昵称，确保游客态完整浏览体验。',
        '仅在点击「预约选店需按距离排序」时申请一次地理位置授权；仅在点击「下单结算 / 一键入会 / 核销领券」时触发手机号快捷授权与《老津衛小程序隐私保护指引》同意确认。',
        '「我的 → 设置」内置隐私协议随时查阅入口及「授权撤回与账号注销」自助申请入口，保障用户隐私合规闭环。'
      ]
    }
  ];

  var ROADMAP_PHASES = [
    {
      phase: 'Phase 1 · MVP 一期筑基上线',
      timeline: '预计 4 ~ 6 周',
      goal: '跑通核心卖茶、茶社约座、活动核销与会员储值 O2O 闭环',
      badgeClass: 'ljw-badge--crimson',
      included: [
        '品牌非遗首页（张津生拼配技艺、达沃斯/天津礼物专栏、热销茶榜）',
        '茶坊全渠道商城（总仓快递 + 五大道/御品轩自提独立库存池、15分钟锁库存）',
        '茶社空间预约（雅间整间 2h/3h 锁位、定金收退规则、超时30分释放）',
        '非遗活动预约（品鉴会/拼配课报名、最低成团 24h 自动流团退款）',
        '会员 4 级体系 + 直营储值卡（消费实付计成长值）+ 基础积分兑换',
        '确定性计价引擎（6步顺序、满减/折扣/免邮券、¥0.01封底）',
        '门店轻量扫码核销工作台（自提/雅间/活动三合一核销）'
      ],
      deferred: '一期暂缓上线：津卫茶使二级分销裂变、茶使推广海报中心、自动化高碎 30 天周期唤醒引擎、企业线上批量开票与外部 ERP 对接。'
    },
    {
      phase: 'Phase 2 · 深化运营与社交裂变',
      timeline: '一期稳定后 + 4 周',
      goal: '激活老茶客社交带货、深化门店淡季引流与高碎口粮复购',
      badgeClass: 'ljw-badge--jade',
      included: [
        '上线「津卫茶使」合规二级分销体系、专属带参太阳码海报生成与素材中心',
        'T+7 自动佣金清结算中心 + 微信商家转账到零钱 + 退款佣金自动扣回',
        '「满天星高碎」30天消费周期模型与节气/沉睡会员订阅消息自动定向唤醒',
        '茶社雅间增值茶点/非遗讲解加购包 + 爽约 3 次冻结 7 天自动信用分风控',
        '视频号官方主页打通与直播挂载商品池、精细化人群标签（口粮党/送礼客）弹窗发券',
        '运营日常 KPI 驾驶舱看板（核销率、复购率、上座率、补贴占比日报）'
      ],
      deferred: '二期仍暂缓：外部全链路进销存 ERP 双向实时打通、企业集采线上电子签章合同及多端硬件收银秤直连。'
    },
    {
      phase: 'Phase 3 · 全域数智生态拓展',
      timeline: '中长期持续演进',
      goal: '打通 B 端企业礼品大单、企业微信导购深度赋能与仓库系统互联',
      badgeClass: 'ljw-badge--gold',
      included: [
        '企业团购定制频道（「上合礼叙·津门香针」批量阶梯报价、线上自动开具电子普票/专票）',
        '对接外部进销存 ERP / WMS 仓储系统，实现总仓大货库存准实时双向同步与自动电子面单打印',
        '企业微信侧边栏集成：茶顾问在聊天窗侧边直接查看客人的会员等级、喝茶偏好与 40+ 拼配推荐建议',
        '接入第三方同城聚合即时配送（顺丰同城/达达），实现五大道周边 5 公里 1 小时闪送到桌',
        '探索基于张津生 40+ 非遗配方知识库的轻量「AI 问茶选茶助手」'
      ],
      deferred: '长期禁区保持不变：永久不做三级以上分销、永久不做跨商户通用金融资金池、永久不做重型餐厨 KDS 与自由 UGC 社区。'
    }
  ];

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.bnd-root { display: flex; flex-direction: column; gap: 28px; }',
      '.bnd-block { scroll-margin-top: 84px; }',
      '.bnd-block-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 16px; border-bottom: 1px solid var(--border-subtle, #E4DFD3); padding-bottom: 10px; }',
      '.bnd-block-title { margin: 0; font-size: 1.25rem; font-weight: 700; color: var(--bg-ink, #192E28); display: flex; align-items: center; gap: 10px; }',
      '.bnd-block-num { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 6px; background: var(--bg-ink, #192E28); color: #F7F4EC; font-size: 0.85rem; font-weight: 700; flex-shrink: 0; }',
      '.bnd-block-desc { margin: 0; font-size: 0.9rem; color: var(--ink-secondary, #52615A); }',
      '.bnd-filter-bar { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }',
      '.bnd-filter-btn { padding: 6px 14px; border-radius: 999px; border: 1px solid var(--border-subtle, #E4DFD3); background: var(--bg-card, #FFFFFF); color: var(--ink-secondary, #52615A); font-size: 0.85rem; cursor: pointer; transition: all 0.18s ease; }',
      '.bnd-filter-btn:hover { border-color: var(--accent-jade, #2E6B56); color: var(--bg-ink, #192E28); }',
      '.bnd-filter-btn.is-active { background: var(--bg-ink, #192E28); color: #FFFFFF; border-color: var(--bg-ink, #192E28); font-weight: 600; }',
      '.bnd-table-wrap { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; border-radius: 10px; border: 1px solid var(--border-subtle, #E4DFD3); background: var(--bg-card, #FFFFFF); }',
      '.bnd-scope-table { width: 100%; min-width: 780px; border-collapse: collapse; text-align: left; font-size: 0.88rem; }',
      '.bnd-scope-table th { background: #F2EEE4; color: var(--bg-ink, #192E28); font-weight: 700; padding: 12px 14px; border-bottom: 2px solid var(--border-subtle, #E4DFD3); }',
      '.bnd-scope-table td { padding: 12px 14px; border-bottom: 1px solid var(--border-subtle, #E4DFD3); vertical-align: top; line-height: 1.55; }',
      '.bnd-scope-table tr:last-child td { border-bottom: none; }',
      '.bnd-scope-table tr:hover td { background: #FAF8F2; }',
      '.bnd-scope-in { color: #1F4E3D; background: rgba(46, 107, 86, 0.04); }',
      '.bnd-scope-out { color: #8A2C22; background: rgba(168, 59, 46, 0.04); }',
      '.bnd-tag-in { display: inline-block; font-size: 0.75rem; font-weight: 700; color: #2E6B56; background: #EDF3EE; padding: 2px 7px; border-radius: 4px; margin-bottom: 4px; }',
      '.bnd-tag-out { display: inline-block; font-size: 0.75rem; font-weight: 700; color: #A83B2E; background: #FCF0EE; padding: 2px 7px; border-radius: 4px; margin-bottom: 4px; }',
      /* Domain Tabs */
      '.bnd-domain-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }',
      '.bnd-domain-tab { padding: 9px 15px; border-radius: 8px; border: 1px solid var(--border-subtle, #E4DFD3); background: var(--bg-card, #FFFFFF); color: var(--ink-primary, #1F2925); font-size: 0.9rem; font-weight: 600; cursor: pointer; transition: all 0.18s ease; display: inline-flex; align-items: center; gap: 6px; }',
      '.bnd-domain-tab:hover { border-color: var(--accent-gold, #B68F4C); background: var(--accent-gold-soft, #FBF5E8); }',
      '.bnd-domain-tab.is-active { background: var(--accent-jade, #2E6B56); color: #FFFFFF; border-color: var(--accent-jade, #2E6B56); box-shadow: 0 3px 10px rgba(46, 107, 86, 0.18); }',
      '.bnd-domain-panel { background: var(--bg-card, #FFFFFF); border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 12px; padding: 20px; }',
      '.bnd-domain-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px dashed var(--border-subtle, #E4DFD3); }',
      '.bnd-domain-header h4 { margin: 0; font-size: 1.15rem; color: var(--bg-ink, #192E28); }',
      '.bnd-domain-cols { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }',
      '.bnd-col-box { border-radius: 10px; padding: 14px 16px; border: 1px solid var(--border-subtle, #E4DFD3); }',
      '.bnd-col-box--support { background: #F5FAF6; border-color: #CFE3D5; }',
      '.bnd-col-box--limit { background: #FDF6F5; border-color: #F0CFCB; }',
      '.bnd-col-box--fallback { background: #FCF9F0; border-color: #EADCB8; }',
      '.bnd-col-title { margin: 0 0 10px 0; font-size: 0.94rem; font-weight: 700; display: flex; align-items: center; gap: 6px; }',
      '.bnd-col-box--support .bnd-col-title { color: #215946; }',
      '.bnd-col-box--limit .bnd-col-title { color: #A83B2E; }',
      '.bnd-col-box--fallback .bnd-col-title { color: #946D28; }',
      '.bnd-bullet-list { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 8px; font-size: 0.86rem; line-height: 1.55; color: var(--ink-primary, #1F2925); }',
      '.bnd-notes-row { display: grid; grid-template-columns: 1fr; gap: 10px; margin-top: 16px; }',
      /* Matrix & Pricing Pipeline */
      '.bnd-pipeline { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 14px 16px; border-radius: 10px; background: #192E28; color: #F7F4EC; margin-bottom: 18px; }',
      '.bnd-pipe-step { display: inline-flex; align-items: center; gap: 6px; padding: 5px 11px; border-radius: 6px; background: rgba(255,255,255,0.1); font-size: 0.83rem; font-weight: 600; }',
      '.bnd-pipe-step--floor { background: #A83B2E; color: #FFFFFF; }',
      '.bnd-pipe-arrow { color: #B68F4C; font-weight: 700; font-size: 0.95rem; }',
      '.bnd-matrix-legend { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; margin-bottom: 12px; font-size: 0.84rem; }',
      '.bnd-legend-item { display: inline-flex; align-items: center; gap: 6px; }',
      '.bnd-matrix-table { width: 100%; min-width: 760px; border-collapse: collapse; font-size: 0.82rem; text-align: center; }',
      '.bnd-matrix-table th, .bnd-matrix-table td { border: 1px solid var(--border-subtle, #E4DFD3); padding: 8px 6px; }',
      '.bnd-matrix-table th { background: #F2EEE4; color: var(--bg-ink, #192E28); font-weight: 700; min-width: 82px; }',
      '.bnd-matrix-table th.bnd-row-head { text-align: left; padding-left: 10px; min-width: 118px; background: #F8F5EE; }',
      '.bnd-matrix-cell { cursor: pointer; transition: transform 0.12s ease, box-shadow 0.12s ease; user-select: none; }',
      '.bnd-matrix-cell:hover { transform: scale(1.03); box-shadow: inset 0 0 0 2px var(--bg-ink, #192E28); }',
      '.bnd-matrix-cell.is-selected { box-shadow: inset 0 0 0 2px var(--accent-crimson, #A83B2E); font-weight: 700; }',
      '.bnd-cell-y { background: #EDF5EF; color: #1E5A44; }',
      '.bnd-cell-n { background: #FDF0EE; color: #A83B2E; }',
      '.bnd-cell-c { background: #FDF6E7; color: #8F641D; }',
      '.bnd-cell-d { background: #F1EFEA; color: #7C8B84; cursor: default; }',
      '.bnd-matrix-inspector { margin-top: 14px; padding: 14px 18px; border-radius: 10px; border-left: 4px solid var(--accent-gold, #B68F4C); background: var(--accent-gold-soft, #FBF5E8); }',
      '.bnd-matrix-inspector h5 { margin: 0 0 6px 0; font-size: 0.95rem; color: var(--bg-ink, #192E28); display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }',
      '.bnd-matrix-inspector p { margin: 0; font-size: 0.88rem; line-height: 1.6; color: var(--ink-primary, #1F2925); }',
      /* Compliance & Roadmap */
      '.bnd-compliance-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; }',
      '.bnd-comp-card { background: var(--bg-card, #FFFFFF); border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 10px; padding: 16px 18px; display: flex; flex-direction: column; gap: 10px; }',
      '.bnd-comp-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }',
      '.bnd-comp-head h4 { margin: 0; font-size: 1rem; color: var(--bg-ink, #192E28); }',
      '.bnd-comp-summary { margin: 0; font-size: 0.85rem; color: var(--ink-secondary, #52615A); line-height: 1.5; }',
      '.bnd-roadmap-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }',
      '.bnd-phase-card { background: var(--bg-card, #FFFFFF); border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 12px; padding: 18px; display: flex; flex-direction: column; gap: 12px; }',
      '.bnd-phase-deferred { margin-top: auto; padding: 10px 12px; border-radius: 8px; background: #F7F4EC; border: 1px dashed var(--border-subtle, #E4DFD3); font-size: 0.82rem; color: var(--ink-secondary, #52615A); line-height: 1.5; }',
      '@media (max-width: 1024px) {',
      '  .bnd-domain-cols, .bnd-roadmap-grid { grid-template-columns: 1fr; }',
      '}',
      '@media print {',
      '  .bnd-domain-tabs, .bnd-filter-bar { display: none !important; }',
      '  .bnd-table-wrap { overflow: visible !important; }',
      '  .bnd-scope-table, .bnd-matrix-table { min-width: 0 !important; font-size: 11px; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderScopeTableRows(filterCat) {
    var rows = IN_OUT_SCOPE.filter(function (item) {
      return filterCat === 'all' || item.cat === filterCat;
    });
    return rows.map(function (item) {
      return (
        '<tr>' +
          '<td><strong>' + escapeHtml(item.domain) + '</strong><br><span class="ljw-badge ljw-badge--ink" style="margin-top:6px;">' + escapeHtml(item.catLabel) + '</span></td>' +
          '<td class="bnd-scope-in"><span class="bnd-tag-in">✅ 系统做什么（In-Scope）</span><div>' + escapeHtml(item.inScope) + '</div></td>' +
          '<td class="bnd-scope-out"><span class="bnd-tag-out">⛔ 明确不做什么（Out-of-Scope）</span><div>' + escapeHtml(item.outScope) + '</div></td>' +
          '<td>' + escapeHtml(item.reason) + '</td>' +
        '</tr>'
      );
    }).join('');
  }

  function renderDomainPanel(domainId) {
    var d = DOMAIN_BOUNDARIES.find(function (x) { return x.id === domainId; }) || DOMAIN_BOUNDARIES[0];
    return (
      '<div class="bnd-domain-header">' +
        '<h4>' + escapeHtml(d.label) + '域 · 能力与风控规格</h4>' +
        '<span class="ljw-badge ljw-badge--gold">' + escapeHtml(d.badge) + '</span>' +
      '</div>' +
      '<div class="bnd-domain-cols">' +
        '<div class="bnd-col-box bnd-col-box--support">' +
          '<h5 class="bnd-col-title">🟢 支持范围</h5>' +
          '<ul class="bnd-bullet-list">' +
            d.supported.map(function (line) { return '<li>' + escapeHtml(line) + '</li>'; }).join('') +
          '</ul>' +
        '</div>' +
        '<div class="bnd-col-box bnd-col-box--limit">' +
          '<h5 class="bnd-col-title">🔴 硬性边界限制</h5>' +
          '<ul class="bnd-bullet-list">' +
            d.hardLimits.map(function (line) { return '<li>' + escapeHtml(line) + '</li>'; }).join('') +
          '</ul>' +
        '</div>' +
        '<div class="bnd-col-box bnd-col-box--fallback">' +
          '<h5 class="bnd-col-title">🟡 异常与兜底策略</h5>' +
          '<ul class="bnd-bullet-list">' +
            d.fallbacks.map(function (line) { return '<li>' + escapeHtml(line) + '</li>'; }).join('') +
          '</ul>' +
        '</div>' +
      '</div>' +
      '<div class="bnd-notes-row">' +
        '<div class="ljw-callout ljw-ops-focus"><strong>🍵 ' + escapeHtml(d.opsNote.split('：')[0]) + '：</strong>' + escapeHtml(d.opsNote.split('：').slice(1).join('：')) + '</div>' +
        '<div class="ljw-callout ljw-tech-detail"><strong>⚙️ 产研实现口径：</strong>' + escapeHtml(d.techNote.replace(/^技术实现：/, '')) + '</div>' +
      '</div>'
    );
  }

  function getMatrixRule(idA, idB) {
    var direct = MATRIX_DATA[idA + '_' + idB];
    if (direct) return direct;
    var reversed = MATRIX_DATA[idB + '_' + idA];
    if (reversed) return reversed;
    return { s: 'C', txt: '按规则核算', detail: '遵循 6 步计价流水线按顺序核算。' };
  }

  function renderMatrixTable(selectedPair) {
    var headCols = MATRIX_ITEMS.map(function (col) {
      return '<th title="' + escapeHtml(col.name) + '">' + escapeHtml(col.short) + '</th>';
    }).join('');

    var bodyRows = MATRIX_ITEMS.map(function (row) {
      var cells = MATRIX_ITEMS.map(function (col) {
        var rule = getMatrixRule(row.id, col.id);
        var cls = 'bnd-matrix-cell ';
        if (rule.s === 'Y') cls += 'bnd-cell-y';
        else if (rule.s === 'N') cls += 'bnd-cell-n';
        else if (rule.s === 'C') cls += 'bnd-cell-c';
        else cls += 'bnd-cell-d';

        var pairKey = row.id + '__' + col.id;
        if (selectedPair === pairKey || selectedPair === col.id + '__' + row.id) {
          cls += ' is-selected';
        }
        var icon = rule.s === 'Y' ? '✅ ' : rule.s === 'N' ? '❌ ' : rule.s === 'C' ? '⚠️ ' : '— ';
        return (
          '<td class="' + cls + '" data-row="' + row.id + '" data-col="' + col.id + '" tabindex="0" role="button" aria-label="' + escapeHtml(row.name + ' 与 ' + col.name + '：' + rule.txt) + '">' +
            icon + escapeHtml(rule.txt) +
          '</td>'
        );
      }).join('');

      return '<tr><th class="bnd-row-head">' + escapeHtml(row.short) + '</th>' + cells + '</tr>';
    }).join('');

    return (
      '<table class="bnd-matrix-table">' +
        '<thead><tr><th class="bnd-row-head">规则维度 ╲ 碰撞项</th>' + headCols + '</tr></thead>' +
        '<tbody>' + bodyRows + '</tbody>' +
      '</table>'
    );
  }

  function renderMatrixInspector(rowId, colId) {
    var rowItem = MATRIX_ITEMS.find(function (x) { return x.id === rowId; }) || MATRIX_ITEMS[1];
    var colItem = MATRIX_ITEMS.find(function (x) { return x.id === colId; }) || MATRIX_ITEMS[2];
    var rule = getMatrixRule(rowItem.id, colItem.id);
    var badgeCls = rule.s === 'Y' ? 'ljw-badge--jade' : rule.s === 'N' ? 'ljw-badge--crimson' : rule.s === 'C' ? 'ljw-badge--gold' : 'ljw-badge--ink';
    return (
      '<h5>' +
        '<span>【' + escapeHtml(rowItem.name) + '】×【' + escapeHtml(colItem.name) + '】</span>' +
        '<span class="ljw-badge ' + badgeCls + '">' + escapeHtml(rule.txt) + '</span>' +
      '</h5>' +
      '<p>' + escapeHtml(rule.detail) + '</p>'
    );
  }

  function render() {
    var defaultScopeRows = renderScopeTableRows('all');
    var defaultDomainHtml = renderDomainPanel(DOMAIN_BOUNDARIES[0].id);
    var defaultMatrixHtml = renderMatrixTable('fullcut__itemdisc');
    var defaultInspectorHtml = renderMatrixInspector('fullcut', 'itemdisc');

    var domainTabsHtml = DOMAIN_BOUNDARIES.map(function (d, idx) {
      return (
        '<button type="button" class="bnd-domain-tab' + (idx === 0 ? ' is-active' : '') + '" data-domain="' + d.id + '" aria-selected="' + (idx === 0 ? 'true' : 'false') + '">' +
          escapeHtml(d.label) +
        '</button>'
      );
    }).join('');

    var complianceHtml = COMPLIANCE_PILLARS.map(function (p) {
      return (
        '<div class="bnd-comp-card">' +
          '<div class="bnd-comp-head">' +
            '<h4>' + escapeHtml(p.title) + '</h4>' +
            '<span class="ljw-badge ljw-badge--' + p.level + '">' + escapeHtml(p.code) + '</span>' +
          '</div>' +
          '<p class="bnd-comp-summary">' + escapeHtml(p.summary) + '</p>' +
          '<ul class="bnd-bullet-list">' +
            p.items.map(function (it) { return '<li>' + escapeHtml(it) + '</li>'; }).join('') +
          '</ul>' +
        '</div>'
      );
    }).join('');

    var roadmapHtml = ROADMAP_PHASES.map(function (r) {
      return (
        '<div class="bnd-phase-card">' +
          '<div>' +
            '<span class="ljw-badge ' + r.badgeClass + '">' + escapeHtml(r.timeline) + '</span>' +
            '<h4 style="margin:10px 0 6px 0;font-size:1.06rem;color:var(--bg-ink,#192E28);">' + escapeHtml(r.phase) + '</h4>' +
            '<p style="margin:0;font-size:0.86rem;color:var(--ink-secondary,#52615A);line-height:1.5;">' + escapeHtml(r.goal) + '</p>' +
          '</div>' +
          '<ul class="bnd-bullet-list">' +
            r.included.map(function (inc) { return '<li>' + escapeHtml(inc) + '</li>'; }).join('') +
          '</ul>' +
          '<div class="bnd-phase-deferred"><strong>边界说明：</strong>' + escapeHtml(r.deferred) + '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="bnd-root">' +
        /* 1. In-Scope vs Out-of-Scope */
        '<div id="bnd-scope" class="bnd-block ljw-card">' +
          '<div class="bnd-block-head">' +
            '<h3 class="bnd-block-title"><span class="bnd-block-num">01</span>系统做什么（In-Scope）vs 明确不做什么（Out-of-Scope）</h3>' +
            '<p class="bnd-block-desc">10 组核心系统边界总纲对照，严防项目范围蔓延与高风险越界开发</p>' +
          '</div>' +
          '<div class="bnd-filter-bar" role="group" aria-label="边界领域筛选">' +
            '<button type="button" class="bnd-filter-btn is-active" data-scope-filter="all">全部边界 (10)</button>' +
            '<button type="button" class="bnd-filter-btn" data-scope-filter="trade">交易履约 (2)</button>' +
            '<button type="button" class="bnd-filter-btn" data-scope-filter="space">门店空间 (2)</button>' +
            '<button type="button" class="bnd-filter-btn" data-scope-filter="growth">营销会员 (3)</button>' +
            '<button type="button" class="bnd-filter-btn" data-scope-filter="eco">合规生态 (3)</button>' +
          '</div>' +
          '<div class="bnd-table-wrap">' +
            '<table class="bnd-scope-table">' +
              '<thead><tr><th style="width:16%;">业务域</th><th style="width:31%;">✅ 系统做什么（一期/既定能力）</th><th style="width:31%;">⛔ 明确不做什么（边界禁区）</th><th style="width:22%;">界定依据与替代路径</th></tr></thead>' +
              '<tbody data-bnd-scope-body>' + defaultScopeRows + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +

        /* 2. 7大业务域交互面板 */
        '<div id="bnd-domains" class="bnd-block ljw-card">' +
          '<div class="bnd-block-head">' +
            '<h3 class="bnd-block-title"><span class="bnd-block-num">02</span>7 大业务域细粒度能力边界与风控规则</h3>' +
            '<p class="bnd-block-desc">点击下方业务域 Tab，查看精确到分钟、比例与兜底动作的工程及运营红线</p>' +
          '</div>' +
          '<div class="bnd-domain-tabs" role="tablist">' + domainTabsHtml + '</div>' +
          '<div class="bnd-domain-panel" data-bnd-domain-panel>' + defaultDomainHtml + '</div>' +
        '</div>' +

        /* 3. 优惠叠加与互斥规则矩阵 */
        '<div id="bnd-matrix" class="bnd-block ljw-card">' +
          '<div class="bnd-block-head">' +
            '<h3 class="bnd-block-title"><span class="bnd-block-num">03</span>不可变计价优先级与 8×8 优惠叠加互斥矩阵</h3>' +
            '<p class="bnd-block-desc">点击矩阵中任意交叉单元格，实时查看两条优惠或支付规则碰撞时的系统判定细则</p>' +
          '</div>' +
          '<div class="bnd-pipeline" aria-label="系统计价优先级流水线">' +
            '<span style="font-size:0.84rem;color:#E6D7B8;margin-right:4px;">底层写死计价优先级：</span>' +
            '<span class="bnd-pipe-step">① 限时活动价</span><span class="bnd-pipe-arrow">→</span>' +
            '<span class="bnd-pipe-step">② 会员等级折</span><span class="bnd-pipe-arrow">→</span>' +
            '<span class="bnd-pipe-step">③ 优惠券(限1张)</span><span class="bnd-pipe-arrow">→</span>' +
            '<span class="bnd-pipe-step">④ 积分抵现(≤30%)</span><span class="bnd-pipe-arrow">→</span>' +
            '<span class="bnd-pipe-step">⑤ 免邮券</span><span class="bnd-pipe-arrow">→</span>' +
            '<span class="bnd-pipe-step bnd-pipe-step--floor">⑥ 实付/储值扣款 (封底 ≥ ¥0.01)</span>' +
          '</div>' +
          '<div class="bnd-matrix-legend">' +
            '<span class="bnd-legend-item"><span class="ljw-badge ljw-badge--jade">✅ 可叠加</span> 可同时生效享受双重优惠</span>' +
            '<span class="bnd-legend-item"><span class="ljw-badge ljw-badge--crimson">❌ 严格互斥</span> 不可并存，系统自动二选一或拦截</span>' +
            '<span class="bnd-legend-item"><span class="ljw-badge ljw-badge--gold">⚠️ 条件叠加</span> 需满足后置扣减/基数剔除条件</span>' +
          '</div>' +
          '<div class="bnd-table-wrap" data-bnd-matrix-wrap>' + defaultMatrixHtml + '</div>' +
          '<div class="bnd-matrix-inspector" data-bnd-matrix-inspector>' + defaultInspectorHtml + '</div>' +
        '</div>' +

        /* 4. 微信生态合规与小程序审核红线 */
        '<div id="bnd-compliance" class="bnd-block ljw-card">' +
          '<div class="bnd-block-head">' +
            '<h3 class="bnd-block-title"><span class="bnd-block-num">04</span>微信生态合规与小程序提审红线专章</h3>' +
            '<p class="bnd-block-desc">确保「老津衛」小程序一次过审，长期稳定规避封号、下架与金融合规处罚风险</p>' +
          '</div>' +
          '<div class="bnd-compliance-grid">' + complianceHtml + '</div>' +
          '<div class="ljw-callout ljw-ops-focus" style="margin-top:16px;">' +
            '<strong>🛡️ 上线前合规三件事核对提示：</strong>① 提交审核前检查所有茶叶商品页不含「治疗/防病」敏感词；② 检查津卫茶使宣传图不出现「入门费/拉人头/三级返佣」字眼；③ 检查未登录游客能顺畅看首页和商品详情，不强弹手机号窗口。' +
          '</div>' +
        '</div>' +

        /* 5. 三期建设边界路线图 */
        '<div id="bnd-roadmap" class="bnd-block ljw-card">' +
          '<div class="bnd-block-head">' +
            '<h3 class="bnd-block-title"><span class="bnd-block-num">05</span>三期建设边界路线图（Phase 1 → Phase 3）</h3>' +
            '<p class="bnd-block-desc">清晰切分一期上线必含、二期裂变增长与三期全域联通，保证 4~6 周快速稳健落地</p>' +
          '</div>' +
          '<div class="bnd-roadmap-grid">' + roadmapHtml + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function init(containerEl) {
    if (!containerEl) return;
    injectStyles();

    var scopeBody = containerEl.querySelector('[data-bnd-scope-body]');
    var domainPanel = containerEl.querySelector('[data-bnd-domain-panel]');
    var matrixWrap = containerEl.querySelector('[data-bnd-matrix-wrap]');
    var matrixInspector = containerEl.querySelector('[data-bnd-matrix-inspector]');

    containerEl.addEventListener('click', function (e) {
      var scopeBtn = e.target.closest('[data-scope-filter]');
      if (scopeBtn && containerEl.contains(scopeBtn) && scopeBody) {
        var cat = scopeBtn.getAttribute('data-scope-filter');
        var allScopeBtns = containerEl.querySelectorAll('[data-scope-filter]');
        for (var i = 0; i < allScopeBtns.length; i++) {
          allScopeBtns[i].classList.toggle('is-active', allScopeBtns[i] === scopeBtn);
        }
        scopeBody.innerHTML = renderScopeTableRows(cat);
        return;
      }

      var domainBtn = e.target.closest('[data-domain]');
      if (domainBtn && containerEl.contains(domainBtn) && domainPanel) {
        var domainId = domainBtn.getAttribute('data-domain');
        var allDomainBtns = containerEl.querySelectorAll('[data-domain]');
        for (var j = 0; j < allDomainBtns.length; j++) {
          var isTarget = allDomainBtns[j] === domainBtn;
          allDomainBtns[j].classList.toggle('is-active', isTarget);
          allDomainBtns[j].setAttribute('aria-selected', isTarget ? 'true' : 'false');
        }
        domainPanel.innerHTML = renderDomainPanel(domainId);
        return;
      }

      var cell = e.target.closest('.bnd-matrix-cell');
      if (cell && containerEl.contains(cell) && matrixWrap && matrixInspector) {
        var rowId = cell.getAttribute('data-row');
        var colId = cell.getAttribute('data-col');
        if (!rowId || !colId) return;
        matrixWrap.innerHTML = renderMatrixTable(rowId + '__' + colId);
        matrixInspector.innerHTML = renderMatrixInspector(rowId, colId);
      }
    });

    containerEl.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var cell = e.target.closest('.bnd-matrix-cell');
      if (cell && containerEl.contains(cell) && matrixWrap && matrixInspector) {
        e.preventDefault();
        var rowId = cell.getAttribute('data-row');
        var colId = cell.getAttribute('data-col');
        if (!rowId || !colId) return;
        matrixWrap.innerHTML = renderMatrixTable(rowId + '__' + colId);
        matrixInspector.innerHTML = renderMatrixInspector(rowId, colId);
      }
    });
  }

  window.LJW_MODULES.boundaries = {
    id: 'boundaries',
    navLabel: '详细能力边界规范',
    title: '详细能力边界与合规风控规范',
    subtitle: '划定系统做与不做的清晰工程边界、7 大业务域硬性规则、不可变计价互斥矩阵与微信合规红线',
    subAnchors: [
      { id: 'bnd-scope', label: '做与不做总纲对照' },
      { id: 'bnd-domains', label: '7大业务域能力边界' },
      { id: 'bnd-matrix', label: '优惠叠加互斥矩阵' },
      { id: 'bnd-compliance', label: '微信生态合规红线' },
      { id: 'bnd-roadmap', label: '三期建设边界路线' }
    ],
    render: render,
    init: init
  };
})();
