(function () {
  'use strict';

  window.LJW_MODULES = window.LJW_MODULES || {};

  var STYLE_ID = 'ljw-arch-styles';

  var LOOP_STAGES = [
    {
      step: '01',
      title: '品牌内容种草',
      badge: '引流入口',
      badgeTone: 'crimson',
      carrier: '非遗故事专栏 · 张津生 40+ 拼配配方档案 · 2018达沃斯/天津礼物/奥凯航空/棉.tea 专题',
      action: '认知「北方第一香」与「杀口」风味差异，领新人券或查询附近茶社',
      kpi: '内容→商详/预约点击率 ≥ 18%'
    },
    {
      step: '02',
      title: '线上购茶与茶社体验',
      badge: '双履约转化',
      badgeTone: 'jade',
      carrier: '茶坊商城（口粮高碎/一周茶饮/非遗礼盒快递或门店自提吧台）+ 五大道/御品轩雅间散座',
      action: '线上购「满天星高碎」等口粮自提，或订「直沽厅」「海河阁」付定金到店核销',
      kpi: '门店自提占比 ≥ 28% · 雅间核销率 ≥ 90%'
    },
    {
      step: '03',
      title: '沙龙活动强互动',
      badge: '深度沉浸',
      badgeTone: 'gold',
      carrier: '非遗拼配品鉴会 · 手工窨花体验课 · 津味相声茶会 · 24节气雅集 · 企业沙龙',
      action: '轻客单活动引流到店体验拼配技艺，茶艺师现场种草「直沽香针」等高端礼盒',
      kpi: '沙龙签到率 ≥ 85% · 7日正价转化 ≥ 22%'
    },
    {
      step: '04',
      title: '四级会员储值沉淀',
      badge: '留存锁客',
      badgeTone: 'ink',
      carrier: 'Lv.1 初见茶客 → Lv.2 津门雅士 → Lv.3 窨香知音 → Lv.4 津卫茶主 + 储值赠礼',
      action: '商城/茶社/活动实付金额统一累计成长值与积分，储值赠雅间券锁定高净值老客',
      kpi: '会员复购率 ≥ 38% · 储值复消费率 ≥ 75%'
    },
    {
      step: '05',
      title: '优惠精准促活',
      badge: '高频唤醒',
      badgeTone: 'gold',
      carrier: '6类场景券 · 限时促销与互斥计价引擎 · 高碎30天消耗周期订阅消息唤醒',
      action: '针对「满天星高碎」饮用周期推送复购券，工作日向五大道茶社客群推闲时雅间券',
      kpi: '发券核销率 ≥ 32% · 客单价提升 +18%'
    },
    {
      step: '06',
      title: '津卫茶使社交裂变',
      badge: '合规扩圈',
      badgeTone: 'crimson',
      carrier: '带参太阳码海报 · 一级直推佣金 + 二级团队管理奖（T+7 微信零钱结算）',
      action: '老茶客与「棉.tea」年轻客群一键分享商品赚佣金，首次点击锁客回流第01/02环',
      kpi: '裂变新客占比 ≥ 20% · K-Factor ≥ 1.15'
    }
  ];

  var LOOP_CONVERSION_TABLE = [
    {
      transition: '种草浏览 → 商城/订座动作',
      trigger: '非遗配方溯源卡直挂对应茶叶 SKU；附近门店距您几公里胶囊直跳订座',
      opsLever: '首页 Banner 轮播、视频号挂载商品/活动太阳码、新人 99-20 元首单礼包',
      metric: '首次访问转化率 ≥ 8.5%，内容跳转率 ≥ 18%'
    },
    {
      transition: '线下体验 → 线上会员资产沉淀',
      trigger: '到店自提核销 / 雅间开台 / 沙龙签到扫码瞬间触发成长值入账与复购券下发',
      opsLever: '门店自提吧台立牌引导扫码取茶；茶艺师企微承接雅间熟客与企业定制礼盒',
      metric: '到店客群小程序绑定率 ≥ 80%，次月复购率 ≥ 35%'
    },
    {
      transition: '高满意会员 → 津卫茶使主动分享',
      trigger: 'Lv.2+ 会员确认收货后弹窗提示“成为津卫茶使，分享「直沽香针」赚 ¥14.9+”',
      opsLever: '设置节气/年节高佣主推池、生成国风专属带参太阳码海报降低转发门槛',
      metric: '活跃会员茶使转化率 ≥ 12%，合格两级分销零违规投诉'
    }
  ];

  var ARCH_LAYERS = [
    {
      id: 'layer-1',
      level: '第 1 层',
      name: '触达交互层',
      en: 'Touchpoints & Portals',
      desc: '面向消费者、门店茶艺师与总部运营人员的三端操作入口',
      nodes: [
        {
          id: 'c-miniprogram',
          name: 'C 端微信小程序',
          tag: '消费者全场景端',
          summary: '承接品牌传播、茶坊购茶、双店订座、沙龙报名、会员权益、领券与茶使分享。',
          opsShort: '顾客手机打开即用的官方主阵地：看非遗故事、买高碎/礼盒、订雅间、攒积分、分享赚佣金全在这完成。',
          duties: [
            '提供 8 大核心场景页面：品牌首页、茶坊商城与商详、茶社空间预约、非遗活动报名、会员中心、领券与计价演示、津卫茶使中心、个人订单凭证。',
            '支持微信一键登录、LBS 就近门店推荐、微信支付/储值支付及太阳码参数解析还原分享关系。'
          ],
          ioFlow: {
            inputs: ['微信 OpenID/UnionID', 'LBS 经纬度定位', '太阳码 scene 参数（茶使ID/商品ID）'],
            outputs: ['商城/自提/订座/活动订单', '卡券领取与核销请求', '分享海报生成指令']
          },
          opsPlain: '这是老津衛面向所有茶客的“掌上旗舰馆”。无论是老天津卫买「传统高碎」到店自提，还是商务客人订御品轩「津门轩」雅间，或是年轻人冲着「棉.tea」打卡，都在这一个小程序里流转，不让流量散落到第三方平台。',
          wechatCaps: ['微信小程序原生视图/分包加载', '微信授权登录 & 手机号一键获取', 'WxPay 支付弹窗', '微信好友转发卡片']
        },
        {
          id: 'store-workbench',
          name: '门店核销工作台',
          tag: '店员 / 茶艺师移动端',
          summary: '五大道茶社与御品轩旗舰馆一线员工专用移动扫码核销与备货确认端。',
          opsShort: '店员和茶艺师用的“掌上收银核销机”：扫码交自提茶、刷码开雅间、活动签到，核完自动给顾客送成长值。',
          duties: [
            '聚合三大待核销队列：到店自提单（吧台取茶）、茶社雅间/散座预约单、非遗文化活动签到码。',
            '支持摄像头扫码核销与 6 位数字核销码手动输入，核销瞬间触发茶社开台状态变更与会员成长值入账。'
          ],
          ioFlow: {
            inputs: ['顾客出示的核销二维码 / 6位数字码', '店员门店归属鉴权 Token'],
            outputs: ['核销完成状态回写', '自提备货完成事件（触发订阅消息）', '门店日结核销流水']
          },
          opsPlain: '以前线下核销靠纸质本记账、微信群发截图，容易漏单或算错会员积分。有了这个工作台，五大道店和御品轩的店员“扫一扫”就能确认备茶、放行入座，顾客离开时积分和复购券系统已经自动到账。',
          wechatCaps: ['wx.scanCode 扫码能力', '门店员工微信身份鉴权绑定', '核销后自动触发订阅消息']
        },
        {
          id: 'ops-admin',
          name: '总部运营管理后台',
          tag: 'Web 经营管理台',
          summary: '商品上下架、拼配故事维护、双仓库存、排期规则、卡券配置、分销结算与看板总控台。',
          opsShort: '运营、店长和财务坐镇的“大本营”：换海报、调高碎价格、开关雅间时段、发券、看全渠道营收都在这操作。',
          duties: [
            '可视化编排首页 Banner、非遗拼配故事与四大品类商品货架，独立维护总仓与双店自提库存。',
            '配置雅间可约时段与退改规则、4 级会员门槛、6 类卡券互斥策略、茶使单品佣金率及 T+7 财务审计报表。'
          ],
          ioFlow: {
            inputs: ['运营配置参数（商品/价格/时段/券/佣金）', '财务审计与导出指令'],
            outputs: ['实时生效的小程序前端配置', '定向发券任务', '全渠道 GMV 与门店经营驾驶舱']
          },
          opsPlain: '把日常高频改动的权力全部交给运营自己——春节上「上合礼叙」礼盒、清明推节气雅集、某天五大道茶社临时包场锁房，都不用找开发改代码，运营在后台点几下 1 分钟内全网同步生效。',
          wechatCaps: ['微信支付商户号对账单同步', 'wxacode 批量物料码导出', '企微活码配置下发']
        }
      ]
    },
    {
      id: 'layer-2',
      level: '第 2 层',
      name: '业务应用层',
      en: '7 Core Business Domains',
      desc: '直接对应老津衛 7 大核心业务域的场景化应用模块',
      nodes: [
        {
          id: 'app-content',
          name: '品牌文化内容',
          tag: '域1 · 非遗种草',
          summary: '张津生非遗拼配技艺、40+ 配方档案、达沃斯/天津礼物/棉.tea 专题与内容导购。',
          opsShort: '讲好“北方第一香”和“杀口”为什么与众不同，让用户先认品牌历史再买茶，把文化变成溢价力。',
          duties: [
            '承载非遗传承人张津生技艺长卷、40+ 拼配工艺解密与权威荣誉展馆。',
            '文章内嵌茶叶商品卡片与活动报名直达按钮，实现“看故事→直接下单/约课”零跳失转化。'
          ],
          ioFlow: {
            inputs: ['图文/短视频素材', '关联茶叶 SKU ID / 活动 ID'],
            outputs: ['富媒体专题流', '内容带货点击归因埋点']
          },
          opsPlain: '外地游客买「天津礼物」、年轻人买「棉.tea」、老茶客认「张津生监制」，都需要看得见的非遗背书。这个模块就是老津衛的线上非遗展厅兼内容导购员。',
          wechatCaps: ['视频号主页/视频挂载直跳', '图文富文本渲染', '内容卡片微信分享']
        },
        {
          id: 'app-mall',
          name: '全渠道茶坊商城',
          tag: '域2 · 线上线下售茶',
          summary: '覆盖经典口粮高碎、非遗礼盒、便携茶饮与文创周边，打通快递与到店自提。',
          opsShort: '核心卖茶窗口：支持快递寄全国，也支持线上下单、去五大道或御品轩自提吧台直接拎走，免等快递。',
          duties: [
            '提供四大分类货架、四维风味雷达（花香/醇厚/耐泡/回甘）与非遗拼配溯源卡。',
            '顶部显式切换「快递寄递 / 到店自提」，并支持「送TA心意」好友礼赠下单。'
          ],
          ioFlow: {
            inputs: ['履约方式选择', '门店 ID', '加购 SKU 列表'],
            outputs: ['统一结算单请求', '自提码生成或快递物流追踪']
          },
          opsPlain: '把「传统高碎」这种高频复购口粮茶和「津门八景」「上合礼叙」这类高端礼盒用不同展示逻辑卖好，同时让路过五大道的游客线上下单优惠买、吧台直接提货。',
          wechatCaps: ['微信地址库读取', '微信送礼分享卡片', '商品分享带参太阳码']
        },
        {
          id: 'app-teahouse',
          name: '茶社空间预约',
          tag: '域3 · 双店雅间订座',
          summary: '五大道茶社与御品轩旗舰馆的雅间（「直沽厅」「海河阁」「津门轩」）及散座分时预订。',
          opsShort: '解决线下“包间到店没位子、订了人没来空着浪费”的老大难，线上选房选时段付定金，到店抵茶资。',
          duties: [
            '展示双店未来 5 天内按 2 小时切分的房间可约状态，支持勾选茶点拼盘与非遗拼配讲解增值服务。',
            '自动执行提前 2 小时退改阶梯规则与爽约 3 次冻结约座风控。'
          ],
          ioFlow: {
            inputs: ['门店 ID', '日期与房间时段槽位', '增值服务勾选项'],
            outputs: ['占座定金订单', '预约核销凭证二维码']
          },
          opsPlain: '雅间资源每天只有几个黄金时段，是最金贵的线下产能。系统帮门店把「直沽厅」「海河阁」「津门轩」排得明明白白，顺便还能线上搭售茶点和非遗讲解提高客单价。',
          wechatCaps: ['LBS 算距门店排序', '腾讯地图导航拉起', '行前 2 小时订阅消息提醒']
        },
        {
          id: 'app-events',
          name: '非遗活动预约',
          tag: '域4 · 沙龙与雅集',
          summary: '非遗品鉴会、手工窨花拼配课、津味相声茶会、24 节气雅集与企业沙龙报名系统。',
          opsShort: '用相声茶会、手工拼配课把新客人请进店里坐下喝茶，活动有门槛、成团能自动退款、签到能发券转化。',
          duties: [
            '支持 5 大活动 IP 分类展示、余位实时进度条及会员等级准入校验（如 Lv.2 津门雅士专享）。',
            '支持最低成团人数校验（开场前 24h 未成团自动全额退）与现场电子签到码核销。'
          ],
          ioFlow: {
            inputs: ['活动 ID', '报名人信息与同行人数', '会员等级鉴权'],
            outputs: ['活动席位锁占', '电子签到码', '流团批量退款指令']
          },
          opsPlain: '老津衛的相声茶会和拼配体验课是极其稀缺的线下引流神器。这个模块帮运营把报名收款、人不够自动退费、到场扫码签到全流程自动化，活动结束后还能一键给参加者发正价买茶券。',
          wechatCaps: ['成团/流团状态订阅消息', '开场前通知提醒', '报名凭证服务卡片']
        },
        {
          id: 'app-member',
          name: '会员等级与权益',
          tag: '域5 · 成长与储值',
          summary: '4 级茶客成长体系、8 大分级权益矩阵、积分兑换尝鲜装及梯度储值赠礼。',
          opsShort: '让一次路过买茶变成长期熟客：喝得越多等级越高（初见茶客→津卫茶主），储值送茶资和雅间券锁住高价值客群。',
          duties: [
            '管理 Lv.1(0)→Lv.2(500)→Lv.3(2000)→Lv.4(6000) 成长跃迁与对应茶社 9 折、免邮、生日双倍积分等权益。',
            '提供积分兑换（如 500 积分换高碎尝鲜装）与充 ¥500 送 ¥60 / 充 ¥1000 送 ¥150+雅间券的储值档位。'
          ],
          ioFlow: {
            inputs: ['全渠道实付订单完成事件', '储值充值/消费请求', '积分兑换指令'],
            outputs: ['等级升降级通知', '权益资格校验结果', '储值与积分流水账单']
          },
          opsPlain: '把线上买茶和线下喝茶的会员身份打成一本账。重点防漏洞：充钱那一下不涨等级，真正花钱买茶或划卡喝茶才涨等级，避免有人充值刷到 Lv.4 拿完权益就退卡。',
          wechatCaps: ['微信会员卡包同步（可选）', '等级晋升模板消息', '微信支付储值专户结算']
        },
        {
          id: 'app-promo',
          name: '优惠营销引擎',
          tag: '域6 · 发券与促活',
          summary: '6 大类场景卡券领用、满减折扣互斥规则、口粮周期复购召回与资损封底保护。',
          opsShort: '给运营的“精准促单工具箱”：发新人券拉首单、发雅间券填闲时、给高碎老客发30天复购券，同时算死互斥不亏本。',
          duties: [
            '支持新人满减、会员专享满减、雅间抵扣券、免费品茗券、包邮券及单品折扣券一键领取。',
            '向 C 端自动推荐最优用券方案，并在结算前拦截超额抵扣或互斥叠用。'
          ],
          ioFlow: {
            inputs: ['用户身份/领券动作', '购物车商品与会员等级'],
            outputs: ['分步优惠明细（原价→折→券→积分→运费）', '卡券核销/退回状态']
          },
          opsPlain: '既能灵活搞促销，又不怕把老板家底赔进去——系统已经把“折扣券和满减券不能同时用”“积分最多抵30%”“最低付1分钱”焊死在底账里，运营尽管放心发券。',
          wechatCaps: ['微信优惠券过期提醒通知', '领券中心分享裂变卡片']
        },
        {
          id: 'app-dist',
          name: '社交分销裂变',
          tag: '域7 · 津卫茶使',
          summary: '零门槛茶使申请、国风带参海报、严格两级合规返佣及我的茶友锁客管理。',
          opsShort: '发动老茶客和企业文员当“津卫茶使”帮品牌卖礼盒：转发海报有人买就赚10%-15%佣金，绝不搞违规三级传销。',
          duties: [
            '提供茶使申请、主推高佣茶品货架、佣金资产看板（可提现/待结算/累计赚得）及我的茶友锁客清单。',
            '严格遵循“无入门费 + 一级直推佣金 + 二级团队管理奖”合规架构，支持过 T+7 售后期提现。'
          ],
          ioFlow: {
            inputs: ['茶使推广分享事件', '下级茶友订单核销/收货事件', '提现申请'],
            outputs: ['锁客关系图谱', 'T+7 冻结/解冻佣金流', '微信零钱到账回执']
          },
          opsPlain: '企业采购联系人、热心老天津卫茶友都是现成的推广员。零成本申请茶使后发个带太阳码的国风海报，朋友下单确认收货过 7 天，佣金直接进茶使微信零钱，激励最直接。',
          wechatCaps: ['太阳码无限量接口（绑定茶使ID）', '商家转账到零钱 API', '佣金到账订阅消息']
        }
      ]
    },
    {
      id: 'layer-3',
      level: '第 3 层',
      name: '共享业务中台层',
      en: 'Shared Domain Engines',
      desc: '保障多端数据一致、防超卖防刷单与精准计价结算的核心中台引擎',
      nodes: [
        {
          id: 'mid-catalog',
          name: '商品与多仓库存中心',
          tag: '防串货 · 占库15m',
          summary: '维护茶品 SPUs/SKUs、风味档案，并隔离总仓快递池与各茶社自提库存池。',
          opsShort: '管住货不卖超：总仓发快递的货和五大道/御品轩门店自提的货分开记账，下单先锁库存 15 分钟，不付钱自动放回货架。',
          duties: [
            '总仓快递库存与五大道茶社、御品轩旗舰馆自提库存物理隔离，支持分店独立预警补货。',
            '提交订单即预占库存 15 分钟（TTL），超时未支付自动回滚释放库存，防止恶意锁货。'
          ],
          ioFlow: {
            inputs: ['SKU 规格与门店仓 ID', '下单预占 / 支付扣减 / 超时取消指令'],
            outputs: ['实时可用库存快照', '低库存运营预警信号']
          },
          opsPlain: '防止出现“网上卖光了但店里还有货”或者“网上卖出一盒其实店里最后一盒刚被现场客人拎走”的尴尬，快递和自提各走各的库存池，15 分钟不付款自动释放给下一个客人。',
          wechatCaps: ['LBS 坐标匹配就近有货门店']
        },
        {
          id: 'mid-order',
          name: '统一订单与履约中心',
          tag: '四态合一单据流',
          summary: '收口商城快递、门店自提、雅间订座、沙龙报名四类订单状态机与核销/退款路由。',
          opsShort: '把卖茶叶、订房间、办活动、充储值的所有交易收成一张标准总账，每笔单子在哪一步、该谁发货/核销、退款走哪条路一目了然。',
          duties: [
            '统一状态机管理：待支付 → 待发货/待备货/待核销 → 已核销/已签收 → 已完成/售后退款中。',
            '为自提、订座、活动生成唯一防伪核销二维码与 6 位短码，并路由售后退款至微信原路或储值账户。'
          ],
          ioFlow: {
            inputs: ['各业务线创单请求', '门店扫码核销回执', '快递轨迹 / 退单申请'],
            outputs: ['统一订单主单/子单', '财务日对账明细', '支付原路退款指令']
          },
          opsPlain: '对内对账再也不用从四个表格里东拼西凑了。顾客买一罐「满天星高碎」和订一间「海河阁」雅间，底层都用同一套订单编号体系流转，财务每天对账只需要拉一张汇总表。',
          wechatCaps: ['微信支付统一下单 / 退款接口', '微信物流助手轨迹同步']
        },
        {
          id: 'mid-schedule',
          name: '时段排期与防重引擎',
          tag: '雅间/席位并发锁',
          summary: '处理茶社雅间 2h/3h 独占排期、非遗沙龙限额锁位、流团自动退与爽约计数熔断。',
          opsShort: '专门管“位置和时间”的调度官：保证同一晚的「直沽厅」不会被两个客人同时订走，活动人数不够开场前自动退钱。',
          duties: [
            '采用分布式行锁/槽位状态位管理双店雅间时段，确保高并发下“一房一时段一客”绝不撞单。',
            '内置定时任务引擎：沙龙开场前 24h 检查成团下限、雅间开场前 2h 扣费校验、超时 30m 释位记爽约。'
          ],
          ioFlow: {
            inputs: ['门店房间槽位请求', '活动余位扣减请求', '定时巡检触发器'],
            outputs: ['排期锁位结果', '流团批退列表', '爽约连续 3 次冻结名单']
          },
          opsPlain: '相当于最严谨的门店领班：订出去的雅间立刻锁死别人点不了；如果有人老放鸽子（连续 3 次爽约），自动限制他线上约座 7 天，保护真正想喝茶的熟客订得到包间。',
          wechatCaps: ['行前定时订阅消息触发', '异常流团原路自动退款通知']
        },
        {
          id: 'mid-member',
          name: '会员与储值积分账本',
          tag: '实付入账 · 复式防刷',
          summary: '复式记账管理会员成长值、储值本金与赠金、积分收支及退款逆向冲正。',
          opsShort: '会员的“电子存折”：花多少钱记多少成长值，退货时同步扣回积分和等级，充钱的本金和送的赠金分账清清楚楚。',
          duties: [
            '严格遵循“实付金额入账”原则：储值充值瞬间不送成长值，实际使用储值或微信支付消费完成时入账。',
            '退款发生时执行原子冲正：按比例扣回成长值与积分；若积分已被花掉则记负积分或从可退规则中扣减。'
          ],
          ioFlow: {
            inputs: ['订单核销/签收完成事件', '储值扣款请求', '订单全额/部分退款事件'],
            outputs: ['等级重算结果', '复式资金/积分流水表', '权益解锁态同步']
          },
          opsPlain: '以前做会员最怕“先充钱升顶级再申请退卡白嫖权益”，或者“买了高价礼盒刷完积分转头退货”。这本电子存折把每笔进出账死死盯住，绝不让薅羊毛的人钻空子。',
          wechatCaps: ['等级变动/积分到期订阅消息', '微信支付储值合规入账']
        },
        {
          id: 'mid-pricing',
          name: '营销计价与互斥引擎',
          tag: '固定瀑布 · ¥0.01封底',
          summary: '全局唯一算价中心，按固定优先级瀑布叠加计算，严格控制互斥、30%积分上限与最低支付底线。',
          opsShort: '绝对不会算错账的“智能收银员”：永远先算会员折、再用券、再抵积分，单笔积分最多抵3成，且死守底线至少付1分钱。',
          duties: [
            '硬编码计价优先级：限时活动价 → 会员等级折 → 优惠券 → 积分抵扣（≤实付30%）→ 免邮券 → 实付/储值扣款。',
            '强制执行券互斥规则（如折扣券与满减券互斥）与 ¥0.01 最低实付金额封底，杜绝资损风险。'
          ],
          ioFlow: {
            inputs: ['商品原价清单', '用户会员等级', '选中卡券与积分开关'],
            outputs: ['逐层优惠拆解账单', '互斥禁用提示原因', '校验签名后的应付总额']
          },
          opsPlain: '哪怕同时搞“双十一满减 + 会员9折 + 88折单品券 + 积分抵扣”，运营也不用担心叠出负数赔本。引擎在小程序结账页和后台预览用同一套算法，前后端永远严丝合缝。',
          wechatCaps: ['WxPay 金额签名防篡改校验']
        },
        {
          id: 'mid-settlement',
          name: '分销关系链与清结算引擎',
          tag: '合规2级 · T+7结算',
          summary: '管理津卫茶使树状关系（封死2级）、首触锁客归因、T+7 解冻台账及退款佣金追回。',
          opsShort: '给津卫茶使算奖金的“合规会计”：谁拉的新客锁谁，最多算两级绝不触碰三级红线，确认收货过 7 天没退货才让提现。',
          duties: [
            '关系图谱引擎强制校验深度 ≤ 2（一级直推佣金 + 二级团队管理奖），零入门费，彻底规避法律风险。',
            '订单完成后佣金进入「待结算冻结池」，满 T+7 无售后退款即自动解冻；若发生退款则实时作废对应冻结佣金。'
          ],
          ioFlow: {
            inputs: ['太阳码首次点击事件', '订单收货/核销/退款事件', '茶使提现申请'],
            outputs: ['锁客有效期记录', 'T+7 可提现分账台账', '商家转账到零钱执行单']
          },
          opsPlain: '最怕“客户退货了佣金却已经被推广员提走”或“分销层级踩红线”。这个引擎把 T+7 观察期和两级硬上限写进系统基因里，财务再也不用人工逐笔核对返佣表格。',
          wechatCaps: ['微信商家转账到零钱 API', '太阳码 scene 参数解析归因']
        }
      ]
    },
    {
      id: 'layer-4',
      level: '第 4 层',
      name: '微信生态与基础设施层',
      en: 'WeChat Capabilities & Infra',
      desc: '深度调用微信生态原生能力，实现免下载触达、合规资金下发与公私域流转',
      nodes: [
        {
          id: 'wx-auth',
          name: '微信登录与手机号一键授权',
          tag: 'OpenID / UnionID',
          summary: '基于微信原生授权实现 1 秒建档注册，打通小程序、公众号与视频号统一用户标识。',
          opsShort: '顾客不用填繁琐的注册表、不用收短信验证码，点一下授权就成为老津衛会员，流失率降到最低。',
          duties: [
            '通过 wx.login 静默建立 OpenID 会话，在购茶/预约/领券节点引导手机号一键授权绑定统一会员档案。',
            '绑定微信开放平台 UnionID，实现视频号、公众号粉丝与小程序消费数据同人归并。'
          ],
          ioFlow: {
            inputs: ['wx.login code', 'getPhoneNumber 动态令牌'],
            outputs: ['统一会员 UserID', 'JWT 会话凭证']
          },
          opsPlain: '降低顾客成为会员的第一道门槛：点两下就登录注册成功，还能把公众号粉丝、视频号观众和门店客人统统认成“同一个人”。',
          wechatCaps: ['wx.login', 'button open-type="getPhoneNumber"', 'UnionID 打通']
        },
        {
          id: 'wx-pay',
          name: '微信支付、分账与商家转账到零钱',
          tag: '合规资金底座',
          summary: '覆盖小程序收单、原路退款、储值收银及津卫茶使佣金合规自动打款到零钱。',
          opsShort: '钱进出全走微信官方通道：顾客买茶付钱秒到商户号，退定金原路 秒退，茶使提现直接打进对方微信零钱，财务合规好对账。',
          duties: [
            '对接 JSAPI 小程序支付与退款接口，支持雅间部分扣款（如 2h 内取消扣 50% 定金、其余 50% 原路退回）。',
            '对接「商家转账到零钱」API，审核通过的津卫茶使佣金自动化批量发放，无需人工手动转账。'
          ],
          ioFlow: {
            inputs: ['预支付交易单', '原路/部分退款金额', '茶使提现批次单'],
            outputs: ['微信支付流水号', '异步支付/退款回调', '零钱打款回执']
          },
          opsPlain: '资金不经过私人微信，全部由微信官方商户号收付，无论是退一半雅间定金，还是给几百位茶使发佣金，安全合规又省财务人力。',
          wechatCaps: ['微信支付 JSAPI V3', '原路退款 API', '商家转账到零钱']
        },
        {
          id: 'wx-msg',
          name: '微信订阅消息模板',
          tag: '低扰高触达唤醒',
          summary: '在备货完成、雅间临期、活动成团/流团、券将过期与佣金到账节点精准推送微信服务通知。',
          opsShort: '就像贴心的茶社管家在微信服务通知里发消息：茶备好了叫你来拿、雅间快到点提醒别迟到、高碎优惠券快到期提醒补货。',
          duties: [
            '在用户提交订单、报名活动、领券等高意愿时刻合规引导订阅一次/长期模板消息。',
            '由事件驱动自动下发：自提备妥通知、雅间开场前 2h 提醒、流团退款通知、佣金解冻通知。'
          ],
          ioFlow: {
            inputs: ['业务状态变更事件', '用户订阅授权凭证'],
            outputs: ['微信服务通知卡片（带回流小程序直链）']
          },
          opsPlain: '比发短信省钱而且打开率高得多！客人点开微信服务通知里的“您的满天星高碎已在御品轩备好”，一步就跳回核销码页面。',
          wechatCaps: ['wx.requestSubscribeMessage', '服务端订阅消息下发接口']
        },
        {
          id: 'wx-lbs',
          name: 'LBS 定位与门店导航',
          tag: '五大道 / 御品轩路由',
          summary: '自动测算顾客距五大道茶社与御品轩旗舰馆距离，推荐最优自提点并拉起地图导航。',
          opsShort: '顾客一打开茶社或自提页面，自动告诉他离五大道店还是古文化街御品轩更近，点一下直接打开微信地图导航到店。',
          duties: [
            '调用位置接口获取经纬度（拒绝授权时默认降级按城市排序展示全部门店），实时计算距店公里数。',
            '集成微信内置地图打开能力，一键展示门店具体门牌号（如和平区重庆道/南开区古文化街）与路线导航。'
          ],
          ioFlow: {
            inputs: ['用户经纬度 / 拒绝定位降级兜底'],
            outputs: ['距店距离排序门店表', '原生地图导航界面']
          },
          opsPlain: '来天津旅游的客人搞不清五大道和古文化街哪个离自己近，小程序自动算好距离，一键导航把人稳稳带到老津衛茶社门口。',
          wechatCaps: ['wx.getLocation / 模糊定位接口', 'wx.openLocation 地图导航']
        },
        {
          id: 'wx-wecom',
          name: '企微私域导流',
          tag: '大客户与熟客沉淀',
          summary: '通过小程序客服组件与门店/大单企微活码，将高意向客群导入茶艺师企业微信私域池。',
          opsShort: '遇到想定制 100 盒「上合礼叙」的企业老板，或者想包下「津门轩」办商务茶会的客人，一键加上茶艺师/大客户经理企微，长期跟单成交。',
          duties: [
            '在商详大宗定制区、雅间超限人数提示、会员中心服务位挂载企业微信客服与门店活码。',
            '支持识别扫码来源门店（五大道店 vs 御品轩），自动分配对应门店茶艺师承接。'
          ],
          ioFlow: {
            inputs: ['用户点击联系茶艺师 / 企微二维码长按识别'],
            outputs: ['企微好友建立', '门店归属标签沉淀']
          },
          opsPlain: '小程序做标准化高频复购，企业微信做有人情味的非遗茶艺师服务和大客户定制谈判，两者搭配才是完整的私域打法。',
          wechatCaps: ['wx.openCustomerServiceChat 企微客服', 'contact-button / 活码识别']
        },
        {
          id: 'wx-acode',
          name: '太阳码参数生成',
          tag: '全渠道物料归因',
          summary: '批量生成承载茶使 ID、门店 ID、商品 ID 与活动 ID 的无限制小程序太阳码。',
          opsShort: '每张桌牌、每个茶罐外盒、每个津卫茶使的海报都能拥有专属二维码，扫一下直接直达对应页面，还能精确统计谁带来的销量。',
          duties: [
            '调用 wxacode.getUnlimited 动态生成 scene 参数码，支撑茶使分销海报实时合成。',
            '支撑线下茶社桌面点单牌、自提吧台立牌、达沃斯礼盒内页溯源卡等全场景渠道来源归因。'
          ],
          ioFlow: {
            inputs: ['scene 短码映射（茶使/门店/SKU/渠道）', '目标页面路径'],
            outputs: ['高清圆形太阳码图片流', '渠道扫码 UV/GMV 统计']
          },
          opsPlain: '线下发出去的传单、棉.tea 联名杯套、五大道茶社桌贴到底带来了多少新客和成交额？给每个物料印上专属带参太阳码，后台数据清清楚楚。',
          wechatCaps: ['wxacode.getUnlimited 服务端接口', 'Canvas 海报离线合成']
        }
      ]
    }
  ];

  var MATRIX_ROWS = [
    {
      domain: '品牌非遗与文化种草',
      cSide: '浏览张津生非遗拼配故事、40+ 配方图鉴、达沃斯/棉.tea 联名专题，点击文内商品/活动卡跳转下单',
      storeSide: '线下茶艺师引导到店顾客扫码查看拼配溯源档案，辅助讲解「北方第一香」「杀口」工艺',
      opsSide: '发布/下线非遗专题图文、配置首页轮播 Banner 与 4 大金钢区跳转路径、查看专题带货转化率'
    },
    {
      domain: '茶叶商品与全渠道履约',
      cSide: '切换「快递寄递 / 到店自提」，查看四维风味雷达，加购「满天星高碎」等茶品或发起「送TA心意」',
      storeSide: '接收所属门店自提待备货提醒，茶台备货点击确认，顾客到店出示核销码后扫码交付茶品',
      opsSide: '维护商品定价与规格、隔离管理总仓快递池与双店自提库存池、导出待发货快递单与回传运单号'
    },
    {
      domain: '茶社空间与雅间预约',
      cSide: '按五大道/御品轩选店、选未来 5 天内 2h 时段预订「直沽厅」「海河阁」「津门轩」并付定金',
      storeSide: '查看当日雅间排期总览，顾客到店扫码核销开台，并在离店结算时按门店收银规则抵扣已付定金',
      opsSide: '配置各门店雅间/散座数量、开放时段模板、定金标准、茶点/讲解增值项价格及停业锁房屏蔽'
    },
    {
      domain: '非遗沙龙与文化活动',
      cSide: '按品鉴会/拼配课/相声茶会/节气雅集筛选报名，查看余位与会员等级门槛，获取电子签到码',
      storeSide: '活动开场前查看签到名单与同行人数，使用移动核销端扫码签入嘉宾并记录实到核销率',
      opsSide: '发布活动排期、设定成团最低人数与会员等级门槛、处理未成团自动退款异常及沉淀活动回顾相册'
    },
    {
      domain: '会员等级、积分与储值',
      cSide: '查看 Lv.1~Lv.4 成长进度与 8 大权益、储值充赠档位，积分兑换高碎尝鲜装或结账抵现（≤30%）',
      storeSide: '核销自提/雅间瞬间系统自动联动会员记账；店员可查询顾客等级以便提供对应茶艺与接待权益',
      opsSide: '配置 4 级成长值阈值与权益规则、设定储值充赠方案、维护积分兑换商品池与人工处理异常调账留痕'
    },
    {
      domain: '优惠卡券与促活计价',
      cSide: '一键领取 6 类卡券，下单时查看最优用券推荐、互斥灰显说明及分步计价明细（最低实付 ¥0.01）',
      storeSide: '核销顾客领取的「雅间 50 元抵扣券」「免费品茗体验券」等线下核销类专属礼券',
      opsSide: '创建满减/折扣/免邮/雅间券模板、向高碎 30 天周期老客定向群发召回券、监控单券投入产出 ROI'
    },
    {
      domain: '津卫茶使分销与结算',
      cSide: '零门槛免费申请成为茶使，生成带参国风海报，查看锁定茶友保护期倒计时与可提现佣金余额',
      storeSide: '线下向高满意熟客推荐扫码申请成为津卫茶使（仅做品牌触点引导，不介入任何分销佣金人工审批）',
      opsSide: '设置单品一级直推佣金比例（10%-15%）与二级团队管理奖（3%）、监控 T+7 解冻台账与提现打款审计'
    },
    {
      domain: '退改风控与经营复盘',
      cSide: '自助发起未核销订单退款（系统自动校验 2h 扣款线或 7 天售后期），查看退款资金去向',
      storeSide: '记录雅间超时 30 分钟爽约释放（供系统自动记数），每日核对本店自提与雅间核销日结清单',
      opsSide: '查看总部全渠道经营驾驶舱（GMV、门店上座率、商品排行、复购率）及查阅价格/强退风控审计日志'
    }
  ];

  var SWIMLANES = [
    {
      id: 'pickup',
      label: '① 线上买茶门店自提流',
      scenario: '场景示例：老茶客下单「满天星高碎(¥58)」+「茉莉香片(¥88)」，选御品轩旗舰馆自提吧台取茶',
      lanes: [
        { role: '消费者（C端小程序）', tone: 'jade' },
        { role: '小程序中台 & 微信生态', tone: 'ink' },
        { role: '门店核销工作台（御品轩店员）', tone: 'gold' },
        { role: '总部运营管理后台', tone: 'crimson' }
      ],
      steps: [
        {
          no: '01',
          laneIndex: 0,
          title: '切自提模式与加购下单',
          detail: '商城顶部切换「到店自提」，LBS 匹配距您 3.6km 御品轩旗舰馆，加购茶品并选中满 99 减 20 券提交订单。',
          meta: '触发自提池校验'
        },
        {
          no: '02',
          laneIndex: 1,
          title: '占库 15m · 瀑布计价 · 微信支付',
          detail: '扣减御品轩自提库存池（15 分钟未付释放）；按「原价→会员折→满减券→积分」算得实付并拉起微信支付。',
          meta: '实付封底 ≥ ¥0.01'
        },
        {
          no: '03',
          laneIndex: 1,
          title: '派单门店 & 生成 6 位自提核销码',
          detail: '支付回调成功后订单进入「待备货」，生成唯一防伪二维码与 6 位数字码（如 882419）推送至御品轩工作台。',
          meta: '同步记录待结算关系'
        },
        {
          no: '04',
          laneIndex: 2,
          title: '茶台备茶确认 · 唤醒顾客取茶',
          detail: '御品轩店员在工作台「到店自提单」队列捡货打包并点击「备货完成」，系统向顾客发送微信订阅消息。',
          meta: '自提备妥通知下发'
        },
        {
          no: '05',
          laneIndex: 0,
          title: '到店亮码取茶 · 扫码核销交付',
          detail: '顾客前往御品轩自提吧台出示取茶码，店员移动端扫码或输 6 位码核销，订单即刻移入「今日已核销」。',
          meta: '支持面对面复检茶品'
        },
        {
          no: '06',
          laneIndex: 3,
          title: '成长值入账 · 关怀发券 · 分销起算',
          detail: '核销瞬间按实付金额累计 Lv 成长值、下发复购关怀券；若有茶使推荐则启动 T+7 观察期，总部看板实时更新门店自提额。',
          meta: '完成全渠道闭环'
        }
      ]
    },
    {
      id: 'teahouse',
      label: '② 线下雅间预约到店核销流',
      scenario: '场景示例：商务茶客预订五大道茶社「直沽厅(4-6人)」14:00-16:00，加购「非遗拼配讲解 +¥88」',
      lanes: [
        { role: '消费者（C端小程序）', tone: 'jade' },
        { role: '时段排期与订单中台', tone: 'ink' },
        { role: '五大道茶社（店长/茶艺师）', tone: 'gold' },
        { role: '退改风控 & 会员账本', tone: 'crimson' }
      ],
      steps: [
        {
          no: '01',
          laneIndex: 0,
          title: '选店选房选时段与增值项',
          detail: '进入五大道茶社预约页，选定日期与「直沽厅」14:00-16:00 胶囊时段，勾选茶点拼盘与非遗拼配讲解。',
          meta: '整间预订不支持拼桌'
        },
        {
          no: '02',
          laneIndex: 1,
          title: '时段并发锁位 · 收缴预约定金',
          detail: '原子锁定「直沽厅」该 2h 时段防止双售，15 分钟内完成定金与增值服务线上微信支付（可用雅间抵扣券）。',
          meta: '行前 2h 订阅提醒注册'
        },
        {
          no: '03',
          laneIndex: 3,
          title: '行前退改守护与爽约风控分支',
          detail: '开场前 >2h 取消原路全退；2h 内取消扣 50% 定金；若开场超时 30m 未核销，系统自动释房并记 1 次爽约（连 3 次冻 7 天）。',
          meta: '保障黄金雅间产能'
        },
        {
          no: '04',
          laneIndex: 2,
          title: '茶艺师提前候客备席',
          detail: '五大道工作台「茶社预约单」队列高亮显示待核销订单及“含非遗拼配讲解”标签，茶艺师提前备好拼配茶样。',
          meta: '服务标准化前置'
        },
        {
          no: '05',
          laneIndex: 2,
          title: '到店扫码核销开台入座',
          detail: '客人抵店出示预约凭证二维码，店员扫码核销，房间状态切换为「使用中」，并同步启动非遗讲解服务。',
          meta: '核销后不可线上退款'
        },
        {
          no: '06',
          laneIndex: 3,
          title: '离店茶资抵扣 · 成长值入账',
          detail: '线下茶资结账时按规则抵扣已付定金；核销与实付消费统一汇总入会员账本计算成长值与积分。',
          meta: '打通门店消费资产'
        }
      ]
    },
    {
      id: 'distribution',
      label: '③ 茶使海报裂变与佣金结算流',
      scenario: '场景示例：Lv.3 窨香知音分享「直沽香针礼盒(¥298)」带参海报，好友下单过 T+7 后提现',
      lanes: [
        { role: '津卫茶使（推荐人）', tone: 'gold' },
        { role: '新茶客（被推荐好友）', tone: 'jade' },
        { role: '分销锁客与清结算中台', tone: 'ink' },
        { role: '总部风控 & 微信零钱通道', tone: 'crimson' }
      ],
      steps: [
        {
          no: '01',
          laneIndex: 0,
          title: '选高佣茶品生成国风太阳码海报',
          detail: '茶使在「津卫茶使中心」或商详页点击「分享赚」，系统调用 wxacode.getUnlimited 合成带老津衛印章与 teaAmbassadorId 的海报。',
          meta: '零门槛免费成为茶使'
        },
        {
          no: '02',
          laneIndex: 1,
          title: '好友长按扫码进入礼盒商详',
          detail: '好友识别微信群/朋友圈海报太阳码进入小程序，系统解析 scene 参数中携带的推荐人标识与直推商品 ID。',
          meta: '无侵入正常购买体验'
        },
        {
          no: '03',
          laneIndex: 2,
          title: '首次点击锁客与两级关系校验',
          detail: '若该新茶客此前无有效归属，立即建立「一级直推」锁客关系（支持 30 天/永久保护期）；底层校验绝不存在第 3 级返利。',
          meta: '严格两级合规模型'
        },
        {
          no: '04',
          laneIndex: 1,
          title: '下单买礼盒并完成签收 / 自提',
          detail: '新茶客支付购买「直沽香针礼盒(¥298)」；快递签收或门店自提核销后，茶使看板新增「待结算佣金（冻结中）」。',
          meta: '按实付净额算佣基数'
        },
        {
          no: '05',
          laneIndex: 2,
          title: 'T+7 无理由期满解冻入账（或退款冲正）',
          detail: '若 7 天内发生退货退款，系统自动作废该笔冻结佣金不产生坏账；期满无售后纠纷，佣金自动解冻至「可提现余额」。',
          meta: '杜绝退货骗佣资损'
        },
        {
          no: '06',
          laneIndex: 3,
          title: '发起提现 · 微信商家转账到零钱',
          detail: '茶使点击提现后，通过微信支付「商家转账到零钱」API 实时打款到个人微信零钱，总部后台记录完整审计流水。',
          meta: '资金全链路合规可溯'
        }
      ]
    }
  ];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.arch-root { display: flex; flex-direction: column; gap: 28px; }',
      '.arch-subblock { scroll-margin-top: 84px; }',
      '.arch-subhead { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 10px; margin-bottom: 14px; padding-bottom: 10px; border-bottom: 1px solid var(--border-subtle, #E4DFD3); }',
      '.arch-subhead h3 { margin: 0; font-size: 1.2rem; color: var(--bg-ink, #192E28); font-weight: 700; letter-spacing: 0.02em; }',
      '.arch-subhead-note { font-size: 0.86rem; color: var(--ink-secondary, #52615A); }',
      '',
      '/* O2O Loop Flow */',
      '.arch-loop-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px 24px; position: relative; }',
      '.arch-loop-card { position: relative; background: var(--bg-card, #FFFFFF); border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 10px; padding: 16px; display: flex; flex-direction: column; gap: 8px; box-shadow: 0 2px 10px rgba(25, 46, 40, 0.04); }',
      '.arch-loop-card::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 3px; border-radius: 10px 10px 0 0; background: var(--accent-jade, #2E6B56); }',
      '.arch-loop-card[data-tone="crimson"]::before { background: var(--accent-crimson, #A83B2E); }',
      '.arch-loop-card[data-tone="gold"]::before { background: var(--accent-gold, #B68F4C); }',
      '.arch-loop-card[data-tone="ink"]::before { background: var(--bg-ink, #192E28); }',
      '.arch-loop-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }',
      '.arch-loop-step { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; font-size: 0.98rem; color: var(--bg-ink, #192E28); }',
      '.arch-loop-num { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 50%; background: var(--bg-ink, #192E28); color: #F7F4EC; font-size: 0.75rem; font-weight: 700; flex-shrink: 0; }',
      '.arch-loop-field { font-size: 0.84rem; line-height: 1.55; color: var(--ink-secondary, #52615A); }',
      '.arch-loop-field strong { color: var(--ink-primary, #1F2925); font-weight: 600; }',
      '.arch-loop-kpi { margin-top: auto; padding-top: 8px; border-top: 1px dashed var(--border-subtle, #E4DFD3); font-size: 0.8rem; font-weight: 600; color: var(--accent-jade, #2E6B56); display: flex; align-items: center; gap: 6px; }',
      '.arch-loop-arrow { position: absolute; right: -21px; top: 50%; transform: translateY(-50%); width: 18px; height: 18px; color: var(--accent-gold, #B68F4C); pointer-events: none; z-index: 2; }',
      '.arch-loop-card:nth-child(3n) .arch-loop-arrow { display: none; }',
      '.arch-loop-return { margin-top: 14px; background: var(--bg-jade-soft, #EDF3EE); border: 1px solid rgba(46, 107, 86, 0.28); border-radius: 8px; padding: 10px 14px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; font-size: 0.85rem; color: var(--bg-ink, #192E28); }',
      '.arch-loop-return-label { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; }',
      '',
      '/* Four-layer Interactive Architecture */',
      '.arch-layers-wrap { display: flex; flex-direction: column; gap: 12px; }',
      '.arch-layer-band { background: var(--bg-card, #FFFFFF); border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 10px; padding: 14px 16px; }',
      '.arch-layer-band[data-layer="layer-3"] { background: linear-gradient(180deg, #FDFCF8 0%, #F7F4EC 100%); }',
      '.arch-layer-band[data-layer="layer-4"] { background: #F4F7F5; }',
      '.arch-layer-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }',
      '.arch-layer-title-group { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }',
      '.arch-layer-pill { display: inline-flex; align-items: center; padding: 2px 9px; border-radius: 999px; font-size: 0.74rem; font-weight: 700; background: var(--bg-ink, #192E28); color: #F7F4EC; }',
      '.arch-layer-title { font-size: 1rem; font-weight: 700; color: var(--bg-ink, #192E28); }',
      '.arch-layer-en { font-size: 0.76rem; color: var(--ink-muted, #7C8B84); letter-spacing: 0.03em; }',
      '.arch-layer-desc { font-size: 0.82rem; color: var(--ink-secondary, #52615A); }',
      '.arch-nodes-grid { display: grid; gap: 10px; }',
      '.arch-nodes-grid--3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }',
      '.arch-nodes-grid--7 { grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); }',
      '.arch-nodes-grid--6 { grid-template-columns: repeat(3, minmax(0, 1fr)); }',
      '.arch-node-btn { text-align: left; font-family: inherit; cursor: pointer; background: var(--bg-card, #FFFFFF); border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 8px; padding: 11px 12px; display: flex; flex-direction: column; gap: 5px; transition: border-color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease, background-color 0.16s ease; }',
      '.arch-node-btn:hover { border-color: var(--accent-gold, #B68F4C); box-shadow: 0 4px 12px rgba(182, 143, 76, 0.14); transform: translateY(-1px); }',
      '.arch-node-btn:focus-visible { outline: 2px solid var(--accent-crimson, #A83B2E); outline-offset: 2px; }',
      '.arch-node-btn.is-active { border-color: var(--accent-crimson, #A83B2E); background: var(--accent-gold-soft, #FBF5E8); box-shadow: 0 0 0 2px rgba(168, 59, 46, 0.16); }',
      '.arch-node-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 6px; }',
      '.arch-node-name { font-size: 0.9rem; font-weight: 700; color: var(--bg-ink, #192E28); line-height: 1.3; }',
      '.arch-node-tag { font-size: 0.7rem; padding: 1px 6px; border-radius: 4px; background: var(--bg-paper, #F7F4EC); color: var(--ink-secondary, #52615A); border: 1px solid var(--border-subtle, #E4DFD3); white-space: nowrap; flex-shrink: 0; }',
      '.arch-node-btn.is-active .arch-node-tag { background: var(--accent-crimson, #A83B2E); color: #FFFFFF; border-color: var(--accent-crimson, #A83B2E); }',
      '.arch-node-brief { font-size: 0.78rem; line-height: 1.45; color: var(--ink-secondary, #52615A); }',
      '.arch-node-ops-mini { font-size: 0.76rem; line-height: 1.45; color: #5E4313; background: var(--accent-gold-soft, #FBF5E8); border-left: 2px solid var(--accent-gold, #B68F4C); padding: 4px 7px; border-radius: 0 4px 4px 0; }',
      '.arch-layer-connector { display: flex; justify-content: center; align-items: center; height: 14px; color: var(--accent-gold, #B68F4C); }',
      '',
      '/* Deep-dive Inspector Panel */',
      '.arch-inspector { margin-top: 14px; background: var(--bg-card, #FFFFFF); border: 1.5px solid var(--accent-gold, #B68F4C); border-radius: 12px; padding: 18px 20px; box-shadow: 0 6px 20px rgba(25, 46, 40, 0.07); }',
      '.arch-inspector-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; padding-bottom: 12px; border-bottom: 1px solid var(--border-subtle, #E4DFD3); margin-bottom: 14px; }',
      '.arch-inspector-title { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }',
      '.arch-inspector-title h4 { margin: 0; font-size: 1.08rem; color: var(--bg-ink, #192E28); }',
      '.arch-inspector-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }',
      '.arch-inspector-box { background: var(--bg-paper, #F7F4EC); border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 8px; padding: 12px 14px; }',
      '.arch-inspector-box h5 { margin: 0 0 8px 0; font-size: 0.86rem; color: var(--bg-ink, #192E28); display: flex; align-items: center; gap: 6px; }',
      '.arch-inspector-list { margin: 0; padding-left: 16px; font-size: 0.84rem; line-height: 1.6; color: var(--ink-primary, #1F2925); }',
      '.arch-inspector-list li + li { margin-top: 4px; }',
      '.arch-io-row { display: flex; flex-direction: column; gap: 8px; font-size: 0.82rem; }',
      '.arch-io-group { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }',
      '.arch-io-label { font-weight: 700; color: var(--accent-jade, #2E6B56); min-width: 48px; }',
      '.arch-io-chip { display: inline-block; padding: 2px 8px; border-radius: 4px; background: #FFFFFF; border: 1px solid var(--border-subtle, #E4DFD3); color: var(--ink-primary, #1F2925); font-size: 0.78rem; }',
      '.arch-ops-panel { background: var(--accent-gold-soft, #FBF5E8); border: 1px solid rgba(182, 143, 76, 0.45); border-radius: 8px; padding: 12px 14px; }',
      'body[data-view-mode="ops"] .arch-ops-panel { grid-column: 1 / -1; }',
      '.arch-ops-panel p { margin: 0; font-size: 0.86rem; line-height: 1.65; color: #3D2B0D; }',
      '.arch-wx-chips { display: flex; flex-wrap: wrap; gap: 7px; }',
      '.arch-wx-chip { display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px; border-radius: 999px; background: var(--bg-jade-soft, #EDF3EE); border: 1px solid rgba(46, 107, 86, 0.25); color: var(--bg-ink, #192E28); font-size: 0.79rem; font-weight: 500; }',
      '',
      '/* Swimlane Flow */',
      '.arch-swim-wrap { background: var(--bg-card, #FFFFFF); border: 1px solid var(--border-subtle, #E4DFD3); border-radius: 12px; padding: 16px; }',
      '.arch-swim-scenario { margin: 10px 0 14px; padding: 9px 12px; background: var(--bg-paper, #F7F4EC); border-left: 3px solid var(--accent-crimson, #A83B2E); border-radius: 0 6px 6px 0; font-size: 0.85rem; color: var(--ink-primary, #1F2925); font-weight: 500; }',
      '.arch-swim-lanes { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-bottom: 12px; }',
      '.arch-swim-lane-hdr { text-align: center; padding: 8px 10px; border-radius: 8px; font-size: 0.82rem; font-weight: 700; color: #FFFFFF; background: var(--bg-ink, #192E28); }',
      '.arch-swim-lane-hdr[data-tone="jade"] { background: var(--accent-jade, #2E6B56); }',
      '.arch-swim-lane-hdr[data-tone="gold"] { background: #9A7432; }',
      '.arch-swim-lane-hdr[data-tone="crimson"] { background: var(--accent-crimson, #A83B2E); }',
      '.arch-swim-steps { display: flex; flex-direction: column; gap: 10px; }',
      '.arch-swim-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; align-items: stretch; }',
      '.arch-swim-slot { min-height: 68px; border-radius: 8px; border: 1px dashed rgba(228, 223, 211, 0.8); background: rgba(247, 244, 236, 0.35); display: flex; align-items: center; justify-content: center; color: var(--ink-muted, #7C8B84); font-size: 0.74rem; }',
      '.arch-swim-card { border-radius: 8px; border: 1px solid var(--accent-gold, #B68F4C); background: var(--bg-card, #FFFFFF); padding: 10px 11px; box-shadow: 0 2px 8px rgba(25, 46, 40, 0.05); display: flex; flex-direction: column; gap: 4px; }',
      '.arch-swim-card-head { display: flex; align-items: center; gap: 6px; font-size: 0.84rem; font-weight: 700; color: var(--bg-ink, #192E28); }',
      '.arch-swim-no { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 50%; background: var(--accent-crimson, #A83B2E); color: #FFFFFF; font-size: 0.72rem; flex-shrink: 0; }',
      '.arch-swim-card-body { font-size: 0.79rem; line-height: 1.5; color: var(--ink-secondary, #52615A); }',
      '.arch-swim-card-meta { margin-top: auto; font-size: 0.73rem; font-weight: 600; color: var(--accent-jade, #2E6B56); }',
      '.arch-table-scroll { width: 100%; overflow-x: auto; }',
      '',
      '/* Responsive Rules */',
      '@media (max-width: 1120px) {',
      '  .arch-loop-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
      '  .arch-loop-card:nth-child(3n) .arch-loop-arrow { display: block; }',
      '  .arch-loop-card:nth-child(2n) .arch-loop-arrow { display: none; }',
      '  .arch-nodes-grid--3, .arch-nodes-grid--6 { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
      '}',
      '@media (max-width: 820px) {',
      '  .arch-loop-grid, .arch-nodes-grid--3, .arch-nodes-grid--6, .arch-inspector-grid { grid-template-columns: 1fr; }',
      '  .arch-loop-arrow { display: none !important; }',
      '  .arch-swim-lanes { display: none; }',
      '  .arch-swim-row { grid-template-columns: 1fr; }',
      '  .arch-swim-slot { display: none; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function findNodeById(nodeId) {
    for (var i = 0; i < ARCH_LAYERS.length; i++) {
      var layer = ARCH_LAYERS[i];
      for (var j = 0; j < layer.nodes.length; j++) {
        if (layer.nodes[j].id === nodeId) {
          return { layer: layer, node: layer.nodes[j] };
        }
      }
    }
    return { layer: ARCH_LAYERS[0], node: ARCH_LAYERS[0].nodes[0] };
  }

  function renderInspector(nodeId) {
    var found = findNodeById(nodeId);
    var layer = found.layer;
    var node = found.node;

    var dutiesHtml = node.duties.map(function (d) {
      return '<li>' + escapeHtml(d) + '</li>';
    }).join('');

    var inputsHtml = node.ioFlow.inputs.map(function (inp) {
      return '<span class="arch-io-chip">' + escapeHtml(inp) + '</span>';
    }).join('');

    var outputsHtml = node.ioFlow.outputs.map(function (out) {
      return '<span class="arch-io-chip">' + escapeHtml(out) + '</span>';
    }).join('');

    var wxHtml = node.wechatCaps.map(function (wx) {
      return '<span class="arch-wx-chip">✓ ' + escapeHtml(wx) + '</span>';
    }).join('');

    return [
      '<div class="arch-inspector-head">',
      '  <div class="arch-inspector-title">',
      '    <span class="ljw-badge ljw-badge--ink">' + escapeHtml(layer.level + ' · ' + layer.name) + '</span>',
      '    <h4>' + escapeHtml(node.name) + '</h4>',
      '    <span class="ljw-badge ljw-badge--gold">' + escapeHtml(node.tag) + '</span>',
      '  </div>',
      '  <span class="arch-subhead-note">当前已选中节点 · 点击上方任意模块卡片实时切换解析</span>',
      '</div>',
      '<div class="arch-inspector-grid">',
      '  <div class="arch-inspector-box">',
      '    <h5>① 核心职责定位</h5>',
      '    <ul class="arch-inspector-list">' + dutiesHtml + '</ul>',
      '  </div>',
      '  <div class="arch-inspector-box ljw-tech-detail">',
      '    <h5>② 输入 / 输出数据流</h5>',
      '    <div class="arch-io-row">',
      '      <div class="arch-io-group"><span class="arch-io-label">输入 →</span>' + inputsHtml + '</div>',
      '      <div class="arch-io-group"><span class="arch-io-label">输出 →</span>' + outputsHtml + '</div>',
      '    </div>',
      '  </div>',
      '  <div class="arch-ops-panel ljw-ops-focus">',
      '    <h5 style="margin:0 0 8px 0;font-size:0.86rem;color:#3D2B0D;">③ 面向运营人员的大白话解读</h5>',
      '    <p>' + escapeHtml(node.opsPlain) + '</p>',
      '  </div>',
      '  <div class="arch-inspector-box">',
      '    <h5>④ 对应微信生态能力支撑</h5>',
      '    <div class="arch-wx-chips">' + wxHtml + '</div>',
      '  </div>',
      '</div>'
    ].join('');
  }

  function renderSwimlane(flowId) {
    var flow = SWIMLANES[0];
    for (var i = 0; i < SWIMLANES.length; i++) {
      if (SWIMLANES[i].id === flowId) {
        flow = SWIMLANES[i];
        break;
      }
    }

    var lanesHeader = flow.lanes.map(function (lane) {
      return '<div class="arch-swim-lane-hdr" data-tone="' + escapeHtml(lane.tone) + '">' + escapeHtml(lane.role) + '</div>';
    }).join('');

    var rowsHtml = flow.steps.map(function (step) {
      var cols = [];
      for (var c = 0; c < 4; c++) {
        if (c === step.laneIndex) {
          cols.push([
            '<div class="arch-swim-card">',
            '  <div class="arch-swim-card-head">',
            '    <span class="arch-swim-no">' + escapeHtml(step.no) + '</span>',
            '    <span>' + escapeHtml(step.title) + '</span>',
            '  </div>',
            '  <div class="arch-swim-card-body">' + escapeHtml(step.detail) + '</div>',
            '  <div class="arch-swim-card-meta">[' + escapeHtml(flow.lanes[c].role.split('（')[0]) + '] · ' + escapeHtml(step.meta) + '</div>',
            '</div>'
          ].join(''));
        } else {
          cols.push('<div class="arch-swim-slot" aria-hidden="true">' + (c < step.laneIndex ? '→' : '·') + '</div>');
        }
      }
      return '<div class="arch-swim-row">' + cols.join('') + '</div>';
    }).join('');

    return [
      '<div class="arch-swim-scenario">' + escapeHtml(flow.scenario) + '</div>',
      '<div class="arch-swim-lanes">' + lanesHeader + '</div>',
      '<div class="arch-swim-steps">' + rowsHtml + '</div>'
    ].join('');
  }

  function renderLoopSection() {
    var arrowSvg = '<svg class="arch-loop-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="m13 6 6 6-6 6"></path></svg>';

    var cardsHtml = LOOP_STAGES.map(function (item) {
      return [
        '<div class="arch-loop-card" data-tone="' + escapeHtml(item.badgeTone) + '">',
        '  <div class="arch-loop-top">',
        '    <span class="arch-loop-step"><span class="arch-loop-num">' + escapeHtml(item.step) + '</span>' + escapeHtml(item.title) + '</span>',
        '    <span class="ljw-badge ljw-badge--' + escapeHtml(item.badgeTone) + '">' + escapeHtml(item.badge) + '</span>',
        '  </div>',
        '  <div class="arch-loop-field"><strong>核心载体：</strong>' + escapeHtml(item.carrier) + '</div>',
        '  <div class="arch-loop-field"><strong>转化动作：</strong>' + escapeHtml(item.action) + '</div>',
        '  <div class="arch-loop-kpi">北极星观测：' + escapeHtml(item.kpi) + '</div>',
        arrowSvg,
        '</div>'
      ].join('');
    }).join('');

    var rowsHtml = LOOP_CONVERSION_TABLE.map(function (row) {
      return [
        '<tr>',
        '  <td><strong>' + escapeHtml(row.transition) + '</strong></td>',
        '  <td>' + escapeHtml(row.trigger) + '</td>',
        '  <td>' + escapeHtml(row.opsLever) + '</td>',
        '  <td><span class="ljw-badge ljw-badge--jade">' + escapeHtml(row.metric) + '</span></td>',
        '</tr>'
      ].join('');
    }).join('');

    return [
      '<section id="arch-closed-loop" class="arch-subblock">',
      '  <div class="arch-subhead">',
      '    <h3>1.1 品牌数字底座与 O2O 商业闭环</h3>',
      '    <span class="arch-subhead-note">将张津生非遗技艺、双店茶社与高碎复购串成自增长飞轮</span>',
      '  </div>',
      '  <div class="ljw-callout ljw-ops-focus" style="margin-bottom:16px;">',
      '    <strong>运营视角一图读懂：</strong>老津衛小程序不是单纯的“卖货网店”，而是把 <strong>非遗拼配故事</strong>（立品牌溢价）、<strong>五大道/御品轩双店茶社</strong>（承接重体验与自提）、<strong>4级会员储值</strong>（锁住老茶客）和 <strong>合规二级茶使裂变</strong>（拉来新茶友）绑在同一套增长飞轮上。',
      '  </div>',
      '  <div class="arch-loop-grid">' + cardsHtml + '</div>',
      '  <div class="arch-loop-return">',
      '    <span class="arch-loop-return-label">',
      '      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
      '      闭环回流飞轮（Loop 06 → 01/02）：新茶友扫码进入 → 认知非遗拼配故事或直购高碎/礼盒 → 纳入 4 级会员体系持续复购',
      '    </span>',
      '    <span class="ljw-badge ljw-badge--crimson">严禁三级返利 · 坚持产品力与茶社体验驱动</span>',
      '  </div>',
      '  <div class="ljw-card" style="margin-top:16px;">',
      '    <h4 style="margin:0 0 10px 0;font-size:0.96rem;color:var(--bg-ink,#192E28);">闭环关键跃迁节点与运营指标说明</h4>',
      '    <div class="ljw-table-wrap">',
      '      <table class="ljw-table">',
      '        <thead><tr><th>闭环跃迁节点</th><th>系统触发机制</th><th>运营日常抓手</th><th>关键验收指标</th></tr></thead>',
      '        <tbody>' + rowsHtml + '</tbody>',
      '      </table>',
      '    </div>',
      '  </div>',
      '</section>'
    ].join('');
  }

  function renderFourLayersSection(defaultNodeId) {
    var downArrow = '<div class="arch-layer-connector" aria-hidden="true"><svg width="18" height="14" viewBox="0 0 18 14" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 1v10"/><path d="m4 7 5 5 5-5"/></svg></div>';

    var bandsHtml = ARCH_LAYERS.map(function (layer, idx) {
      var gridClass = 'arch-nodes-grid--3';
      if (layer.nodes.length === 7) gridClass = 'arch-nodes-grid--7';
      if (layer.nodes.length === 6) gridClass = 'arch-nodes-grid--6';

      var nodesHtml = layer.nodes.map(function (node) {
        var activeClass = node.id === defaultNodeId ? ' is-active' : '';
        var isMiddle = layer.id === 'layer-3';
        return [
          '<button type="button" class="arch-node-btn' + activeClass + '" data-arch-node="' + escapeHtml(node.id) + '" aria-pressed="' + (node.id === defaultNodeId ? 'true' : 'false') + '">',
          '  <div class="arch-node-top">',
          '    <span class="arch-node-name">' + escapeHtml(node.name) + '</span>',
          '    <span class="arch-node-tag">' + escapeHtml(node.tag) + '</span>',
          '  </div>',
          (isMiddle
            ? '<div class="arch-node-brief ljw-tech-detail">' + escapeHtml(node.summary) + '</div><div class="arch-node-ops-mini ljw-ops-focus"><strong>大白话：</strong>' + escapeHtml(node.opsShort) + '</div>'
            : '<div class="arch-node-brief">' + escapeHtml(node.summary) + '</div>'),
          '</button>'
        ].join('');
      }).join('');

      return [
        '<div class="arch-layer-band" data-layer="' + escapeHtml(layer.id) + '">',
        '  <div class="arch-layer-header">',
        '    <div class="arch-layer-title-group">',
        '      <span class="arch-layer-pill">' + escapeHtml(layer.level) + '</span>',
        '      <span class="arch-layer-title">' + escapeHtml(layer.name) + '</span>',
        '      <span class="arch-layer-en">' + escapeHtml(layer.en) + '</span>',
        '    </div>',
        '    <span class="arch-layer-desc">' + escapeHtml(layer.desc) + '</span>',
        '  </div>',
        '  <div class="arch-nodes-grid ' + gridClass + '">' + nodesHtml + '</div>',
        '</div>',
        (idx < ARCH_LAYERS.length - 1 ? downArrow : '')
      ].join('');
    }).join('');

    return [
      '<section id="arch-four-layers" class="arch-subblock">',
      '  <div class="arch-subhead">',
      '    <h3>1.2 交互式四层产品体系构架图</h3>',
      '    <span class="arch-subhead-note">点击任意层级的 22 个系统节点卡片，下方实时联动解析职责、数据流、运营解读与微信支撑</span>',
      '  </div>',
      '  <div class="arch-layers-wrap">' + bandsHtml + '</div>',
      '  <div id="arch-node-inspector" class="arch-inspector" aria-live="polite">',
      renderInspector(defaultNodeId),
      '  </div>',
      '</section>'
    ].join('');
  }

  function renderMatrixSwimlanesSection() {
    var matrixHtml = MATRIX_ROWS.map(function (r) {
      return [
        '<tr>',
        '  <td><strong>' + escapeHtml(r.domain) + '</strong></td>',
        '  <td>' + escapeHtml(r.cSide) + '</td>',
        '  <td>' + escapeHtml(r.storeSide) + '</td>',
        '  <td>' + escapeHtml(r.opsSide) + '</td>',
        '</tr>'
      ].join('');
    }).join('');

    var tabsHtml = SWIMLANES.map(function (s, idx) {
      var active = idx === 0 ? ' is-active' : '';
      return '<button type="button" class="ljw-tab-btn' + active + '" data-swim-tab="' + escapeHtml(s.id) + '" aria-selected="' + (idx === 0 ? 'true' : 'false') + '">' + escapeHtml(s.label) + '</button>';
    }).join('');

    return [
      '<section id="arch-matrix-swimlanes" class="arch-subblock">',
      '  <div class="arch-subhead">',
      '    <h3>1.3 三端协同权责矩阵与 O2O 核心泳道流程</h3>',
      '    <span class="arch-subhead-note">清晰划分 C 端、门店核销端与总部管理台分工，并演练三条高频主链路</span>',
      '  </div>',
      '  <div class="ljw-card" style="margin-bottom:18px;">',
      '    <h4 style="margin:0 0 10px 0;font-size:0.96rem;color:var(--bg-ink,#192E28);">三端协同权责对比矩阵</h4>',
      '    <div class="ljw-table-wrap">',
      '      <table class="ljw-table">',
      '        <thead>',
      '          <tr>',
      '            <th style="width:15%;">业务域</th>',
      '            <th style="width:28%;">C 端微信小程序（消费者）</th>',
      '            <th style="width:28%;">门店核销工作台（五大道 / 御品轩）</th>',
      '            <th style="width:29%;">总部运营管理后台（Web 总控）</th>',
      '          </tr>',
      '        </thead>',
      '        <tbody>' + matrixHtml + '</tbody>',
      '      </table>',
      '    </div>',
      '  </div>',
      '  <div class="arch-swim-wrap">',
      '    <h4 style="margin:0 0 10px 0;font-size:0.98rem;color:var(--bg-ink,#192E28);">O2O 核心业务流泳道图（点击切换三条关键链路）</h4>',
      '    <div class="ljw-tabs" role="tablist">' + tabsHtml + '</div>',
      '    <div id="arch-swimlane-stage">' + renderSwimlane(SWIMLANES[0].id) + '</div>',
      '  </div>',
      '</section>'
    ].join('');
  }

  window.LJW_MODULES.architecture = {
    id: 'architecture',
    navLabel: '整体产品体系构架',
    title: '整体产品体系构架',
    subtitle: '围绕天津「老津衛」非遗拼配技艺与双店茶社资源，构建“品牌内容种草 → 全渠道茶坊与雅间体验 → 会员储值 → 津卫茶使裂变”的 O2O 四层数字架构',
    subAnchors: [
      { id: 'arch-closed-loop', label: 'O2O 商业闭环与底座' },
      { id: 'arch-four-layers', label: '交互式四层产品架构' },
      { id: 'arch-matrix-swimlanes', label: '三端协同与核心泳道' }
    ],
    render: function () {
      return [
        '<div class="arch-root">',
        renderLoopSection(),
        renderFourLayersSection('app-mall'),
        renderMatrixSwimlanesSection(),
        '</div>'
      ].join('');
    },
    init: function (containerEl) {
      injectStyles();
      if (!containerEl) return;

      var inspectorEl = containerEl.querySelector('#arch-node-inspector');
      var swimStageEl = containerEl.querySelector('#arch-swimlane-stage');

      containerEl.addEventListener('click', function (evt) {
        var nodeBtn = evt.target.closest('[data-arch-node]');
        if (nodeBtn && containerEl.contains(nodeBtn)) {
          var nodeId = nodeBtn.getAttribute('data-arch-node');
          var allBtns = containerEl.querySelectorAll('[data-arch-node]');
          for (var i = 0; i < allBtns.length; i++) {
            var isMatch = allBtns[i] === nodeBtn;
            allBtns[i].classList.toggle('is-active', isMatch);
            allBtns[i].setAttribute('aria-pressed', isMatch ? 'true' : 'false');
          }
          if (inspectorEl) {
            inspectorEl.innerHTML = renderInspector(nodeId);
          }
          return;
        }

        var swimBtn = evt.target.closest('[data-swim-tab]');
        if (swimBtn && containerEl.contains(swimBtn)) {
          var flowId = swimBtn.getAttribute('data-swim-tab');
          var allTabs = containerEl.querySelectorAll('[data-swim-tab]');
          for (var j = 0; j < allTabs.length; j++) {
            var active = allTabs[j] === swimBtn;
            allTabs[j].classList.toggle('is-active', active);
            allTabs[j].setAttribute('aria-selected', active ? 'true' : 'false');
          }
          if (swimStageEl) {
            swimStageEl.innerHTML = renderSwimlane(flowId);
          }
        }
      });
    }
  };
})();
