import type {
  EventCard,
  GameState,
  MidMonthPopupEvent,
  NpcAvatarType,
} from '../types/game';

/**
 * 主事件池（20 张三选一漫画突发事件）：
 * 配合 Phase 3 难度升级：内部考核/合规正向增幅收紧、市场口碑极难攒取、负面惩罚保持尖锐。
 */
export const EVENT_CARDS: EventCard[] = [
  // ========== 领导策略转向类 ==========
  {
    id: 'evt_summit_allin',
    title: '昨夜一场峰会，今早全面 All-in 新风口',
    category: 'LEADER_PIVOT',
    npcName: '王总（集团分管副总）',
    npcRole: '集团高层',
    npcAvatar: 'leader',
    dialogue:
      '“昨晚我听完硅谷峰会彻夜难眠！什么传统集成都过时了，下个月你们必须拿出具身智能+低空经济落地案例，PPT 我周一就要！”',
    contextNote: '公司主营业务还在交付期，全员连无人机遥控器都没摸过。',
    options: [
      {
        id: 'opt_ppt_demo',
        label: '连夜手搓概念视频 + 租台机器狗拍 Demo',
        flavorText: '花小钱买平安，先把领导情绪价值拉满。',
        effects: { cash: -12, kpi: 5, morale: -7, bossHp: -10 },
        auditRiskChance: 0.55,
        auditRiskDraft: {
          title: '“具身智能 Demo”租赁费与宣传物料验收凭证缺失',
          severity: 'MEDIUM',
          compliancePenalty: 12,
          cashPenalty: 10,
          kpiPenalty: 5,
        },
        riskHint: '⚠️ 可能埋下审计暗雷（临时租赁采购合规问题）',
        stampText: '汇报过关',
        stampTone: 'amber',
      },
      {
        id: 'opt_real_rd',
        label: '硬着头皮立项真研发，顺便抽调主力攻坚',
        flavorText: '真刀真枪投入一笔探索经费，艰难换来一点行业口碑。',
        effects: { cash: -28, kpi: 7, reputation: 3, morale: -5 },
        projectProgressDelta: -10,
        stampText: '硬核转型',
        stampTone: 'green',
      },
      {
        id: 'opt_push_back',
        label: '写三千字可行性报告，婉拒盲目跟风',
        flavorText: '摆数据讲账期，守住主业节奏但领导脸色很难看。',
        effects: { kpi: -10, compliance: 2, morale: 5 },
        stampText: '硬刚领导',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_impossible_kpi',
    title: '既要外延翻倍、又要内部免费、还不给编制',
    category: 'LEADER_PIVOT',
    npcName: '考核办刘主任',
    npcRole: '集团企划考核办',
    npcAvatar: 'leader',
    dialogue:
      '“年中盘点刚开完，集团决定把你们外部营收目标上调 40%，同时集团各兄弟部室的数字化需求你们要发扬风格免费支持，人员编制嘛……今年冻结！”',
    contextNote: '会议室鸦雀无声，只有空调外机在悲鸣。',
    options: [
      {
        id: 'opt_sign_pledge',
        label: '咬牙签下军令状，回去画饼动员全员冲刺',
        flavorText: '表面服从保考核，全员靠咖啡续命。',
        effects: { kpi: 4, morale: -12, bossHp: -14 },
        stampText: '签军令状',
        stampTone: 'amber',
      },
      {
        id: 'opt_trade_terms',
        label: '当场哭穷谈判：免费做内部单，但按工时折算考核分',
        flavorText: '老板亲自下场磨嘴皮，换回一点喘息空间。',
        effects: { kpi: 2, bossHp: -22, reputation: 1 },
        stampText: '极限讨价',
        stampTone: 'green',
      },
      {
        id: 'opt_outsourcing_cover',
        label: '私下找外部灵活用工劳务公司凑交付人头',
        flavorText: '花钱买人手顶住压力，但合规界线非常危险。',
        effects: { cash: -16, kpi: 3, morale: 2 },
        auditRiskChance: 0.7,
        auditRiskDraft: {
          title: '未走集采流程的第三方外协劳务转包隐患',
          severity: 'HIGH',
          compliancePenalty: 18,
          cashPenalty: 16,
          kpiPenalty: 7,
        },
        riskHint: '⚠️ 高概率埋下审计暗雷（违规外协转包）',
        stampText: '暗渡陈仓',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_free_3d_screen',
    title: '大领导下周视察，兄弟部门要免费 3D 酷炫大屏',
    category: 'LEADER_PIVOT',
    npcName: '兄弟部门赵处长',
    npcRole: '集团综合办',
    npcAvatar: 'leader',
    dialogue:
      '“老弟帮个忙！大领导下周三来视察，我们要一个赛博朋克风 3D 数字孪生驾驶舱，数据先写死也行，预算嘛……咱们一家人不谈钱！”',
    contextNote: '零预算、极限工期 5 天，做了没钱，不做据说要在领导面前告状。',
    options: [
      {
        id: 'opt_build_free',
        label: '通宵赶工免费做！顺手塞进我司 Logo',
        flavorText: '全员怨气冲天，但大领导视察时连连点赞。',
        effects: { cash: -6, kpi: 7, morale: -10, bossHp: -12 },
        projectProgressDelta: -8,
        stampText: '政绩拉满',
        stampTone: 'green',
      },
      {
        id: 'opt_template_reuse',
        label: '拿旧项目大屏换皮糊弄，假数据一顿猛造',
        flavorText: '省钱省力，就祈祷领导别现场点开二级下钻菜单。',
        effects: { kpi: 3, morale: -2 },
        auditRiskChance: 0.55,
        auditRiskDraft: {
          title: '视察演示大屏造假数据及未经审批调用内网素材',
          severity: 'MEDIUM',
          compliancePenalty: 14,
          cashPenalty: 8,
          kpiPenalty: 8,
        },
        riskHint: '⚠️ 可能埋下审计暗雷（演示造假与素材合规）',
        stampText: '换皮糊弄',
        stampTone: 'amber',
      },
      {
        id: 'opt_send_quote',
        label: '按流程发一份 18 万正式立项报价单过去',
        flavorText: '合规无懈可击，但兄弟部门彻底拉黑了你。',
        effects: { kpi: -8, compliance: 3, morale: 4 },
        stampText: '照章办事',
        stampTone: 'red',
      },
    ],
  },

  // ========== 合作伙伴梦游类 ==========
  {
    id: 'evt_partner_ghosting',
    title: '验收前夜，友商项目经理失联',
    category: 'PARTNER_SLEEPWALK',
    npcName: '友商销售小马',
    npcRole: '生态合作伙伴',
    npcAvatar: 'partner',
    dialogue:
      '“哥，我们项目经理昨晚手机掉火锅里了，实在联系不上……啥？给你们的接口文档是两年前 V1.0 废弃版？那明天验收要不先靠嘴讲？”',
    contextNote: '明天上午九点甲方终验评审会，核心接口全在报 500。',
    options: [
      {
        id: 'opt_allnighter_patch',
        label: '老板带队通宵抓包逆向，硬写兼容层救场',
        flavorText: '靠硬实力把锅焊死，项目保住了，人快没了。',
        effects: { bossHp: -24, morale: -8, reputation: 2 },
        projectProgressDelta: 6,
        stampText: '极限救场',
        stampTone: 'green',
      },
      {
        id: 'opt_pay_emergency',
        label: '花钱请第三方外援专家通宵排障，事后找友商扯皮',
        flavorText: '钞能力解决燃眉之急，友商大概率装傻不认账。',
        effects: { cash: -16, reputation: 1, morale: -2 },
        stampText: '花钱消灾',
        stampTone: 'amber',
      },
      {
        id: 'opt_postpone_blame',
        label: '直接向甲方发函甩锅友商，申请延期验收',
        flavorText: '虽然占理，但总包方连带背锅，口碑和进度双损。',
        effects: { reputation: -6, kpi: -5, compliance: 1 },
        projectProgressDelta: -15,
        stampText: '延期背锅',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_partner_missing_zero',
    title: '联合投标，友商报价少打了一个零',
    category: 'PARTNER_SLEEPWALK',
    npcName: '硬件伙伴老孙',
    npcRole: '联合体硬件供应商',
    npcAvatar: 'vendor',
    dialogue:
      '“完了完了！我们商务把 180 万服务器报价手抖写成 18 万，现在中标公示都发了！我们要弃标跑路，你们作为牵头方看着办吧！”',
    contextNote: '如果弃标，我司投标保证金没收还要被甲方拉入黑名单三年。',
    options: [
      {
        id: 'opt_split_loss',
        label: '咬牙帮衬补贴一部分差价，逼友商含泪履约',
        flavorText: '大出血保住中标信用，顺手收获一张厂商人情券。',
        effects: { cash: -30, reputation: 3, kpi: 2 },
        grantBuff: 'VENDOR_COUPON',
        stampText: '割肉保标',
        stampTone: 'amber',
      },
      {
        id: 'opt_swap_spec',
        label: '暗中与友商协商降配国产替代硬件蒙混过关',
        flavorText: '省下真金白银，但一旦审计核对设备序列号就要天塌。',
        effects: { cash: -8, bossHp: -8 },
        auditRiskChance: 0.8,
        auditRiskDraft: {
          title: '中标硬件配置私自降级，与招投标清单不符',
          severity: 'HIGH',
          compliancePenalty: 20,
          cashPenalty: 28,
          kpiPenalty: 9,
        },
        riskHint: '⚠️ 极高概率埋下高危审计暗雷（擅自变更投标配置）',
        stampText: '偷梁换柱',
        stampTone: 'red',
      },
      {
        id: 'opt_legal_cancel',
        label: '启动法务追责并主动向甲方申请废标重招',
        flavorText: '守住合规底线，但丢了商机还赔了保证金与口碑。',
        effects: { cash: -14, reputation: -7, compliance: 3, kpi: -6 },
        stampText: '壮士断腕',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_partner_overpromise',
    title: '友商销售在甲方领导面前吹爆不存在的功能',
    category: 'PARTNER_SLEEPWALK',
    npcName: '友商金牌销售 Kevin',
    npcRole: '渠道合作伙伴',
    npcAvatar: 'partner',
    dialogue:
      '“我刚才跟甲方局长拍胸脯了，咱们这套 AI 系统能精准预测未来三天机房哪根网线会断！局长高兴坏了，已经手写加进验收单里了！”',
    contextNote: '你手下的研发工程师已经提着键盘冲向会议室了。',
    options: [
      {
        id: 'opt_rule_engine',
        label: '研发加班加个“智能故障预警规则引擎”圆回来',
        flavorText: '把“算命”包装成“阈值趋势预测”，技术团队掉层皮。',
        effects: { cash: -10, morale: -10, reputation: 2 },
        projectProgressDelta: -8,
        stampText: '勉强圆谎',
        stampTone: 'amber',
      },
      {
        id: 'opt_clarify_client',
        label: '立刻登门向甲方澄清技术边界，剔除玄学条款',
        flavorText: '挨了一顿骂，但避免了烂尾和审计虚假验收。',
        effects: { reputation: -4, compliance: 3, bossHp: -12 },
        stampText: '及时止损',
        stampTone: 'green',
      },
      {
        id: 'opt_fake_alert',
        label: '顺水推舟，写个随机数弹窗模块应付终验',
        flavorText: '当天演示一片掌声，审计和运维以后怎么收场不管了。',
        effects: { kpi: 2, morale: -4 },
        auditRiskChance: 0.7,
        auditRiskDraft: {
          title: '验收单存在虚假功能演示（伪造 AI 故障预测模块）',
          severity: 'HIGH',
          compliancePenalty: 18,
          cashPenalty: 18,
          kpiPenalty: 9,
        },
        riskHint: '⚠️ 高概率埋下审计暗雷（验收功能造假）',
        stampText: '玄学交付',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_elv_cabinet_fire',
    title: '弱电施工分包队现场接错线烧了甲方机柜',
    category: 'PARTNER_SLEEPWALK',
    npcName: '甲方物业张经理',
    npcRole: '工程现场负责人',
    npcAvatar: 'vendor',
    dialogue:
      '“你们分包队把 220V 强电捅进交换机弱电口了！整个三楼机柜冒蓝烟，分包工头刚拎着工具箱打车跑了！你们现在立刻给个说法！”',
    contextNote: '工程弱电类专属危机：甲方核心交换机已成烤红薯。',
    requiredCategory: 'ELV',
    options: [
      {
        id: 'opt_replace_fast',
        label: '连夜自掏腰包采购全新交换机恢复，全额赔付',
        flavorText: '肉疼但专业，甲方认可你们敢担当。',
        effects: { cash: -24, reputation: 2, compliance: 2, bossHp: -12 },
        projectCategoryTarget: 'ELV',
        projectProgressDelta: 4,
        stampText: '赔钱保誉',
        stampTone: 'green',
      },
      {
        id: 'opt_secondhand_fix',
        label: '去电子城淘台二手同款机子连夜换上糊弄过去',
        flavorText: '省了大半赔偿费，但设备资产码和维保期全是雷。',
        effects: { cash: -8, morale: -4 },
        auditRiskChance: 0.75,
        auditRiskDraft: {
          title: '机柜事故私用二手非原厂设备替代，未履行事故上报',
          severity: 'HIGH',
          compliancePenalty: 18,
          cashPenalty: 22,
          kpiPenalty: 7,
        },
        riskHint: '⚠️ 高概率埋下审计暗雷（隐瞒事故与二手设备替代）',
        stampText: '暗度险关',
        stampTone: 'red',
      },
      {
        id: 'opt_freeze_claim',
        label: '报警固定证据并停工走保险理赔流程',
        flavorText: '一分冤枉钱不花，但工程直接停摆耽误工期。',
        effects: { compliance: 3, reputation: -5, cash: -4 },
        projectCategoryTarget: 'ELV',
        projectProgressDelta: -18,
        stampText: '停工走险',
        stampTone: 'amber',
      },
    ],
  },

  // ========== 审计、甲方与团队危机类 ==========
  {
    id: 'evt_audit_380_invoice',
    title: '审计组死磕三年前一张 380 元辅材发票',
    category: 'AUDIT_STORM',
    npcName: '审计组严老师',
    npcRole: '集团内审巡察组',
    npcAvatar: 'auditor',
    dialogue:
      '“这张三年前买网线水晶头的 380 元报销单，为什么没有三家比价截图？限你们 48 小时内把原始比价记录、库房出入库签字和经办人手写说明交上来！”',
    contextNote: '当时的经办人两年前就已经离职去卖咖啡了。',
    options: [
      {
        id: 'opt_dig_archive',
        label: '全员暂停杂务，翻遍地下室档案袋并联系前员工补说明',
        flavorText: '折腾得人仰马翻，勉强稳住合规底线。',
        effects: { compliance: 4, morale: -8, bossHp: -16 },
        projectProgressDelta: -6,
        stampText: '台账闭环',
        stampTone: 'green',
      },
      {
        id: 'opt_self_refund',
        label: '老板自掏腰包退赔 380 元并附深刻检讨书快速结案',
        flavorText: '认错态度极佳，花小钱免去继续深挖的风险。',
        effects: { cash: -3, compliance: 2, kpi: -4, bossHp: -6 },
        stampText: '退赔整改',
        stampTone: 'amber',
      },
      {
        id: 'opt_photoshop_quote',
        label: '让行政连夜补做三张电商历史比价截图凑数',
        flavorText: '省时省力，但要是被审计看出图片创建日期就完蛋。',
        effects: { morale: -2 },
        auditRiskChance: 0.72,
        auditRiskDraft: {
          title: '涉嫌伪造历史比价截图应对内审检查',
          severity: 'HIGH',
          compliancePenalty: 22,
          cashPenalty: 12,
          kpiPenalty: 10,
        },
        riskHint: '⚠️ 极高风险埋下审计暗雷（伪造审计佐证材料）',
        stampText: '铤而走险',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_colorful_black',
    title: '甲方换了新总监，推翻 80% 成品要“五彩斑斓的黑”',
    category: 'CLIENT_CHAOS',
    npcName: '甲方新任陈总监',
    npcRole: '甲方数字化总监',
    npcAvatar: 'client',
    dialogue:
      '“前任定下的界面太土了！我要一种低调奢华、大气沉稳、但又透着科技感的‘五彩斑斓的黑’！顺便把核心流程全部按我上家公司的习惯重写一遍，合同价不变哈！”',
    contextNote: '软件开发类专属噩梦：需求蔓延直接拉爆排期。',
    requiredCategory: 'SOFTWARE',
    options: [
      {
        id: 'opt_overtime_redo',
        label: '忍气吞声接下改版，买奶茶安抚研发加班重构',
        flavorText: '保住了甲方爸爸好感度，但工期延后、团队士气大伤。',
        effects: { cash: -7, morale: -12, reputation: 2 },
        projectCategoryTarget: 'SOFTWARE',
        projectProgressDelta: -16,
        stampText: '含泪返工',
        stampTone: 'amber',
      },
      {
        id: 'opt_change_order',
        label: '拿出合同范围说明书，要求签补充变更协议加钱',
        flavorText: '甲方不情愿地批了小额变更费，但对你印象变差。',
        effects: { cash: 10, reputation: -4, compliance: 2, bossHp: -10 },
        projectCategoryTarget: 'SOFTWARE',
        projectProgressDelta: -6,
        stampText: '变更增费',
        stampTone: 'green',
      },
      {
        id: 'opt_dark_theme_hack',
        label: '只套一层炫酷暗黑皮肤+粒子特效，核心逻辑一字不动',
        flavorText: '视觉忽悠大师上线，居然把新总监唬得一愣一愣的。',
        effects: { bossHp: -10, morale: 3, reputation: 1 },
        auditRiskChance: 0.45,
        auditRiskDraft: {
          title: '软件需求变更未走评审记录，交付物与纪要存在偏差',
          severity: 'LOW',
          compliancePenalty: 10,
          cashPenalty: 6,
          kpiPenalty: 4,
        },
        riskHint: '⚠️ 可能埋下审计暗雷（变更纪要不符）',
        stampText: '皮肤糊弄',
        stampTone: 'amber',
      },
    ],
  },
  {
    id: 'evt_outsourcing_stock',
    title: '外包驻场工程师在甲方工位炒股被抓拍',
    category: 'TEAM_CRISIS',
    npcName: '甲方外包管理办李姐',
    npcRole: '甲方驻场主管',
    npcAvatar: 'client',
    dialogue:
      '“贵司驻场人员在上午 10 点开盘高峰，双屏看 K 线还外放财经直播，被我们巡检抓了现行！今天不给处理意见，这个月人天费用全扣！”',
    contextNote: '人员外包类专属翻车：现金奶牛险些断流。',
    requiredCategory: 'OUTSOURCING',
    options: [
      {
        id: 'opt_apologize_fine',
        label: '老板带果篮登门致歉，扣减部分当月服务费息事宁人',
        flavorText: '丢点小钱和面子，保住了驻场框架大单。',
        effects: { cash: -7, reputation: -3, bossHp: -10, compliance: 1 },
        stampText: '致歉保单',
        stampTone: 'amber',
      },
      {
        id: 'opt_strict_discipline',
        label: '严肃通报批评并全公司装电脑监控软件，向甲方表决心',
        flavorText: '甲方非常满意，但全公司研发瞬间炸锅士气暴跌。',
        effects: { reputation: 2, compliance: 3, morale: -15 },
        stampText: '铁腕整顿',
        stampTone: 'red',
      },
      {
        id: 'opt_private_dinner',
        label: '私下约甲方主管吃顿饭把照片压下来',
        flavorText: '当月一分没扣，但招待费和纪检风险悄悄挂上了号。',
        effects: { cash: -5, morale: 2 },
        auditRiskChance: 0.6,
        auditRiskDraft: {
          title: '驻场违纪未按规定通报，存在异常客情招待支出',
          severity: 'MEDIUM',
          compliancePenalty: 14,
          cashPenalty: 10,
          kpiPenalty: 6,
        },
        riskHint: '⚠️ 可能埋下审计暗雷（异常客情公关）',
        stampText: '私下平事',
        stampTone: 'amber',
      },
    ],
  },
  {
    id: 'evt_competitor_poach',
    title: '高薪挖角！竞对出双倍工资撬你的核心骨干',
    category: 'TEAM_CRISIS',
    npcName: '核心技术骨干',
    npcRole: '团队顶梁柱',
    npcAvatar: 'engineer',
    dialogue:
      '“老板，我挺舍不得团队的，但对面大厂猎头刚给了双倍薪资的 Offer，家里马上要还房贷……你给我交个底，咱们这儿未来咋规划？”',
    contextNote: '如果放走主力，在建项目士气和口碑都会受挫。',
    triggerWhenHasFdeOrSenior: true,
    options: [
      {
        id: 'opt_retention_bonus',
        label: '当场特批一笔 18 万留才签约奖金 + 承诺核心带队权',
        flavorText: '真金白银最实在，骨干当场撕了猎头 Offer！',
        effects: { cash: -18, morale: 9, reputation: 2 },
        projectProgressDelta: 6,
        stampText: '重金留才',
        stampTone: 'green',
      },
      {
        id: 'opt_heart_talk',
        label: '深夜请吃烧烤打感情牌 + 许诺年底项目分红',
        flavorText: '老板亲自掏心窝子，勉强稳住人心但透支精力。',
        effects: { cash: -3, bossHp: -20, morale: 3 },
        stampText: '走心留人',
        stampTone: 'amber',
      },
      {
        id: 'opt_let_go_blessing',
        label: '尊重市场规律，开欢送会好聚好散并立刻整理交接文档',
        flavorText: '没花冤枉钱，但团队略显失落，项目进度受阻。',
        effects: { morale: -10, compliance: 2, reputation: 1 },
        projectProgressDelta: -12,
        stampText: '体面送别',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_zeroday_alert',
    title: '生产环境突发零日高危漏洞，连夜被通报整改',
    category: 'AUDIT_STORM',
    npcName: '网信办应急值班员',
    npcRole: '安全监管通报',
    npcAvatar: 'sec',
    dialogue:
      '“凌晨 2:15 紧急通报！贵司承建的在线平台检出高危远程代码执行 0day 漏洞，请于今日中午 12 点前完成封堵并提交溯源报告，否则全网点名！”',
    contextNote: '网络安全与集成项目的终极高压时刻，分秒必争。',
    options: [
      {
        id: 'opt_emergency_warroom',
        label: '拉起通宵战情室，停服打补丁+购买应急安全加固服务',
        flavorText: '高成本极限抢修，11:50 惊险通过复测！',
        effects: { cash: -16, compliance: 4, reputation: 2, bossHp: -18, morale: -6 },
        stampText: '满分封堵',
        stampTone: 'green',
      },
      {
        id: 'opt_waf_workaround',
        label: '先在防火墙上临时切规则拦住扫描器，补丁下周再打',
        flavorText: '省钱省事，但监管复检若深度扫描必炸。',
        effects: { cash: -2, compliance: -6 },
        auditRiskChance: 0.72,
        auditRiskDraft: {
          title: '高危 0day 漏洞仅靠 WAF 临时规避，未根治底层缺陷',
          severity: 'HIGH',
          compliancePenalty: 20,
          cashPenalty: 15,
          kpiPenalty: 9,
        },
        riskHint: '⚠️ 高概率埋下安全审计暗雷（漏洞未彻底整改）',
        stampText: '临时遮羞',
        stampTone: 'red',
      },
      {
        id: 'opt_shut_system',
        label: '果断下线业务系统 48 小时彻底重构排查',
        flavorText: '合规安全第一，但甲方投诉电话把你手机打爆。',
        effects: { compliance: 5, reputation: -7, kpi: -5 },
        stampText: '断网自救',
        stampTone: 'amber',
      },
    ],
  },

  // ========== 其余 8 张职场漫画事件 ==========
  {
    id: 'evt_client_payment_delay',
    title: '甲方财务年底关账，回款要拖到“明年春天”',
    category: 'CLIENT_CHAOS',
    npcName: '甲方财务孙科长',
    npcRole: '甲方资金结算部',
    npcAvatar: 'client',
    dialogue:
      '“你们的发票收到了，但我们领导出国考察去了，签字笔锁在抽屉里。要不你们先打个 9 折走绿色通道，或者等明年开春再排号？”',
    contextNote: '账面现金告急，拖账期简直是在给公司放血。',
    triggerWhenLowCash: true,
    options: [
      {
        id: 'opt_discount_fastcash',
        label: '认栽让利走加急通道，立刻落袋 20 万救命现金',
        flavorText: '现金为王，活下去比面子重要！',
        effects: { cash: 20, reputation: -3, kpi: 1 },
        stampText: '落袋为安',
        stampTone: 'green',
      },
      {
        id: 'opt_boss_camp_office',
        label: '老板亲自去甲方走廊蹲点堵领导签字',
        flavorText: '靠脸皮厚度硬生生把 15 万款项催了回来。',
        effects: { cash: 15, bossHp: -22, morale: 3 },
        stampText: '蹲点讨债',
        stampTone: 'amber',
      },
      {
        id: 'opt_wait_standard',
        label: '走正规发函排队，绝不折价破坏行业规矩',
        flavorText: '保住了合同尊严与合规，但这个月一分钱没进账。',
        effects: { compliance: 2, reputation: 2 },
        stampText: '坚守原则',
        stampTone: 'amber',
      },
    ],
  },
  {
    id: 'evt_cloud_bill_shock',
    title: '测试环境 GPU 忘关，云厂商账单突然飙到 18 万',
    category: 'TEAM_CRISIS',
    npcName: '运维小哥阿哲',
    npcRole: '研发基础设施组',
    npcAvatar: 'engineer',
    dialogue:
      '“老板救命！上周谁在公有云开了 8 张 H100 跑微调脚本忘了停机，刚才云厂商发欠费停机预警，账单 18 万……”',
    contextNote: '你的心脏和公司现金流同时骤停了一拍。',
    options: [
      {
        id: 'opt_negotiate_cloud',
        label: '老板亲自找云厂商大客户经理哭诉，软磨硬泡申请 5 折减免',
        flavorText: '云厂商看在老客户份上给了代金券，实付 9 万并加上预算告警。',
        effects: { cash: -9, bossHp: -15, compliance: 1 },
        stampText: '砍价成功',
        stampTone: 'green',
      },
      {
        id: 'opt_pay_and_review',
        label: '全额买单不扣员工工资，但立刻建立资源审批机制',
        flavorText: '团队感动得热泪盈眶，士气和流程规范双双提升。',
        effects: { cash: -18, morale: 8, compliance: 3 },
        stampText: '大气担责',
        stampTone: 'amber',
      },
      {
        id: 'opt_shift_project_cost',
        label: '把这笔算力费拆分摊派进在建项目成本里报销',
        flavorText: '表面账目平了，但跨项目列支成本是审计最爱抓的肥羊。',
        effects: { cash: -6, kpi: 1 },
        auditRiskChance: 0.7,
        auditRiskDraft: {
          title: '公有云算力费用跨项目违规分摊列支',
          severity: 'MEDIUM',
          compliancePenalty: 16,
          cashPenalty: 14,
          kpiPenalty: 6,
        },
        riskHint: '⚠️ 高概率埋下审计暗雷（跨项目违规列支）',
        stampText: '乾坤挪移',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_group_reorg_rumor',
    title: '集团茶水间盛传“要合并裁剪子公司”',
    category: 'TEAM_CRISIS',
    npcName: '行政 HR 小美',
    npcRole: '综合管理部',
    npcAvatar: 'hr',
    dialogue:
      '“老板，脉脉匿名区有人爆料咱们公司年底要和兄弟单位合并，研发们今天一下午都在更新简历，连代码都不提交了！”',
    contextNote: '谣言比项目延期更可怕，团队人心浮动。',
    options: [
      {
        id: 'opt_townhall_feast',
        label: '召开全员坦诚沟通会 + 晚上全公司海鲜自助团建',
        flavorText: '吃饱喝足稳住军心，老板顺便公开账本打消焦虑。',
        effects: { cash: -9, morale: 12, bossHp: -10 },
        stampText: '军心大定',
        stampTone: 'green',
      },
      {
        id: 'opt_ask_hq',
        label: '直接杀去集团总部找一把手要明确表态和背书',
        flavorText: '拿到总部一纸稳定军心的批示，考核分也稳了些。',
        effects: { bossHp: -18, kpi: 4, morale: 6 },
        stampText: '拿到尚方剑',
        stampTone: 'green',
      },
      {
        id: 'opt_ignore_rumor',
        label: '发一封措辞严厉的内部邮件要求“不信谣不传谣”',
        flavorText: '没花钱，但大家觉得此地无银三百两，士气继续下滑。',
        effects: { morale: -11, compliance: 1 },
        stampText: '冷处理',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_gov_subsidy_window',
    title: '区科委突发“人工智能创新示范企业”补贴申报',
    category: 'LEADER_PIVOT',
    npcName: '政策申报顾问老周',
    npcRole: '科技服务专员',
    npcAvatar: 'hr',
    dialogue:
      '“窗口期就剩 72 小时！只要你们把最近做过的系统包装成创新案例报上去，批下来就是真金白银的科创补贴，还能上区里表彰名单！”',
    contextNote: '难得一见的政策红利，但也考验材料真实度。',
    options: [
      {
        id: 'opt_honest_apply',
        label: '抽调人手按真实成果严谨申报，绝不注水',
        flavorText: '稳稳拿到 14 万补贴与珍贵的口碑背书！',
        effects: { cash: 14, reputation: 3, kpi: 4, bossHp: -14 },
        stampText: '获批补贴',
        stampTone: 'green',
      },
      {
        id: 'opt_exaggerate_apply',
        label: '找中介把指标润色翻倍，冲击最高一档 28 万补贴',
        flavorText: '补贴拿到手软，但明年经信委抽查复核时悬着一把剑。',
        effects: { cash: 28, reputation: 2, kpi: 5 },
        auditRiskChance: 0.68,
        auditRiskDraft: {
          title: '科创补贴申报材料业绩指标夸大，面临追缴风险',
          severity: 'HIGH',
          compliancePenalty: 18,
          cashPenalty: 30,
          kpiPenalty: 9,
        },
        riskHint: '⚠️ 高概率埋下审计暗雷（补贴材料夸大追缴）',
        stampText: '重金博弈',
        stampTone: 'amber',
      },
      {
        id: 'opt_skip_focus',
        label: '项目交付要紧，放弃折腾材料专注手头业务',
        flavorText: '全员不用加班写材料，手头项目顺畅提速。',
        effects: { morale: 4 },
        projectProgressDelta: 8,
        stampText: '专注交付',
        stampTone: 'green',
      },
    ],
  },
  {
    id: 'evt_procurement_audit_tip',
    title: '集采平台突击检查：三家供应商共用同一个联系人电话',
    category: 'AUDIT_STORM',
    npcName: '纪检风控专员',
    npcRole: '集团合规风控部',
    npcAvatar: 'auditor',
    dialogue:
      '“你们上个项目询价的三家硬件代理商，系统一查发现居然留了同一个座机号！这涉嫌围标串标，立刻给出合理解释！”',
    contextNote: '其实只是采购员偷懒让熟人找了两家陪跑。',
    options: [
      {
        id: 'opt_redo_bidding',
        label: '主动废止该轮询价，重新走公开集采并内部通报整改',
        flavorText: '工期略受影响且多花了点采购差价，但彻底排雷！',
        effects: { cash: -12, compliance: 5, kpi: -3 },
        projectProgressDelta: -10,
        stampText: '彻底排雷',
        stampTone: 'green',
      },
      {
        id: 'opt_explain_mistake',
        label: '提交情况说明称“代理商填表笔误”，硬顶着走完流程',
        flavorText: '暂时糊弄过去，但台账上留了一笔沉重的问号。',
        effects: { compliance: -8, bossHp: -10 },
        auditRiskChance: 0.7,
        auditRiskDraft: {
          title: '询价供应商疑似关联围标，未重新招标直接签约',
          severity: 'HIGH',
          compliancePenalty: 20,
          cashPenalty: 20,
          kpiPenalty: 8,
        },
        riskHint: '⚠️ 高概率埋下高危审计暗雷（疑似围标）',
        stampText: '强行闯关',
        stampTone: 'red',
      },
      {
        id: 'opt_hire_lawfirm',
        label: '花钱请外部合规顾问出具独立核查意见书',
        flavorText: '专业背书摆平质疑，顺手学到一套正规招采模板。',
        effects: { cash: -14, compliance: 4, reputation: 1 },
        stampText: '合规背书',
        stampTone: 'green',
      },
    ],
  },
  {
    id: 'evt_integration_legacy_api',
    title: '集成现场发现甲方老系统跑在 Windows XP 上',
    category: 'CLIENT_CHAOS',
    npcName: '现场实施工程师',
    npcRole: '集成交付一线',
    npcAvatar: 'engineer',
    dialogue:
      '“老板，甲方核心业务库跑在一台贴满封条的 XP 老机器上，没有 API、没有源码，原厂 2016 年就倒闭了，甲方还不准重启！”',
    contextNote: '集成服务类经典魔幻现场：科技考古现场。',
    requiredCategory: 'INTEGRATION',
    options: [
      {
        id: 'opt_rpa_screen',
        label: '祭出 RPA 模拟点击 + OCR 屏幕抓取曲线救国',
        flavorText: '虽然架构师看吐了，但真的跑通了！',
        effects: { cash: -7, morale: -4, reputation: 2 },
        projectCategoryTarget: 'INTEGRATION',
        projectProgressDelta: 10,
        stampText: '黑科技通车',
        stampTone: 'green',
      },
      {
        id: 'opt_db_mirror',
        label: '派资深工程师写底层只读镜像同步工具，稳扎稳打',
        flavorText: '花时间但极其稳定，甲方信息科长直呼专业。',
        effects: { bossHp: -12, reputation: 3, compliance: 2 },
        projectCategoryTarget: 'INTEGRATION',
        projectProgressDelta: 4,
        stampText: '架构宗师',
        stampTone: 'green',
      },
      {
        id: 'opt_scope_exclude',
        label: '以“老旧系统不具备对接条件”为由将该模块踢出本期范围',
        flavorText: '省下天大麻烦，但甲方觉得你太会躲事。',
        effects: { reputation: -5, kpi: -4, morale: 3 },
        projectCategoryTarget: 'INTEGRATION',
        projectProgressDelta: 8,
        stampText: '甩掉包袱',
        stampTone: 'amber',
      },
    ],
  },
  {
    id: 'evt_annual_award_show',
    title: '行业年度峰会邀请你司上台领“数字化先锋奖”',
    category: 'PARTNER_SLEEPWALK',
    npcName: '峰会组委会秘书',
    npcRole: '行业协会',
    npcAvatar: 'partner',
    dialogue:
      '“恭喜贵司入围年度大奖！只要赞助 15 万展位+晚宴费，明天就能站 C 位领奖杯，顺便安排两位甲方大咖跟您合影发通稿！”',
    contextNote: '花钱买奖业内皆知，但想攒市场口碑实在太难了。',
    options: [
      {
        id: 'opt_buy_award',
        label: '赞助上台拿奖！大合照发朋友圈并贴进公司展厅',
        flavorText: '花一笔营销费换取珍贵的市场曝光与集团认可。',
        effects: { cash: -15, reputation: 4, kpi: 4 },
        stampText: 'C位拿奖',
        stampTone: 'green',
      },
      {
        id: 'opt_free_panel',
        label: '拒付赞助费，靠硬核技术案例蹭一个免费圆桌嘉宾席位',
        flavorText: '老板亲自登台脱稿输出干货，零成本赚来口碑！',
        effects: { bossHp: -16, reputation: 3, kpi: 2 },
        stampText: '凭实力出圈',
        stampTone: 'green',
      },
      {
        id: 'opt_decline_award',
        label: '礼貌婉拒，把钱留给团队发季度下午茶和加班餐',
        flavorText: '没蹭到外部流量，但公司内部其乐融融。',
        effects: { cash: -4, morale: 9 },
        stampText: '务实宠员工',
        stampTone: 'amber',
      },
    ],
  },
  {
    id: 'evt_open_source_license',
    title: '第三方代码扫描爆出项目误用了 GPL 传染协议组件',
    category: 'AUDIT_STORM',
    npcName: '法务知识产权顾问',
    npcRole: '集团法务部',
    npcAvatar: 'auditor',
    dialogue:
      '“代码合规扫描亮红灯了！你们核心模块引用了一个强传染 GPL 开源库，一旦交付商用可能被要求开源全部源码，甚至吃知识产权官司！”',
    contextNote: '研发小哥：我以为 GitHub 上能 clone 下来的都是免费的……',
    options: [
      {
        id: 'opt_rewrite_clean',
        label: '立刻组织重构替换成 Apache/MIT 合规组件',
        flavorText: '牺牲一点本月进度，换来彻底的知识产权安全。',
        effects: { compliance: 5, morale: -6, cash: -5 },
        projectProgressDelta: -10,
        stampText: '代码洗白',
        stampTone: 'green',
      },
      {
        id: 'opt_buy_commercial',
        label: '直接向原作者购买商业授权许可，一劳永逸',
        flavorText: '花钱买省心，进度丝毫不受影响！',
        effects: { cash: -16, compliance: 4, reputation: 1 },
        stampText: '正版授权',
        stampTone: 'green',
      },
      {
        id: 'opt_hide_source',
        label: '把源码混淆编译成二进制包交付，赌没人反编译',
        flavorText: '省钱省工期，但埋下一颗随时可能爆炸的法务大雷。',
        effects: { morale: 2 },
        auditRiskChance: 0.72,
        auditRiskDraft: {
          title: '商用交付软件违规夹带 GPL 开源组件，存在法务侵权隐患',
          severity: 'HIGH',
          compliancePenalty: 20,
          cashPenalty: 22,
          kpiPenalty: 7,
        },
        riskHint: '⚠️ 高概率埋下法务与审计暗雷（开源协议侵权）',
        stampText: '混淆过关',
        stampTone: 'red',
      },
    ],
  },
];

/** 每年 12 月底（第 12 / 24 回合）强制触发的年终奖决策事件 */
export function createAnnualBonusEvent(state: GameState): EventCard {
  const fiscalYear = Math.ceil(state.turn / 12);
  const totalPayroll = Math.max(
    8,
    Math.round(state.staff.reduce((sum, s) => sum + s.monthlySalary, 0)),
  );
  const normalBonus = totalPayroll; // 一般发：1 个月月薪（十三薪）
  const generousBonus = Math.round(totalPayroll * 2.2); // 超发：2.2 个月月薪

  return {
    id: `evt_annual_bonus_fy${fiscalYear}`,
    title: `第 ${fiscalYear} 财年岁末：全员年终奖拍板大会`,
    category: 'TEAM_CRISIS',
    npcName: '财务与 HR 联合代表',
    npcRole: '年终薪酬委员会',
    npcAvatar: 'hr',
    dialogue: `“老板，12 月底封账在即，全公司 ${state.staff.length} 名同事都在盯着年终奖方案！公司目前月薪总盘子约 ${totalPayroll} 万，今年这笔奖金您打算怎么发？”`,
    contextNote: `每年 12 月底固定触发：不发可保现金流但士气暴跌，超发能极大提振团队士气与雇主口碑。`,
    options: [
      {
        id: 'opt_bonus_none',
        label: '今年市场寒冬，不发年终奖（发一封情真意切的感谢信）',
        flavorText: '一分钱不掏守住账面现金，但群里瞬间鸦雀无声，全员心凉半截。',
        effects: { cash: 0, morale: -18 },
        stampText: '颗粒无收',
        stampTone: 'red',
      },
      {
        id: 'opt_bonus_normal',
        label: `按行情一般发：全员 1 倍月薪十三薪（支出 ${normalBonus} 万）`,
        flavorText: '中规中矩兑现基本预期，团队情绪平稳回暖。',
        effects: { cash: -normalBonus, morale: 7 },
        stampText: '稳健发奖',
        stampTone: 'amber',
      },
      {
        id: 'opt_bonus_generous',
        label: `豪气超发年终奖：2.2 倍月薪 + 阳光普照礼盒（支出 ${generousBonus} 万）`,
        flavorText: '全员沸腾刷屏晒朋友圈，士气拉满，行业口碑也随之小幅上涨！',
        effects: { cash: -generousBonus, morale: 18, reputation: 2 },
        stampText: '壕气超发',
        stampTone: 'green',
      },
    ],
  };
}

export function drawContextualEvent(state: GameState): EventCard {
  // 每年 12 月底（第 12 / 24 回合）固定触发年终奖决策事件
  if (state.turn % 12 === 0) {
    return createAnnualBonusEvent(state);
  }

  const recentSet = new Set(state.recentEventIds.slice(-5));
  const activeCategories = new Set(state.activeProjects.map((p) => p.category));
  const hasSeniorOrFde = state.staff.some(
    (s) => s.role === 'FDE' || s.role === 'SEC' || s.efficiency >= 120,
  );

  const candidates = EVENT_CARDS.filter((evt) => {
    if (recentSet.has(evt.id)) return false;
    if (evt.requiredCategory && !activeCategories.has(evt.requiredCategory)) {
      return false;
    }
    if (evt.minTurn && state.turn < evt.minTurn) return false;
    if (evt.triggerWhenHasFdeOrSenior && !hasSeniorOrFde) return false;
    return true;
  });

  const pool = candidates.length > 0 ? candidates : EVENT_CARDS;

  const weighted = pool.map((evt) => {
    let weight = 1.0;
    if (evt.requiredCategory && activeCategories.has(evt.requiredCategory)) {
      weight += 1.4;
    }
    if (evt.triggerWhenLowCash && state.metrics.cash < 70) {
      weight += 1.6;
    }
    if (evt.category === 'PARTNER_SLEEPWALK' && state.vendorDinnerShieldTurns > 0) {
      weight *= 0.25;
    }
    if (evt.category === 'AUDIT_STORM' && state.metrics.compliance < 65) {
      weight += 1.0;
    }
    return { evt, weight };
  });

  const totalWeight = weighted.reduce((sum, item) => sum + item.weight, 0);
  let r = Math.random() * totalWeight;
  for (const item of weighted) {
    r -= item.weight;
    if (r <= 0) return item.evt;
  }
  return weighted[0].evt;
}

// ==================== 月度推进中随机抉择弹窗事件池（每月 0~2 次） ====================

interface MidMonthTemplate {
  kind: MidMonthPopupEvent['kind'];
  title: string;
  npcName: string;
  npcRole: string;
  npcAvatar: NpcAvatarType;
  description: string;
  cashRange: [number, number];
  moraleRange?: [number, number];
  complianceRange?: [number, number];
  auditRiskChance?: number;
  auditRiskTitle?: string;
  acceptLabel: string;
  rejectLabel: string;
}

const MID_MONTH_TEMPLATES: MidMonthTemplate[] = [
  // ---- 产生额外费用 → 提升士气 ----
  {
    kind: 'EXTRA_EXPENSE_MORALE',
    title: '行政申请：全员高配咖啡机与下午茶升级',
    npcName: '行政小美',
    npcRole: '行政后勤',
    npcAvatar: 'hr',
    description:
      '“老板，大家最近连轴转太辛苦了！要不要批一笔预算升级茶水间现磨咖啡机和每周三次品牌下午茶？”',
    cashRange: [-7, -4],
    moraleRange: [7, 11],
    acceptLabel: '批准采购！让大家喝爽',
    rejectLabel: '手头紧，继续喝速溶吧',
  },
  {
    kind: 'EXTRA_EXPENSE_MORALE',
    title: '研发联名请愿：周五晚上全员海底捞团建',
    npcName: '研发代表阿哲',
    npcRole: '技术团队',
    npcAvatar: 'engineer',
    description:
      '“老板，刚扛完一轮联调大伙快虚脱了，如果今晚您请客吃顿热乎的火锅，下周干活肯定更有劲！”',
    cashRange: [-9, -5],
    moraleRange: [8, 13],
    acceptLabel: '走！全员火锅我买单',
    rejectLabel: '发个口头表扬，改天再聚',
  },
  {
    kind: 'EXTRA_EXPENSE_MORALE',
    title: '工位焕新：批量更换人体工学椅与护眼屏',
    npcName: '工会委员老周',
    npcRole: '员工代表',
    npcAvatar: 'engineer',
    description:
      '“好几个同事腰椎间盘突出了，趁电商大促统一升级一波人体工学椅，大伙干活也能坐得住！”',
    cashRange: [-11, -6],
    moraleRange: [9, 14],
    acceptLabel: '批了！身体是革命的本钱',
    rejectLabel: '先忍忍，发两个腰靠凑合',
  },
  {
    kind: 'EXTRA_EXPENSE_MORALE',
    title: '深夜打车与加班餐报销上限放宽',
    npcName: '行政财务对接人',
    npcRole: '综合管理部',
    npcAvatar: 'hr',
    description:
      '“最近赶项目加班晚，员工抱怨报销额度太抠门。本月临时把夜宵和打车补贴翻倍如何？”',
    cashRange: [-6, -3],
    moraleRange: [6, 9],
    acceptLabel: '马上放宽！不能寒了人心',
    rejectLabel: '维持原报销标准',
  },

  // ---- 产生额外收入 → 减少合规 ----
  {
    kind: 'EXTRA_INCOME_COMPLIANCE',
    title: '熟人渠道来电：求挂靠走账返点抽成',
    npcName: '神秘渠道老钱',
    npcRole: '外部关系户',
    npcAvatar: 'partner',
    description:
      '“老弟，我手头有个硬件单子缺国企资质背书，走你们公司过个账，什么活都不用干，白赚一笔过桥返点费，干不干？”',
    cashRange: [12, 22],
    complianceRange: [-13, -8],
    auditRiskChance: 0.55,
    auditRiskTitle: '无实质业务支撑的通道走账返点隐患',
    acceptLabel: '收下这笔过桥费（合规划红）',
    rejectLabel: '严词拒绝！不碰灰色过账',
  },
  {
    kind: 'EXTRA_INCOME_COMPLIANCE',
    title: '第三方数据商高价收购历史脱敏测试样本',
    npcName: '数据掮客 Kevin',
    npcRole: '外部咨询公司',
    npcAvatar: 'vendor',
    description:
      '“听说你们之前项目沉淀了不少行业样本数据，稍微抹掉姓名字段打包卖给我们训模型，今天就能现金结算！”',
    cashRange: [14, 24],
    complianceRange: [-14, -9],
    auditRiskChance: 0.6,
    auditRiskTitle: '违规对外流转脱敏不完全的项目历史样本数据',
    acceptLabel: '变现回血（牺牲合规）',
    rejectLabel: '果断拉黑，守住数据红线',
  },
  {
    kind: 'EXTRA_INCOME_COMPLIANCE',
    title: '外部加急私活：不签正式合同、个人卡结算',
    npcName: '某创业公司王总',
    npcRole: '临时客户',
    npcAvatar: 'client',
    description:
      '“我们急着演示融资，三天帮我改个接口，不走繁琐招采也不签合同，直接打款补你们现金流！”',
    cashRange: [8, 16],
    complianceRange: [-10, -6],
    auditRiskChance: 0.45,
    auditRiskTitle: '未立项无合同的体外加急服务收款隐患',
    acceptLabel: '先赚一笔救命钱',
    rejectLabel: '没合同不接，合规优先',
  },
  {
    kind: 'EXTRA_INCOME_COMPLIANCE',
    title: '废旧服务器与测试设备“免报批”折价清仓',
    npcName: '二手回收商老赵',
    npcRole: '资产回收商',
    npcAvatar: 'vendor',
    description:
      '“库房那批淘汰的测试服务器走国资报废流程得等半年，我现在开面包车直接现金拉走，省事又来钱！”',
    cashRange: [9, 15],
    complianceRange: [-11, -7],
    auditRiskChance: 0.5,
    auditRiskTitle: '未经国资资产核销审批擅自变卖废旧设备',
    acceptLabel: '现钱落袋，马上清仓',
    rejectLabel: '老老实实走报废审批',
  },
];

function randIntInclusive(min: number, max: number): number {
  return Math.floor(min + Math.random() * (max - min + 1));
}

/**
 * 每月时间推进期间小概率随机生成 0~2 个抉择弹窗事件：
 * ~42% 整月不出现，~40% 出现 1 次，~18% 出现 2 次（严格不超过 2 次）
 */
export function rollMidMonthEvents(settledTurn: number): MidMonthPopupEvent[] {
  const roll = Math.random();
  let count = 0;
  if (roll < 0.42) count = 0;
  else if (roll < 0.82) count = 1;
  else count = 2;

  if (count === 0) return [];

  const shuffled = [...MID_MONTH_TEMPLATES].sort(() => Math.random() - 0.5);
  const chosen: MidMonthTemplate[] = [];
  if (count === 1) {
    chosen.push(shuffled[0]);
  } else {
    // 若出现 2 次，尽量一正一反（一次花钱涨士气，一次增收掉合规）增加博弈乐趣
    const exp = shuffled.find((t) => t.kind === 'EXTRA_EXPENSE_MORALE')!;
    const inc = shuffled.find((t) => t.kind === 'EXTRA_INCOME_COMPLIANCE')!;
    chosen.push(Math.random() < 0.5 ? exp : inc);
    chosen.push(chosen[0] === exp ? inc : exp);
  }

  const days =
    count === 1
      ? [randIntInclusive(7, 23)]
      : [randIntInclusive(6, 13), randIntInclusive(17, 25)];

  return chosen.map((tpl, idx) => ({
    id: `mid_m${settledTurn}_${idx}_${Date.now().toString(36)}`,
    day: days[idx],
    kind: tpl.kind,
    title: tpl.title,
    npcName: tpl.npcName,
    npcRole: tpl.npcRole,
    npcAvatar: tpl.npcAvatar,
    description: tpl.description,
    cashDelta: randIntInclusive(tpl.cashRange[0], tpl.cashRange[1]),
    moraleDelta: tpl.moraleRange
      ? randIntInclusive(tpl.moraleRange[0], tpl.moraleRange[1])
      : undefined,
    complianceDelta: tpl.complianceRange
      ? randIntInclusive(tpl.complianceRange[0], tpl.complianceRange[1])
      : undefined,
    auditRiskChance: tpl.auditRiskChance,
    auditRiskTitle: tpl.auditRiskTitle,
    acceptLabel: tpl.acceptLabel,
    rejectLabel: tpl.rejectLabel,
    choice: 'PENDING',
  }));
}
