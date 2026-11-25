(function () {
  'use strict';

  window.LJW_MODULES = window.LJW_MODULES || {};

  var STYLE_ID = 'ljw-ops-styles';

  var TRANSLATIONS = [
    {
      techName: '预约时段锁位引擎',
      moduleTag: '茶社空间预约',
      valueBadge: '🛡️ 省心不撞桌',
      valueCls: 'ljw-badge--jade',
      plainWords: '就是给五大道茶社的「直沽厅」「海河阁」「津门轩」和御品轩雅间装上电子日程表。客人订走周五下午 14:00-16:00，别人手机上立刻点不动，再也不用店长在微信群拿小本本对排期；万一客人迟到超过 30 分钟还没来，系统自动把空房放回首页给下一拨客人，再也不干等浪费房租。'
    },
    {
      techName: 'LBS 多仓自提路由',
      moduleTag: '茶坊售卖',
      valueBadge: '🛡️ 不串货不超卖',
      valueCls: 'ljw-badge--jade',
      plainWords: '客人手机上选「到店自提」时，系统会自动看他离五大道茶社近还是离御品轩旗舰馆近，而且只让他买「那家店货架上真有现货」的茶！总仓发全国快递的库存、五大道门店自提库存、御品轩自提库存三本账完全分开算，绝对不会发生网上卖出 5 罐、客人到店店员却说没货的尴尬。'
    },
    {
      techName: '计价互斥引擎',
      moduleTag: '优惠营销',
      valueBadge: '💰 放心发券不亏钱',
      valueCls: 'ljw-badge--gold',
      plainWords: '相当于给品牌请了一位 24 小时不打瞌睡的铁面老会计。秒杀价、会员 88 折、满减券、折扣券、积分抵现该谁先算、哪两张不能一块用，系统按死规矩算得清清楚楚——就算运营一不留神多发了券，系统也死守「最少收 1 分钱、积分最多抵 30%」，绝不会被人叠成「零元白拿茶」。'
    },
    {
      techName: 'T+7 分销清结算',
      moduleTag: '津卫茶使',
      valueBadge: '💰 放心让老客带新',
      valueCls: 'ljw-badge--gold',
      plainWords: '老茶客顺手把「直沽香针礼盒」发到朋友圈卖出去了，系统先让他看到一笔「待结算佣金」心里踏实；等买茶的新客真正收货、安稳过了 7 天无理由退货期，钱再正式解冻到可提现钱包。如果第 5 天买家退货了，佣金自动原封不动扣回来，咱绝对不白亏一分推广费。'
    },
    {
      techName: '订阅消息静默唤醒',
      moduleTag: '消息触达',
      valueBadge: '🤝 贴心催复购',
      valueCls: 'ljw-badge--crimson',
      plainWords: '不发惹人烦的垃圾短信！趁着客人刚买完茶、刚订好雅间心情最好的瞬间，顺手点一下授权。到了茶品备好待自提、距离进茶社开席还有 2 小时、或者他上次买的「满天星高碎」按经验快喝见底的第 25 天，微信服务通知自动准点敲门提醒，客人觉得帖心，复购自然往上走。'
    },
    {
      techName: '库存 15 分钟预占释放',
      moduleTag: '高并发抢购',
      valueBadge: '💰 保护紧俏礼盒',
      valueCls: 'ljw-badge--gold',
      plainWords: '像节前「上合礼叙·津门香针」或者春茶限量批次，客人点下单占着名额但迟迟不付钱，系统最多替他留 15 分钟；超时一秒没付钱，这盒茶立刻自动回到货架让真要买单的客人拍走，彻底防止黄牛或者犹豫党把好茶锁死卖不动。'
    },
    {
      techName: '实付消费计成长值账本',
      moduleTag: '会员储值',
      valueBadge: '🛡️ 堵死退卡刷等级',
      valueCls: 'ljw-badge--jade',
      plainWords: '客人往卡里充 2000 元的那一刻，系统先帮咱保管钱、赠金也到账，但先不把他的会员等级直接跳升到 Lv.3；等他每次真来买茶、约雅间把钱花出去的时候，花多少实付本金就立刻加多少成长值。这样就算遇到特殊退卡，也不会出现「先充钱升顶级领完生日茶礼再退卡」的漏洞。'
    },
    {
      techName: '最低成团 24h 自动流团',
      moduleTag: '非遗活动',
      valueBadge: '🛡️ 体验课零赔本',
      valueCls: 'ljw-badge--jade',
      plainWords: '办一场「手工窨花拼配体验课」至少要 6 个人才够张老师/茶艺师的物料人工成本。如果开课前 24 小时才报了 2 个人，系统不用店长挨个打电话赔不是——自动触发原路全额退款并给这 2 位客人塞一张致歉品茶券，既保住口碑又省了线下空转成本。'
    }
  ];

  var PLAYBOOKS = [
    {
      id: 'pb1',
      tabLabel: '剧本一 · 节气新品上市',
      title: '【节气新品上市】春茶拼配 /「一周茶饮」7日装爆发打法',
      timing: '适用时机：春茶上新季、二十四节气节点（如谷雨/立夏）、年轻便携款「一周茶饮」「茉莉云芽」首推期',
      goal: '核心目标：7 天内打爆新品首批 500 盒销量，同时借助老茶客社交圈触达 25~38 岁年轻白领新客群。',
      badges: ['首页主Banner置顶', '拼配故事专题页', '限时尝鲜价(不叠会员折)', '津卫茶使高佣推手', '企微活码晒单有礼'],
      steps: [
        '第 1 步 · 备货与上新：在后台【商品管理】上架「一周茶饮（7日装 ¥68）」与「茉莉云芽（¥128）」，设置总仓快递池 400 件、五大道与御品轩门店各放 50 件现货供顺路自提。',
        '第 2 步 · 锁死尝鲜价：进入【营销中心-限时活动】，为新品配置前 7 天「限时尝鲜价 ¥58」（系统自动锁死不叠加会员 88 折），营造紧迫感；同时把该品「津卫茶使」直推佣金临时从 10% 上调至 15%（卖一盒茶使净赚约 ¥8.7）。',
        '第 3 步 · 内容+视觉换装：在【首页装修】把首屏海报换成张津生传承人谈「为什么做7天不重样的非遗便携花茶」图文专题链接，在【茶使素材中心】上传 3 组办公室冰泡/热泡图文素材。',
        '第 4 步 · 精准放券助推：针对近 90 天买过礼盒但没买过便携装的老客，在【人群发券】推送一张「新品加购包邮券」，并在订单支付成功页挂「扫码进新品尝鲜群领下次品鉴装」企微码。'
      ],
      journey: '用户端体感：老茶客在朋友圈刷到茶使海报 → 扫码直达非遗拼配故事 → 顺手 ¥58 带走「一周茶饮」包邮送到公司 → 喝完 7 天每天不同花香后被「茉莉红茶/云芽」圈粉。',
      roiHook: '预期 ROI 钩子：尝鲜品客单虽低但拉新获客成本可控在 ¥8~12/人，通过「7日装里塞 1 张正装满150减25复购券」，预计 30 天内可推动 22% 新客转化为正装「茉莉云芽」或高碎长期茶客。'
    },
    {
      id: 'pb2',
      tabLabel: '剧本二 · 年节礼盒大促',
      title: '【年节礼盒大促】「上合礼叙·津门香针」礼品旺季爆单',
      timing: '适用时机：中秋前 35 天、春节年货节、天津本地商务伴手礼采购季',
      goal: '核心目标：拉升客单价至 ¥380+，主攻「上合礼叙·津门香针(¥580)」「直沽香针(¥298)」「棉.tea(¥168)」高毛利礼赠爆单。',
      badges: ['预售发货排期', '阶梯满减券(满299减50/满599减120)', '会员储值充1000送150', '双仓分批备货', '企业大单线索留资'],
      steps: [
        '第 1 步 · 预售保产能：若礼盒手工包装周期紧张，在后台开启「上合礼叙·津门香针」预售模式，精准填写预计发货日期（如「支付后 72 小时内按序发出」），稳住送礼客交期预期。',
        '第 2 步 · 阶梯券逼客单：在【优惠券管理】配置「满 299 减 50」与「满 599 减 120」两档满减券，故意把第二档门槛设在 ¥599（略高于 1 盒上合礼叙 ¥580），引导客人顺手多凑 1 罐「传统津味高碎(¥38)」凑满减，轻松推高连带率。',
        '第 3 步 · 储值锁大单：重点推「充 ¥1000 赠 ¥150 + 赠五大道雅间抵扣券」活动，买两盒「上合礼叙」原价 ¥1160，引导客户先充 ¥1000 加赠金刚好覆盖，余款以后还能去茶社喝茶。',
        '第 4 步 · 企采兜底：在礼盒专题页底部放一个「10 盒以上企业团购专属定制联系茶顾问」企微活码按钮，把高净值采购老板直接导进私域手工谈大单。'
      ],
      journey: '用户端体感：想送天津体面伴手礼 → 看到「2018达沃斯用茶 / 天津礼物」背书下单不犹豫 → 凑单多拿一罐自家喝的高碎省 120 元 → 充储值还多白赚一趟五大道品茗券。',
      roiHook: '预期 ROI 钩子：礼盒凑单机制平均抬高每单件数（UPT）0.8 件，储值卡连带绑定率达 25% 以上，一次买礼顺便锁定了未来半年的门店复购现金流。'
    },
    {
      id: 'pb3',
      tabLabel: '剧本三 · 茶社淡季引流',
      title: '【茶社淡季引流】五大道茶社工作日午后闲时上座率拉升',
      timing: '适用时机：周一至周四 13:00-17:00 五大道茶社与御品轩旗舰馆空房率偏高时段',
      goal: '核心目标：在不降低周末黄金时段雅间原价的前提下，将工作日午后空置雅间利用率从 25% 提升至 60%+，带动门店茶点与随手茶礼销售。',
      badges: ['茶社闲时专享价', '雅间抵扣券', '茶点增值拼盘加购', 'LBS附近茶友提醒', '门店扫码核销'],
      steps: [
        '第 1 步 · 精准切时段定价：在【茶社空间管理】选中「直沽厅」「海河阁」，仅针对「周一至周四 14:00-16:30」时段开启闲时特惠定金（如原定金 ¥120 降为 ¥88，且到店全额抵茶资）。',
        '第 2 步 · 绑定增值点心：勾选允许该时段默认推荐加购「津味传统茶点拼盘 +¥58」（原价 ¥78）与「茶艺师非遗冲泡讲解 +¥88」，用空间引流、靠茶点茶礼赚综合毛利。',
        '第 3 步 · 定向发闲时券：给门店周边 5 公里内的 Lv.2~Lv.4 会员推送一张「工作日午后专属 50 元雅间抵扣券」（限制仅周一至周四可用，周末自动灰色不可选）。',
        '第 4 步 · 店长现磨转化：茶艺师接待核销后，顺手奉上一杯热腾腾的「茉莉白毫」试饮；离店时引导在门店自提吧台顺手扫码带走一盒「棉.tea」或口粮茶。'
      ],
      journey: '用户端体感：约客户谈事/闺蜜五大道散步想找安静雅间 → 发现平日午后订「直沽厅」比周末便宜还送茶点折扣 → 手机 10 秒锁位 → 到店亮码丝滑入座喝茶谈事。',
      roiHook: '预期 ROI 钩子：闲时每多开 1 间雅间都是纯增量毛利，同时茶社试饮后当场在门店扫码带走茶叶的转化率（堂食转零售）普遍可达 35% 以上。'
    },
    {
      id: 'pb4',
      tabLabel: '剧本四 · 非遗沙龙拉新',
      title: '【非遗沙龙拉新】周末 99 元手工拼配体验课引流转正价茶客',
      timing: '适用时机：每月隔周周六/周日下午，结合「非遗拼配体验课」或「津味相声茶会」线下聚客',
      goal: '核心目标：用 ¥99 低门槛高质量文化体验课吸引潜在新茶友进店，现场体验张津生非遗拼配魅力，当场转化正价买茶或办储值卡。',
      badges: ['活动最低成团保护', '同行代报裂变', '现场扫码签到', '到店定向礼券', '会员等级破冰'],
      steps: [
        '第 1 步 · 设好安全成团线：在【非遗活动管理】新建「周六下午非遗手工窨花拼配体验课」，定价 ¥99/位（含自拼 50g 小茶罐带走），限额 16 人，最低成团人数填「6 人」（不满 6 人开课前 24h 自动流团退费零风险）。',
        '第 2 步 · 开放结伴报名：允许单个账号最多一次报名 3 个名额，鼓励客人带闺蜜、同事或长辈同行。',
        '第 3 步 · 到场核销自动发券：设置一个「活动签到触发器」——只要店员周六下午扫了客人的活动签到码，系统当场向其账户自动塞入一张「当日门店专用满 200 减 40 买茶券」（有效期 48 小时）。',
        '第 4 步 · 现场收官转化：体验课最后 20 分钟由茶艺师重点品鉴对比「自己拼的小茶」与传承人监制「直沽香针/茉莉白毫」的风味差异，顺势提醒「今天用刚才到账的 40 元券带回家最划算」。'
      ],
      journey: '用户端体感：花 99 元带朋友在五大道听了一下午非遗花茶课、亲手拼了一罐伴手茶，扫码签到刚坐下手机就弹到 40 元现场买茶券，喝完老师冲的高级香针顺理成章买一罐带走。',
      roiHook: '预期 ROI 钩子：99 元门票基本打平场地与茶料耗材；课堂转正价茶转化率正常可达 45%~55%，且参加过非遗体验课的用户后续年均复购率比纯线上广告新客高出 3 倍。'
    },
    {
      id: 'pb5',
      tabLabel: '剧本五 · 高碎口粮复购',
      title: '【高碎口粮复购】老天津卫「满天星高碎」30天周期耗尽复购与沉睡召回',
      timing: '适用时机：用户买走 250g「满天星高碎」或 200g「传统津味高碎」后的第 25~35 天消耗见底期',
      goal: '核心目标：抓住老天津卫口粮茶「每天必喝、喝完必买」的刚需节奏，截留复购不流失到街边散茶摊，并激活 60 天未下单老客。',
      badges: ['30天耗尽周期唤醒', '多件阶梯优惠', '储值扣款成长值', '积分抵现30%', '订阅消息提醒'],
      steps: [
        '第 1 步 · 算准喝茶账：250g「满天星高碎（¥58）」正常老茶客每天抓两泡大约能喝 28~32 天。运营在【客户分群】筛选「上一次购买高碎距今 25~35 天且未再下单」的老茶客名单。',
        '第 2 步 · 设好口粮囤货勾：在【茶坊商品】为高碎设置「口粮囤货组」SKU——单罐 ¥58（不包邮），两罐装组合 ¥108（立省 ¥8 且凑单免邮门槛或叠免邮券），引导一次买两罐。',
        '第 3 步 · 发关怀唤回券：给超过 45 天没登录的老口粮茶客发送「1 张高碎专属免邮券 + 5 元口粮补贴券」（限时 7 天有效），配合之前支付时获得的订阅消息授权发送「您的口粮茶快喝完啦 · 新拼配批次已到货」提醒。',
        '第 4 步 · 叠加积分制造惊喜：老茶客之前买茶攒的积分此时刚好派上用场，系统自动帮他勾上积分再抵 ¥10~15，体感便宜又正宗。'
      ],
      journey: '用户端体感：家里茶叶筒正好刚见底想着周末去买，微信服务通知恰巧弹出老津衛刚到新拼配高碎还送免邮券，点进来用上平时攒的积分，两罐「满天星高碎」不到一百块钱直接快递到家或下楼自提。',
      roiHook: '预期 ROI 钩子：把老津衛最招牌的「满天星高碎/传统高碎」复购锁死在自家小程序闭环里，高碎作为高频流量抓手，长期把沉睡召回率稳定在 18%~25%，并持续往 Lv.2/Lv.3 会员沉淀。'
    }
  ];

  var CONTROL_MATRIX = [
    {
      item: '更换首页主视觉 Banner 图、跳转链接与节气公告栏',
      owner: 'ops',
      ownerLabel: '🟢 运营自助秒改',
      where: '管理后台 → 首页装修 → 轮播海报/公告组件',
      time: '即时生效（< 1 分钟）',
      note: '可随时切换达沃斯背书、棉.tea 联名或春茶上市海报，支持设定自动定时上下线。'
    },
    {
      item: '修改 40+ 拼配故事图文、商品卖点标签（「浓香杀口」等）',
      owner: 'ops',
      ownerLabel: '🟢 运营自助秒改',
      where: '管理后台 → 品牌内容 / 商品编辑页',
      time: '即时生效（过敏感词库校验）',
      note: '注意系统会自动拦截医疗疗效违禁词，未命中即可秒发生效。'
    },
    {
      item: '上下架茶品、修改零售价、设置「上合礼叙」预售发货日',
      owner: 'ops',
      ownerLabel: '🟢 运营自助秒改',
      where: '管理后台 → 茶坊商品管理 → 价格与履约设置',
      time: '即时生效',
      note: '已支付订单按拍下时旧价履约，新下单用户立刻按新价或新预售期下单。'
    },
    {
      item: '单独调整总仓快递库存、五大道店/御品轩店自提库存',
      owner: 'ops',
      ownerLabel: '🟢 运营自助秒改',
      where: '管理后台 → 多仓库存管理（按门店切表）',
      time: '即时生效',
      note: '门店每日早班盘点后可由店长直接修正本店自提库存，严禁与总仓混填。'
    },
    {
      item: '新建/发放优惠券、临时停发错误大额券并批量作废未用券',
      owner: 'ops',
      ownerLabel: '🟢 运营自助秒改',
      where: '管理后台 → 营销中心 → 优惠券与止损熔断',
      time: '即时生效',
      note: '发现配错券第一时间点【紧急停发+未核销作废】，最快 10 秒止损。'
    },
    {
      item: '调整五大道/御品轩雅间可约日期、临时锁房留台、改茶点加购价',
      owner: 'ops',
      ownerLabel: '🟢 运营自助秒改',
      where: '管理后台 → 茶社空间排期 → 雅间日历',
      time: '即时生效（未有订单的时段）',
      note: '若某时段已有客人订走，只能走联系客人协商或特批退改，不可直接删时段。'
    },
    {
      item: '调整单个茶品的「津卫茶使」一级直推佣金比例与活动成团门槛',
      owner: 'ops',
      ownerLabel: '🟢 运营自助秒改',
      where: '管理后台 → 分销商品池 / 非遗活动管理',
      time: '即时生效（仅影响新产生订单）',
      note: '佣金只能在后台允许的合规区间（如 0%~25%）调整，老订单按成交当时费率结算。'
    },
    {
      item: '改写底层茶社退改扣费比例之外的全新阶梯模型（如按节假日浮动扣款）',
      owner: 'dev',
      ownerLabel: '🔴 需提产研需求',
      where: '产品需求评审 → 后端排期发版',
      time: '需 1~2 周研发测试发版',
      note: '涉及定金账务状态机与微信支付部分退款接口调整，运营后台不可自改公式。'
    },
    {
      item: '修改 6 步计价优先级顺序、突破 ¥0.01 封底或开放积分抵 100%',
      owner: 'dev',
      ownerLabel: '🔴 需提产研评估（不建议改）',
      where: '核心计价中台代码写死保护',
      time: '属防资损底层红线',
      note: '强行修改会引发全站算价漏洞及微信支付 0 元异常，除重大战略调整外严禁放开。'
    },
    {
      item: '对接全新外部进销存 ERP / 财务软件或门店智能电子秤硬件',
      owner: 'dev',
      ownerLabel: '🔴 需提产研排期（三期规划）',
      where: 'Phase 3 接口联调开发',
      time: '需 3~4 周联调测试',
      note: '一期二期通过后台表格导入导出同步即可，三期再按订单体量决定何时对接 API。'
    },
    {
      item: '新增「三级分销」「购买 299 元礼包成为茶使」或「储值余额提现」',
      owner: 'ban',
      ownerLabel: '⛔ 合规红线禁止修改',
      where: '系统架构及法律法规永久禁区',
      time: '永久拒绝实现',
      note: '直接触犯腾讯封号条例、国家反传销法规及支付二清红线，研发也不会承接此类需求。'
    }
  ];

  var KPI_DICT = [
    {
      name: '商城下单转化率',
      formula: '支付成功订单人数 ÷ 当日访问商城详情页独立访客数 × 100%',
      healthy: '3.5% ~ 6.0%',
      diagnose: '若连续 3 天低于 2.5%：先查热门 SKU（满天星高碎、直沽香针）是不是多规格断货了；再查是不是首页引导券门槛设得太高（例如主卖 58 元的高碎却只发满 300 减 50 券）。'
    },
    {
      name: '门店自提准时核销率',
      formula: '48 小时内到店扫码核销订单数 ÷ 门店自提总下单数 × 100%',
      healthy: '≥ 92%',
      diagnose: '若低于 85%：立即核查是不是「备货完成订阅消息」漏发，或者五大道/御品轩自提吧台提示牌不显眼、客人进店不知道去哪里找店员扫核销码。'
    },
    {
      name: '茶社雅间时段上座率',
      formula: '实际已预约核销时段数 ÷ 当日门店可开放雅间总时段数 × 100%',
      healthy: '周末 ≥ 85% / 工作日 ≥ 45%',
      diagnose: '工作日午后低于 30% 时：别干坐着等散客，立刻启用【剧本三】，给近 5 公里白领和老茶客发工作日专属 50 元雅间立减券拉流。'
    },
    {
      name: '茶社预约爽约率',
      formula: '超时 30 分钟自动释放未核销单数 ÷ 预约总单数 × 100%',
      healthy: '≤ 5%',
      diagnose: '如果爽约飙升到 10% 以上：首先检查「开席前 2 小时提醒消息」有没有正常送达；其次检查散座 ¥30 定金是不是在节假日期间门槛太低、约束力不够。'
    },
    {
      name: '口粮茶 30~45 天复购率',
      formula: '前 30~45 天买过口粮茶且本期再次购买客户数 ÷ 前期购买客户总数',
      healthy: '≥ 28%',
      diagnose: '口粮茶（传统高碎/满天星高碎）是品牌的稳压器！低于 20% 马上查产品品控或启动【剧本五】，给快喝完的老客发「两罐包邮补贴券」。'
    },
    {
      name: '会员储值渗透率',
      formula: '账户内曾充值或有储值余额的活跃消费会员 ÷ 全部活跃消费会员',
      healthy: '18% ~ 25%',
      diagnose: '低于 15% 时，重点检查门店收银台与茶艺师话术：是不是客人买 ¥500 以上礼盒或喝雅间茶时，店员忘了顺口推一把「充 1000 送 150 当场就能直接抵掉这单」？'
    },
    {
      name: '津卫茶使活跃动销率',
      formula: '当月至少产生 1 笔有效带货订单的茶使人数 ÷ 总茶使人数',
      healthy: '≥ 15%',
      diagnose: '大量茶使只领身份不转发？说明①缺少好发圈的现成短文案和实拍海报（快去【素材中心】补弹药）；②主推款只有低毛利小样、茶使算完觉得不值当转。'
    },
    {
      name: '营销补贴率（防资损红线）',
      formula: '(优惠券抵扣总额 + 积分抵现总额 + 储值赠金摊销) ÷ 实收 GMV × 100%',
      healthy: '8% ~ 12%（警戒线 ≤ 16%）',
      diagnose: '一旦单日突然冲破 18%：立刻进后台排查是不是某张大额券配置错了适用商品范围（比如把 50 元无门槛券绑到了 58 元满天星高碎上），立刻停券！'
    }
  ];

  var FAQS = [
    {
      tag: '促销止损',
      q: '01｜手抖把优惠券门槛设错了（比如「满300减50」设成了「满51减50」），已经领出去几百张怎么办？',
      a: '千万别慌，按三步极速止损：① 马上进后台【优惠券管理】点击该批次【紧急停止发放/下架】，先断绝新增领取；② 在风控工具点击【批量作废该批次未核销券】，系统自动给已领客户下发温和的勘误致歉通知并补发一张正确的满减券；③ 因为引擎底层焊死了「最低实付 ¥0.01 + 不与秒杀品叠加」，已经极少数下单占库存的，客服电话致歉协商撤单补礼盒小样即可，不会出现海量零元购崩溃事故。'
    },
    {
      tag: '茶社现场',
      q: '02｜客人订了五大道「直沽厅」14:00 的雅间，提前 1 小时突然来电话说堵车/家里有事要改到明天，系统规定 2 小时内退订扣 50% 定金，店长现场怎么破？',
      a: '制度要刚性，服务也要有天津卫的人情味。规则上用户在自己手机端自助取消依然严格按 2 小时内扣 50% 执行（防恶意随便退改）。但如果是真遇突发情况且提前致电打招呼的客人，店长可在【门店工作台 → 茶社预约单】核实通话后，使用门店月度保留额度点击【门店特批顺延改期 / 免扣全额退改】（系统自动留存店长操作人与原因日志），既守住规则又留住了老熟客口碑。'
    },
    {
      tag: '分销售后',
      q: '03｜顾客通过「津卫茶使」分享的海报买了「直沽香针礼盒」，签收第 4 天又申请退货了，佣金会误发出去吗？',
      a: '一分钱都不会错发！因为系统严格执行「T+7 清结算保护」：订单确认收货后必须安稳度过 7 天无理由售后期，这笔钱才会从「待结算」解冻进茶使的「可提现钱包」。只要顾客在第 7 天前退款成功，系统同一秒自动扣回这笔「待结算佣金」，茶使后台明明白白显示「订单售后退款·佣金已取消」，绝无套佣风险。'
    },
    {
      tag: '会员储值',
      q: '04｜客人充了「充 ¥1000 送 ¥150」的会员储值卡，喝了两次茶花了 ¥200，突然要求把剩下的钱全退了，怎么算最公平？',
      a: '按《单用途商业预付卡储值协议》「退本不退赠、按比例折算」原则处理：系统财务后台自动算清该卡总实付充值本金、累计已消耗金额中属于实付本金的折算部分，只退还「剩余未消耗的实付本金」原路退回微信零钱；所有赠送的 ¥150 赠金以及充卡附赠的未核销雅间券同步回收作废，保证品牌绝不倒贴赠金。'
    },
    {
      tag: '防薅风控',
      q: '05｜做「新人满 99 减 20」或「9.9 元茶样尝鲜包」活动时，最怕职业羊毛党拿几十个微信小号来薅，系统怎么防？',
      a: '系统有三道防薅门神：① 新人券领取和下单校验「微信 OpenID + 实名手机号 + 设备风险指纹」三重绑定，同一手机号换微信号直接拦截提示已是老朋友；② 新人券与秒杀品、拼团价严格互斥且全单最低实付 ¥0.01，堵死负利漏洞；③ 特价引流品支持配置「同一收货地址/同一自提电话 7 天内限购 1~2 件」，黄牛就算买通多个手机号填同一个收货地址也下不了单。'
    },
    {
      tag: '线下引流',
      q: '06｜每天来御品轩旗舰馆和五大道门店直接推门买茶的中老年老客特别多，他们平时只扫收款码直接付钱，怎么把他们沉淀成小程序会员？',
      a: '别生硬让大爷大妈下载注册，用「买单顺手礼」两步无感转线上：① 把收银台立牌换成「老津衛门店专属太阳码」，店员微笑说一句：「叔/姨，您扫这个码直接结账，今天顺便免费领一袋 50g 传统高碎尝鲜包（或下回立减 10 元券），积分自动存手机里！」；② 客人扫码授权手机号 1 秒即成为 Lv.1 会员，同时自动打上「归属门店：御品轩」标签，从此每次在店里买茶都能自动累计成长值升级享折扣。'
    },
    {
      tag: '门店换货',
      q: '07｜客人在线上买了 2 罐「满天星高碎」选了五大道自提，到店后看上了「茉莉云芽」礼盒想现场补差价换着拿，店员能口头直接换吗？',
      a: '严禁店员不走系统私下把货换走！否则五大道门店后台的「满天星高碎」和「茉莉云芽」自提库存全都会乱套，导致下一位网上自提客无货可拿。正确 1 分钟做法是：店员当面指导客人在手机原订单点【未核销极速退款】（自提未核销秒退原路），同时直接扫码店内货架上的「茉莉云芽」自提现货码重新下单核销，钱货两清、库存分毫不差！'
    },
    {
      tag: '活动运营',
      q: '08｜周六「手工窨花拼配体验课」设了 6 人成团，结果到周五还差 1 个人才够 6 人，眼看 24 小时节点一到系统要自动流团退钱了，但门店其实愿意照常开课怎么办？',
      a: '可以在自动流团前抢救保班！运营只要赶在「开课前 24 小时流团校验线」触发之前，进入【非遗活动管理】找到这一场次，把最低成团人数临时从 6 人调低为 5 人（或者直接点击【人工确认成团】），系统就会锁定场次不再流团退款，同时给已报名的 5 位茶友准点发送「已成团·期待您明天光临」提醒！'
    },
    {
      tag: '分销激励',
      q: '09｜已经招募了 100 多位「津卫茶使」，但发现大部分人领了身份从来不发推广，怎么才能让茶使真正动起来卖货？',
      a: '运营记住一句话：「不要指望茶使自己写文案拍照片」。每周二/周五在后台【茶使素材中心】提前塞好 3 套现成弹药——1 张带非遗金句的九宫格原图 + 1 段 60 字像真人发朋友圈的话术（比如「喝了一辈子老津卫的高碎，这次新品一周茶饮带到办公室泡着太香了…」）。茶使打开小程序点一下【一键存图+复制文案】，3 秒转出去就能出单，动销率立竿见影翻倍！'
    },
    {
      tag: '规则解释',
      q: '10｜客人刚往会员卡里充了 ¥2000，马上一脸疑惑来问：「我不是应该直接升到 Lv.3 窨香知音了吗，怎么页面上还显示 Lv.1 初见茶客？」客服怎么回答？',
      a: '这是保护品牌不被「充钱刷等级再退卡」套利的黄金规则，但客服回答要有温度：可以这样温柔回复茶友——「您好！您充值的 2000 元本金和 280 元赠金已经全额安稳存进您的茶金账户啦！按照咱们老津衛非遗会员章程，成长值是跟您实实在在品茗买茶的每一次消费挂钩的；只要您接下来用储值卡买茶、或者约茶社雅间到店核销，每次扣款的瞬间系统都会立刻给您涨成长值，很快就能解锁 92 折和生日双倍礼遇哦！」'
    }
  ];

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.ops-root { display: flex; flex-direction: column; gap: 28px; }',
      '.ops-block { scroll-margin-top: 84px; }',
      '.ops-block-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 16px; border-bottom: 1px solid var(--border-subtle, #E4DFD3); padding-bottom: 10px; }',
      '.ops-block-title { margin: 0; font-size: 1.25rem; font-weight: 700; color: var(--bg-ink, #192E28); display: flex; align-items: center; gap: 10px; }',
      '.ops-block-num { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 6px; background: var(--accent-gold, #B68F4C); color: #FFFFFF; font-size: 0.85rem; font-weight: 700; flex-shrink: 0; }',
      '.ops-block-desc { margin: 0; font-size: 0.9rem; color: var(--ink-secondary, #52615A); }',
      /* Translation Deck */
      '.ops-trans-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }',
      '.ops-trans-card { border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 10px; padding: 15px 16px; background: #FFFDF9; display: flex; flex-direction: column; gap: 10px; transition: border-color 0.16s ease, box-shadow 0.16s ease; }',
      '.ops-trans-card:hover { border-color: var(--accent-gold, #B68F4C); box-shadow: 0 4px 12px rgba(25, 46, 40, 0.06); }',
      '.ops-trans-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }',
      '.ops-trans-tech { font-size: 0.95rem; font-weight: 700; color: var(--bg-ink, #192E28); display: inline-flex; align-items: center; gap: 6px; }',
      '.ops-trans-plain { margin: 0; font-size: 0.88rem; line-height: 1.65; color: var(--ink-primary, #1F2925); padding-top: 8px; border-top: 1px dashed var(--border-subtle, #E4DFD3); }',
      /* Playbooks */
      '.ops-pb-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }',
      '.ops-pb-tab { padding: 9px 14px; border-radius: 8px; border: 1px solid var(--border-subtle, #E4DFD3); background: var(--bg-card, #FFFFFF); color: var(--ink-primary, #1F2925); font-size: 0.88rem; font-weight: 600; cursor: pointer; transition: all 0.18s ease; }',
      '.ops-pb-tab:hover { border-color: var(--accent-gold, #B68F4C); background: var(--accent-gold-soft, #FBF5E8); }',
      '.ops-pb-tab.is-active { background: var(--bg-ink, #192E28); color: #FBF5E8; border-color: var(--bg-ink, #192E28); }',
      '.ops-pb-panel { border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 12px; padding: 20px; background: var(--bg-card, #FFFFFF); }',
      '.ops-pb-hero { padding: 14px 16px; border-radius: 10px; background: #F7F4EC; border-left: 4px solid var(--accent-gold, #B68F4C); margin-bottom: 16px; }',
      '.ops-pb-hero h4 { margin: 0 0 6px 0; font-size: 1.1rem; color: var(--bg-ink, #192E28); }',
      '.ops-pb-meta { margin: 0 0 4px 0; font-size: 0.87rem; color: var(--ink-secondary, #52615A); line-height: 1.5; }',
      '.ops-pb-badges { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; align-items: center; }',
      '.ops-pb-grid { display: grid; grid-template-columns: 1.35fr 1fr; gap: 16px; }',
      '.ops-pb-box { border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 10px; padding: 15px 16px; background: #FFFFFF; }',
      '.ops-pb-box h5 { margin: 0 0 10px 0; font-size: 0.94rem; color: var(--bg-ink, #192E28); }',
      '.ops-step-list { margin: 0; padding-left: 0; list-style: none; display: flex; flex-direction: column; gap: 10px; }',
      '.ops-step-item { font-size: 0.87rem; line-height: 1.6; color: var(--ink-primary, #1F2925); background: #FAF8F2; padding: 9px 12px; border-radius: 8px; border-left: 3px solid var(--accent-jade, #2E6B56); }',
      '.ops-roi-box { margin-top: 12px; padding: 12px 14px; border-radius: 8px; background: #EDF3EE; color: #1B4838; font-size: 0.86rem; line-height: 1.6; }',
      /* Control Matrix & KPI */
      '.ops-filter-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; align-items: center; justify-content: space-between; }',
      '.ops-filter-group { display: flex; flex-wrap: wrap; gap: 8px; }',
      '.ops-pill-btn { padding: 6px 13px; border-radius: 999px; border: 1px solid var(--border-subtle, #E4DFD3); background: #FFFFFF; color: var(--ink-secondary, #52615A); font-size: 0.84rem; cursor: pointer; transition: all 0.16s ease; }',
      '.ops-pill-btn.is-active { background: var(--accent-jade, #2E6B56); color: #FFFFFF; border-color: var(--accent-jade, #2E6B56); font-weight: 600; }',
      '.ops-table-wrap { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 10px; background: #FFFFFF; }',
      '.ops-table { width: 100%; min-width: 720px; border-collapse: collapse; text-align: left; font-size: 0.87rem; }',
      '.ops-table th { background: #F2EEE4; color: var(--bg-ink, #192E28); padding: 11px 14px; border-bottom: 2px solid var(--border-subtle, #E4DFD3); font-weight: 700; }',
      '.ops-table td { padding: 11px 14px; border-bottom: 1px solid var(--border-subtle, #E4DFD3); vertical-align: top; line-height: 1.55; }',
      '.ops-table tr:last-child td { border-bottom: none; }',
      '.ops-table tr:hover td { background: #FAF8F2; }',
      '.ops-kpi-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }',
      '.ops-kpi-card { border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 10px; padding: 15px 16px; background: #FFFFFF; display: flex; flex-direction: column; gap: 8px; }',
      '.ops-kpi-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }',
      '.ops-kpi-top h4 { margin: 0; font-size: 1rem; color: var(--bg-ink, #192E28); }',
      '.ops-kpi-formula { font-size: 0.83rem; color: var(--ink-secondary, #52615A); background: #F7F4EC; padding: 6px 10px; border-radius: 6px; }',
      '.ops-kpi-diag { margin: 0; font-size: 0.86rem; line-height: 1.55; color: var(--ink-primary, #1F2925); }',
      /* FAQ Accordion */
      '.ops-faq-tools { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; }',
      '.ops-faq-list { display: flex; flex-direction: column; gap: 10px; }',
      '.ops-faq-item { border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 10px; background: #FFFFFF; overflow: hidden; transition: border-color 0.16s ease; }',
      '.ops-faq-item.is-open { border-color: var(--accent-gold, #B68F4C); }',
      '.ops-faq-trigger { width: 100%; border: none; background: transparent; padding: 14px 16px; text-align: left; display: flex; align-items: center; justify-content: space-between; gap: 12px; cursor: pointer; font-size: 0.94rem; font-weight: 700; color: var(--bg-ink, #192E28); }',
      '.ops-faq-trigger:hover { background: #FAF8F2; }',
      '.ops-faq-left { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }',
      '.ops-faq-arrow { font-size: 0.85rem; color: var(--ink-muted, #7C8B84); transition: transform 0.2s ease; flex-shrink: 0; }',
      '.ops-faq-item.is-open .ops-faq-arrow { transform: rotate(180deg); color: var(--accent-crimson, #A83B2E); }',
      '.ops-faq-body { display: none; padding: 14px 18px; font-size: 0.88rem; line-height: 1.68; color: var(--ink-primary, #1F2925); border-top: 1px dashed var(--border-subtle, #E4DFD3); background: #FFFDF9; }',
      '.ops-faq-item.is-open .ops-faq-body { display: block; }',
      '@media (max-width: 1024px) {',
      '  .ops-trans-grid, .ops-pb-grid, .ops-kpi-grid { grid-template-columns: 1fr; }',
      '}',
      '@media print {',
      '  .ops-pb-tabs, .ops-filter-row, .ops-faq-tools { display: none !important; }',
      '  .ops-faq-body { display: block !important; }',
      '  .ops-table-wrap { overflow: visible !important; }',
      '  .ops-table { min-width: 0 !important; font-size: 11px; }',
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

  function renderPlaybookPanel(pbId) {
    var pb = PLAYBOOKS.find(function (x) { return x.id === pbId; }) || PLAYBOOKS[0];
    var badgesHtml = pb.badges.map(function (b) {
      return '<span class="ljw-badge ljw-badge--jade">' + escapeHtml(b) + '</span>';
    }).join('');

    var stepsHtml = pb.steps.map(function (st) {
      return '<li class="ops-step-item">' + escapeHtml(st) + '</li>';
    }).join('');

    return (
      '<div class="ops-pb-hero">' +
        '<h4>' + escapeHtml(pb.title) + '</h4>' +
        '<p class="ops-pb-meta"><strong>① 适用时机：</strong>' + escapeHtml(pb.timing.replace(/^适用时机：/, '')) + '</p>' +
        '<p class="ops-pb-meta"><strong>🎯 核心目标：</strong>' + escapeHtml(pb.goal.replace(/^核心目标：/, '')) + '</p>' +
      '</div>' +
      '<div class="ops-pb-badges"><strong style="font-size:0.86rem;color:var(--bg-ink,#192E28);">② 调用的系统能力组合：</strong>' + badgesHtml + '</div>' +
      '<div class="ops-pb-grid">' +
        '<div class="ops-pb-box">' +
          '<h5>③ 运营后台 1-2-3-4 实操配置清单</h5>' +
          '<ol class="ops-step-list">' + stepsHtml + '</ol>' +
        '</div>' +
        '<div class="ops-pb-box">' +
          '<h5>④ 用户端体感路径与预期 ROI 钩子</h5>' +
          '<p style="margin:0;font-size:0.87rem;line-height:1.65;color:var(--ink-primary,#1F2925);">' + escapeHtml(pb.journey) + '</p>' +
          '<div class="ops-roi-box"><strong>📈 ' + escapeHtml(pb.roiHook.split('：')[0]) + '：</strong>' + escapeHtml(pb.roiHook.split('：').slice(1).join('：')) + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderControlRows(ownerFilter) {
    var rows = CONTROL_MATRIX.filter(function (row) {
      return ownerFilter === 'all' || row.owner === ownerFilter;
    });
    return rows.map(function (row) {
      var badgeCls = row.owner === 'ops' ? 'ljw-badge--jade' : row.owner === 'dev' ? 'ljw-badge--gold' : 'ljw-badge--crimson';
      return (
        '<tr>' +
          '<td><strong>' + escapeHtml(row.item) + '</strong></td>' +
          '<td><span class="ljw-badge ' + badgeCls + '">' + escapeHtml(row.ownerLabel) + '</span></td>' +
          '<td>' + escapeHtml(row.where) + '</td>' +
          '<td>' + escapeHtml(row.time) + '</td>' +
          '<td>' + escapeHtml(row.note) + '</td>' +
        '</tr>'
      );
    }).join('');
  }

  function render() {
    var transHtml = TRANSLATIONS.map(function (t) {
      return (
        '<div class="ops-trans-card">' +
          '<div class="ops-trans-top">' +
            '<span class="ops-trans-tech">⚙️ ' + escapeHtml(t.techName) + '</span>' +
            '<span class="ljw-badge ' + t.valueCls + '">' + escapeHtml(t.valueBadge) + '</span>' +
          '</div>' +
          '<div style="font-size:0.78rem;color:var(--ink-muted,#7C8B84);">所属模块：' + escapeHtml(t.moduleTag) + '</div>' +
          '<p class="ops-trans-plain"><strong>给运营的话：</strong>' + escapeHtml(t.plainWords) + '</p>' +
        '</div>'
      );
    }).join('');

    var pbTabsHtml = PLAYBOOKS.map(function (pb, idx) {
      return (
        '<button type="button" class="ops-pb-tab' + (idx === 0 ? ' is-active' : '') + '" data-pb-id="' + pb.id + '" aria-selected="' + (idx === 0 ? 'true' : 'false') + '">' +
          escapeHtml(pb.tabLabel) +
        '</button>'
      );
    }).join('');

    var kpiHtml = KPI_DICT.map(function (k) {
      return (
        '<div class="ops-kpi-card">' +
          '<div class="ops-kpi-top">' +
            '<h4>' + escapeHtml(k.name) + '</h4>' +
            '<span class="ljw-badge ljw-badge--gold">健康水位：' + escapeHtml(k.healthy) + '</span>' +
          '</div>' +
          '<div class="ops-kpi-formula"><strong>怎么算：</strong>' + escapeHtml(k.formula) + '</div>' +
          '<p class="ops-kpi-diag"><strong>异动先查哪里：</strong>' + escapeHtml(k.diagnose) + '</p>' +
        '</div>'
      );
    }).join('');

    var faqHtml = FAQS.map(function (f, idx) {
      var isOpen = idx === 0;
      return (
        '<div class="ops-faq-item ljw-accordion-item' + (isOpen ? ' is-open' : '') + '" data-faq-item>' +
          '<button type="button" class="ops-faq-trigger ljw-accordion-trigger" data-faq-toggle aria-expanded="' + (isOpen ? 'true' : 'false') + '">' +
            '<span class="ops-faq-left">' +
              '<span class="ljw-badge ljw-badge--ink">' + escapeHtml(f.tag) + '</span>' +
              '<span>' + escapeHtml(f.q) + '</span>' +
            '</span>' +
            '<span class="ops-faq-arrow">▼</span>' +
          '</button>' +
          '<div class="ops-faq-body ljw-accordion-body">' + escapeHtml(f.a) + '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="ops-root">' +
        '<div class="ljw-callout ljw-ops-focus">' +
          '<strong>🍵 写给老津衛品牌运营与门店店长的一封信：</strong>这套微信小程序不是摆在展厅里的花架子，而是帮五大道茶社、御品轩旗舰馆和线上商城「多卖茶、少撞桌、稳留客、不亏钱」的顺手工具。下面没有难懂的代码黑话，直接按「怎么听懂、照哪套剧本打仗、自己能改啥、每天盯哪几个数、遇急事咋处理」五步拿走就用！' +
        '</div>' +

        /* 1. 一页听懂翻译台 */
        '<div id="ops-translate" class="ops-block ljw-card">' +
          '<div class="ops-block-head">' +
            '<h3 class="ops-block-title"><span class="ops-block-num">01</span>「一页听懂」技术能力 → 运营人话翻译台</h3>' +
            '<p class="ops-block-desc">把产研方案里的专业术语直接翻成卖茶和管店的大白话</p>' +
          '</div>' +
          '<div class="ops-trans-grid">' + transHtml + '</div>' +
        '</div>' +

        /* 2. 5 大高频运营实战剧本 */
        '<div id="ops-playbooks" class="ops-block ljw-card">' +
          '<div class="ops-block-head">' +
            '<h3 class="ops-block-title"><span class="ops-block-num">02</span>5 大高频运营实战剧本（可照单抓药）</h3>' +
            '<p class="ops-block-desc">切换不同销售场景，直接照着后台 1-2-3-4 步配置即可开干</p>' +
          '</div>' +
          '<div class="ops-pb-tabs" role="tablist">' + pbTabsHtml + '</div>' +
          '<div class="ops-pb-panel" data-ops-pb-panel>' + renderPlaybookPanel(PLAYBOOKS[0].id) + '</div>' +
        '</div>' +

        /* 3. 运营自助可控 vs 产研依赖边界速查表 */
        '<div id="ops-control" class="ops-block ljw-card">' +
          '<div class="ops-block-head">' +
            '<h3 class="ops-block-title"><span class="ops-block-num">03</span>运营自助可控 vs 产研依赖边界速查表</h3>' +
            '<p class="ops-block-desc">一秒分清哪些事运营自己后台点几下就能改，哪些事需要提开发需求单</p>' +
          '</div>' +
          '<div class="ops-filter-row">' +
            '<div class="ops-filter-group" role="group" aria-label="权限归属筛选">' +
              '<button type="button" class="ops-pill-btn is-active" data-ctrl-filter="all">全部事项 (11)</button>' +
              '<button type="button" class="ops-pill-btn" data-ctrl-filter="ops">🟢 运营自助秒改 (7)</button>' +
              '<button type="button" class="ops-pill-btn" data-ctrl-filter="dev">🔴 需提产研排期 (3)</button>' +
              '<button type="button" class="ops-pill-btn" data-ctrl-filter="ban">⛔ 红线永久禁区 (1)</button>' +
            '</div>' +
          '</div>' +
          '<div class="ops-table-wrap">' +
            '<table class="ops-table">' +
              '<thead><tr><th style="width:27%;">运营日常变更诉求</th><th style="width:17%;">谁能改 / 权限</th><th style="width:21%;">操作入口位置</th><th style="width:14%;">生效时效</th><th style="width:21%;">注意事项</th></tr></thead>' +
              '<tbody data-ops-ctrl-body>' + renderControlRows('all') + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +

        /* 4. 运营日常必看核心指标字典 */
        '<div id="ops-kpi" class="ops-block ljw-card">' +
          '<div class="ops-block-head">' +
            '<h3 class="ops-block-title"><span class="ops-block-num">04</span>运营日常必看核心指标字典（KPI 看板说明书）</h3>' +
            '<p class="ops-block-desc">早会 5 分钟看这 8 个数，哪里红了先查哪里一清二楚</p>' +
          '</div>' +
          '<div class="ops-kpi-grid">' + kpiHtml + '</div>' +
        '</div>' +

        /* 5. 运营实战高频 10 问 FAQ 手风琴 */
        '<div id="ops-faq" class="ops-block ljw-card">' +
          '<div class="ops-block-head">' +
            '<h3 class="ops-block-title"><span class="ops-block-num">05</span>运营实战高频 10 问（应急处理手风琴）</h3>' +
            '<p class="ops-block-desc">遇到发错券、客人临时改房、退货佣金、线下引流等头疼问题时随时点开救急</p>' +
          '</div>' +
          '<div class="ops-faq-tools">' +
            '<span style="font-size:0.85rem;color:var(--ink-secondary,#52615A);">点击任意问题展开完整处理步骤（默认展开第 1 题）</span>' +
            '<div style="display:flex;gap:8px;">' +
              '<button type="button" class="ops-pill-btn" data-faq-expand-all="open">全部展开</button>' +
              '<button type="button" class="ops-pill-btn" data-faq-expand-all="close">全部收起</button>' +
            '</div>' +
          '</div>' +
          '<div class="ops-faq-list ljw-accordion">' + faqHtml + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function init(containerEl) {
    if (!containerEl) return;
    injectStyles();

    var pbPanel = containerEl.querySelector('[data-ops-pb-panel]');
    var ctrlBody = containerEl.querySelector('[data-ops-ctrl-body]');

    containerEl.addEventListener('click', function (e) {
      var pbBtn = e.target.closest('[data-pb-id]');
      if (pbBtn && containerEl.contains(pbBtn) && pbPanel) {
        var pbId = pbBtn.getAttribute('data-pb-id');
        var allPbBtns = containerEl.querySelectorAll('[data-pb-id]');
        for (var i = 0; i < allPbBtns.length; i++) {
          var isActive = allPbBtns[i] === pbBtn;
          allPbBtns[i].classList.toggle('is-active', isActive);
          allPbBtns[i].setAttribute('aria-selected', isActive ? 'true' : 'false');
        }
        pbPanel.innerHTML = renderPlaybookPanel(pbId);
        return;
      }

      var ctrlBtn = e.target.closest('[data-ctrl-filter]');
      if (ctrlBtn && containerEl.contains(ctrlBtn) && ctrlBody) {
        var filter = ctrlBtn.getAttribute('data-ctrl-filter');
        var allCtrlBtns = containerEl.querySelectorAll('[data-ctrl-filter]');
        for (var j = 0; j < allCtrlBtns.length; j++) {
          allCtrlBtns[j].classList.toggle('is-active', allCtrlBtns[j] === ctrlBtn);
        }
        ctrlBody.innerHTML = renderControlRows(filter);
        return;
      }

      var faqToggle = e.target.closest('[data-faq-toggle]');
      if (faqToggle && containerEl.contains(faqToggle)) {
        var item = faqToggle.closest('[data-faq-item]');
        if (item) {
          var openNow = !item.classList.contains('is-open');
          item.classList.toggle('is-open', openNow);
          faqToggle.setAttribute('aria-expanded', openNow ? 'true' : 'false');
        }
        return;
      }

      var expandAllBtn = e.target.closest('[data-faq-expand-all]');
      if (expandAllBtn && containerEl.contains(expandAllBtn)) {
        var shouldOpen = expandAllBtn.getAttribute('data-faq-expand-all') === 'open';
        var faqItems = containerEl.querySelectorAll('[data-faq-item]');
        for (var k = 0; k < faqItems.length; k++) {
          faqItems[k].classList.toggle('is-open', shouldOpen);
          var trg = faqItems[k].querySelector('[data-faq-toggle]');
          if (trg) trg.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
        }
      }
    });
  }

  window.LJW_MODULES.operations = {
    id: 'operations',
    navLabel: '运营实战手册',
    title: '面向运营人员的功能与能力实战手册',
    subtitle: '说人话的系统能力翻译、五大爆单运营剧本、自助边界速查、指标字典与实战应急十问',
    subAnchors: [
      { id: 'ops-translate', label: '一页听懂翻译台' },
      { id: 'ops-playbooks', label: '5大运营实战剧本' },
      { id: 'ops-control', label: '自助与产研边界表' },
      { id: 'ops-kpi', label: '核心KPI指标字典' },
      { id: 'ops-faq', label: '运营实战高频10问' }
    ],
    render: render,
    init: init
  };
})();
