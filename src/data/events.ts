import type {
  CompanyScaleTier,
  EventCard,
  EventOption,
  GameState,
  MidMonthPopupEvent,
  TechId,
} from '../types/game';
import { getCompanyScaleConfig } from './buffItems';
import { MID_MONTH_TEMPLATES, type MidMonthTemplate } from './midMonthEvents';
import { getTechModifiers } from './techTree';
export { MID_MONTH_TEMPLATES } from './midMonthEvents';

const img = (id: string) => `/images/events/${id}.webp`;

/**
 * 主事件池（47 张三选一漫画突发事件）：
 * - 原版 17 张核心职场事件（领导转向 / 伙伴梦游 / 审计风暴 / 甲方魔幻 / 团队危机）
 * - 新增 15 张香港特色非政治商政与民生事件（ICAC / 劳工处 / 港铁 / 八号风球 / 圣诞 / 复活节 / 科创局 / 警队网安 / 数字办 / 税务局 / 科学园 / 强积金 / 黑雨 / 中环午宴 / 周末冷气）
 * - 新增 15 张综合与正向红利事件（含士气、审计合规、专利及老客返单等正向机会）
 * 所有涉及金钱增减的选项在抽取时会通过 scaleEventCard() 按公司规模（1.0x / 1.4x / 1.8x）动态放大。
 */
export const EVENT_CARDS: EventCard[] = [
  // ==================== 原版 17 张核心事件 ====================
  {
    id: 'evt_boss_changed',
    title: '上面儿换人啦',
    category: 'LEADER_PIVOT',
    npcName: '陈主任（集团董事会办公室）',
    npcRole: '集团高层人事',
    npcAvatar: 'leader',
    sketchImage: img('evt_boss_changed'),
    dialogue:
      '“内部红头文件刚下！原分管咱们科技板块的王总调去管文旅了，新空降的林总下周一履新视察，听说他最讨厌旧班子的汇报套路，你们赶紧准备表态！”',
    contextNote: '一朝天子一朝臣，刚摸清上任领导的脾气，总部战略风向又要大洗牌。',
    options: [
      {
        id: 'opt_rewrite_deck',
        label: '连夜重做新战略汇报与迎新方案，第一时间递交投名状',
        flavorText: '摸透新领导风格抢占先机，考核稳步上扬，但花了一笔公关物料费且全员熬夜。',
        effects: { cash: -10, kpi: 8, morale: -6, bossHp: -12 },
        stampText: '抢占先机',
        stampTone: 'amber',
      },
      {
        id: 'opt_data_report',
        label: '不玩虚的，直接奉上完整合规台账与在手项目财务明细',
        flavorText: '用扎实数据与干净台账说话，赢得合规与口碑赞许，不过新领导觉得你略显古板。',
        effects: { kpi: -2, compliance: 6, reputation: 4, bossHp: -8 },
        stampText: '以数服人',
        stampTone: 'green',
      },
      {
        id: 'opt_wait_and_see',
        label: '低调观望不动声色，把精力留给一线项目交付和安抚团队',
        flavorText: '团队免于折腾士气回暖，省钱省力，只是在新领导第一印象里少了点存在感。',
        effects: { kpi: -6, morale: 6, bossHp: 5 },
        stampText: '静观其变',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_summit_allin',
    title: '昨夜一场峰会，今早全面 All-in 新风口',
    category: 'LEADER_PIVOT',
    npcName: '王总（集团分管副总）',
    npcRole: '集团高层',
    npcAvatar: 'leader',
    sketchImage: img('evt_summit_allin'),
    dialogue:
      '“昨晚我听完硅谷峰会彻夜难眠！什么传统集成都过时了，下个月你们必须拿出具身智能+低空经济落地案例，PPT 我周一就要！”',
    contextNote: '公司主营业务还在交付期，全员连无人机遥控器都没摸过。',
    options: [
      {
        id: 'opt_ppt_demo',
        label: '连夜手搓概念视频 + 租台机器狗拍 Demo',
        flavorText: '花小钱买平安，先把领导情绪价值拉满。',
        effects: { cash: -10, kpi: 4, morale: -7, bossHp: -10 },
        auditRiskChance: 0.35,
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
        effects: { cash: -20, kpi: 4, morale: -6, reputation: 2 },
        projectProgressDelta: -8,
        stampText: '硬核转型',
        stampTone: 'green',
      },
      {
        id: 'opt_push_back',
        label: '写三千字可行性报告，婉拒盲目跟风',
        flavorText: '摆数据讲账期，守住主业节奏但领导脸色很难看。',
        effects: { cash: -4, kpi: -11, compliance: 2, morale: 3, bossHp: -8 },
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
    sketchImage: img('evt_impossible_kpi'),
    dialogue:
      '“年中盘点刚开完，集团决定把你们外部营收目标上调 40%，同时集团各兄弟部室的数字化需求你们要发扬风格免费支持，人员编制嘛……今年冻结！”',
    contextNote: '会议室鸦雀无声，只有空调外机在悲鸣。',
    options: [
      {
        id: 'opt_sign_pledge',
        label: '咬牙签下军令状，回去画饼动员全员冲刺',
        flavorText: '表面服从保考核，全员靠咖啡续命。',
        effects: { cash: 4, kpi: 3, morale: -13, bossHp: -14 },
        stampText: '签军令状',
        stampTone: 'amber',
      },
      {
        id: 'opt_trade_terms',
        label: '当场哭穷谈判：免费做内部单，但按工时折算考核分',
        flavorText: '领导亲自下场磨嘴皮，换回一点喘息空间。',
        effects: { kpi: 2, morale: -4, reputation: 1, bossHp: -24 },
        stampText: '极限讨价',
        stampTone: 'green',
      },
      {
        id: 'opt_outsourcing_cover',
        label: '私下找外部灵活用工劳务公司凑交付人头',
        flavorText: '花钱买人手顶住压力，但合规界线非常危险。',
        effects: { cash: -14, kpi: 3, morale: 2 },
        auditRiskChance: 0.55,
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
    sketchImage: img('evt_free_3d_screen'),
    dialogue:
      '“老弟帮个忙！大领导下周三来视察，我们要一个赛博朋克风 3D 数字孪生驾驶舱，数据先写死也行，预算嘛……咱们一家人不谈钱！”',
    contextNote: '零预算、极限工期 5 天，做了没钱，不做据说要在领导面前告状。',
    options: [
      {
        id: 'opt_build_free',
        label: '通宵赶工免费做！顺手塞进我司 Logo',
        flavorText: '全员怨气冲天，但大领导视察时连连点赞。',
        effects: { cash: -7, kpi: 4, morale: -8, bossHp: -10 },
        projectProgressDelta: -6,
        stampText: '政绩拉满',
        stampTone: 'green',
      },
      {
        id: 'opt_template_reuse',
        label: '拿旧项目大屏换皮糊弄，假数据一顿猛造',
        flavorText: '省钱省力，就祈祷领导别现场点开二级下钻菜单。',
        effects: { kpi: 2, morale: -2, bossHp: -4 },
        auditRiskChance: 0.36,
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
        effects: { cash: -2, kpi: -10, compliance: 2, morale: 3 },
        stampText: '照章办事',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_partner_ghosting',
    title: '验收前夜，友商项目经理失联',
    category: 'PARTNER_SLEEPWALK',
    npcName: '友商销售小马',
    npcRole: '生态合作伙伴',
    npcAvatar: 'partner',
    sketchImage: img('evt_partner_ghosting'),
    dialogue:
      '“哥，我们项目经理昨晚手机掉火锅里了，实在联系不上……啥？给你们的接口文档是两年前 V1.0 废弃版？那明天验收要不先靠嘴讲？”',
    contextNote: '明天上午九点甲方终验评审会，核心接口全在报 500。',
    options: [
      {
        id: 'opt_allnighter_patch',
        label: '亲自挂帅通宵抓包逆向，硬写兼容层救场',
        flavorText: '靠硬实力把锅焊死，项目保住了，人快没了。',
        effects: { morale: -9, reputation: 2, bossHp: -24 },
        projectProgressDelta: 5,
        stampText: '极限救场',
        stampTone: 'green',
      },
      {
        id: 'opt_pay_emergency',
        label: '花钱请第三方外援专家通宵排障，事后找友商扯皮',
        flavorText: '钞能力解决燃眉之急，友商大概率装傻不认账。',
        effects: { cash: -18, compliance: 1, morale: -3, reputation: 1 },
        stampText: '花钱消灾',
        stampTone: 'amber',
      },
      {
        id: 'opt_postpone_blame',
        label: '直接向甲方发函甩锅友商，申请延期验收',
        flavorText: '虽然占理，但总包方连带背锅，口碑和进度双损。',
        effects: { cash: 5, kpi: -6, compliance: 2, reputation: -6 },
        projectProgressDelta: -12,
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
    sketchImage: img('evt_partner_missing_zero'),
    dialogue:
      '“完了完了！我们商务把 180 万服务器报价手抖写成 18 万，现在中标公示都发了！我们要弃标跑路，你们作为牵头方看着办吧！”',
    contextNote: '如果弃标，我司投标保证金没收还要被甲方拉入黑名单三年。',
    options: [
      {
        id: 'opt_split_loss',
        label: '咬牙帮衬补贴一部分差价，逼友商含泪履约',
        flavorText: '大出血保住中标信用，顺手收获一张厂商人情券。',
        effects: { cash: -32, kpi: 1, morale: -4, reputation: 2 },
        grantBuff: 'VENDOR_COUPON',
        stampText: '割肉保标',
        stampTone: 'amber',
      },
      {
        id: 'opt_swap_spec',
        label: '暗中与友商协商降配替代硬件蒙混过关',
        flavorText: '省下真金白银，但一旦审计核对设备序列号就要天塌。',
        effects: { cash: -4, morale: -2, bossHp: -8 },
        auditRiskChance: 0.32,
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
        effects: { cash: -10, kpi: -5, compliance: 3, reputation: -6 },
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
    sketchImage: img('evt_partner_overpromise'),
    dialogue:
      '“我刚才跟甲方局长拍胸脯了，咱们这套 AI 系统能精准预测未来三天机房哪根网线会断！局长高兴坏了，已经手写加进验收单里了！”',
    contextNote: '你手下的方案研发工程师已经提着键盘冲向会议室了。',
    options: [
      {
        id: 'opt_rule_engine',
        label: '研发加班加个“智能故障预警规则引擎”圆回来',
        flavorText: '把“算命”包装成“阈值趋势预测”，技术团队掉层皮。',
        effects: { cash: -12, morale: -9, reputation: 2 },
        projectProgressDelta: -8,
        stampText: '勉强圆谎',
        stampTone: 'amber',
      },
      {
        id: 'opt_clarify_client',
        label: '立刻登门向甲方澄清技术边界，剔除玄学条款',
        flavorText: '挨了一顿骂，但避免了烂尾和审计虚假验收。',
        effects: { cash: -5, compliance: 2, reputation: -6, bossHp: -16 },
        stampText: '及时止损',
        stampTone: 'green',
      },
      {
        id: 'opt_fake_alert',
        label: '顺水推舟，写个随机数弹窗模块应付终验',
        flavorText: '当天演示一片掌声，审计和运维以后怎么收场不管了。',
        effects: { kpi: 2, morale: -4 },
        auditRiskChance: 0.36,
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
    sketchImage: img('evt_elv_cabinet_fire'),
    dialogue:
      '“你们分包队把 220V 强电捅进交换机弱电口了！整个三楼机柜冒蓝烟，分包工头刚拎着工具箱打车跑了！你们现在立刻给个说法！”',
    contextNote: '工程弱电类专属危机：甲方核心交换机已成烤红薯。',
    requiredCategory: 'ELV',
    options: [
      {
        id: 'opt_replace_fast',
        label: '连夜自掏腰包采购全新交换机恢复，全额赔付',
        flavorText: '肉疼但专业，甲方认可你们敢担当。',
        effects: { cash: -28, compliance: 1, morale: -4, reputation: 2, bossHp: -16 },
        projectCategoryTarget: 'ELV',
        projectProgressDelta: 3,
        stampText: '赔钱保誉',
        stampTone: 'green',
      },
      {
        id: 'opt_secondhand_fix',
        label: '去电子城淘台二手同款机子连夜换上糊弄过去',
        flavorText: '省了大半赔偿费，但设备资产码和维保期全是雷。',
        effects: { cash: -6, morale: -4, bossHp: -6 },
        auditRiskChance: 0.34,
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
        effects: { cash: -6, compliance: 3, reputation: -6 },
        projectCategoryTarget: 'ELV',
        projectProgressDelta: -14,
        stampText: '停工走险',
        stampTone: 'amber',
      },
    ],
  },
  {
    id: 'evt_audit_380_invoice',
    title: '审计组死磕三年前一张 380 元辅材发票',
    category: 'AUDIT_STORM',
    npcName: '审计组严老师',
    npcRole: '集团内审巡察组',
    npcAvatar: 'auditor',
    sketchImage: img('evt_audit_380_invoice'),
    dialogue:
      '“这张三年前买网线水晶头的 380 元报销单，为什么没有三家比价截图？限你们 48 小时内把原始比价记录、库房出入库签字和经办人手写说明交上来！”',
    contextNote: '当时的经办人两年前就已经离职去卖咖啡了。',
    options: [
      {
        id: 'opt_dig_archive',
        label: '全员暂停杂务，翻遍地下室档案袋并联系前员工补说明',
        flavorText: '折腾得人仰马翻，勉强稳住合规底线。',
        effects: { compliance: 3, morale: -9, bossHp: -18 },
        projectProgressDelta: -6,
        stampText: '台账闭环',
        stampTone: 'green',
      },
      {
        id: 'opt_self_refund',
        label: '自掏腰包退赔 380 元并附深刻检讨书快速结案',
        flavorText: '认错态度极佳，花小钱免去继续深挖的风险。',
        effects: { cash: -6, kpi: -6, compliance: 2, bossHp: -10 },
        stampText: '退赔整改',
        stampTone: 'amber',
      },
      {
        id: 'opt_photoshop_quote',
        label: '让行政连夜补做三张电商历史比价截图凑数',
        flavorText: '省时省力，但要是被审计看出图片创建日期就完蛋。',
        effects: { morale: -2 },
        auditRiskChance: 0.38,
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
    sketchImage: img('evt_colorful_black'),
    dialogue:
      '“前任定下的界面太土了！我要一种低调奢华、大气沉稳、但又透着科技感的‘五彩斑斓的黑’！顺便把核心流程全部按我上家公司的习惯重写一遍，合同价不变哈！”',
    contextNote: '软件开发类专属噩梦：需求蔓延直接拉爆排期。',
    requiredCategory: 'SOFTWARE',
    options: [
      {
        id: 'opt_overtime_redo',
        label: '忍气吞声接下改版，买奶茶安抚研发加班重构',
        flavorText: '保住了甲方好感度，但工期延后、团队士气大伤。',
        effects: { cash: -10, morale: -12, reputation: 2 },
        projectCategoryTarget: 'SOFTWARE',
        projectProgressDelta: -14,
        stampText: '含泪返工',
        stampTone: 'amber',
      },
      {
        id: 'opt_change_order',
        label: '拿出合同范围说明书，要求签补充变更协议加钱',
        flavorText: '甲方不情愿地批了小额变更费，但对你印象变差。',
        effects: { cash: 8, compliance: 1, morale: -6, reputation: -6, bossHp: -14 },
        projectCategoryTarget: 'SOFTWARE',
        projectProgressDelta: -8,
        stampText: '变更增费',
        stampTone: 'green',
      },
      {
        id: 'opt_dark_theme_hack',
        label: '只套一层炫酷暗黑皮肤+粒子特效，核心逻辑一字不动',
        flavorText: '视觉忽悠大师上线，居然把新总监唬得一愣一愣的。',
        effects: { cash: -4, morale: 2, reputation: 1, bossHp: -16 },
        auditRiskChance: 0.5,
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
    sketchImage: img('evt_outsourcing_stock'),
    dialogue:
      '“贵司驻场人员在上午 10 点开盘高峰，双屏看 K 线还外放财经直播，被我们巡检抓了现行！今天不给处理意见，这个月人天费用全扣！”',
    contextNote: '人员外包类专属翻车：现金奶牛险些断流。',
    requiredCategory: 'OUTSOURCING',
    options: [
      {
        id: 'opt_apologize_fine',
        label: '带果篮登门致歉，扣减部分当月服务费息事宁人',
        flavorText: '丢点小钱和面子，保住了驻场框架大单。',
        effects: { cash: -10, compliance: 1, reputation: -4, bossHp: -12 },
        stampText: '致歉保单',
        stampTone: 'amber',
      },
      {
        id: 'opt_strict_discipline',
        label: '严肃通报批评并全公司装电脑监控软件，向甲方表决心',
        flavorText: '甲方非常满意，但全公司研发瞬间炸锅士气暴跌。',
        effects: { cash: -3, compliance: 2, morale: -15, reputation: 2 },
        stampText: '铁腕整顿',
        stampTone: 'red',
      },
      {
        id: 'opt_private_dinner',
        label: '私下约甲方主管吃顿饭把照片压下来',
        flavorText: '当月一分没扣，但招待费和纪检风险悄悄挂上了号。',
        effects: { cash: -6, morale: 1, reputation: -2 },
        auditRiskChance: 0.52,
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
    sketchImage: img('evt_competitor_poach'),
    dialogue:
      '“老板，我挺舍不得团队的，但对面大厂猎头刚给了双倍薪资的 Offer，家里马上要还房贷……你给我交个底，咱们这儿未来咋规划？”',
    contextNote: '如果放走主力，在建项目士气和口碑都会受挫。',
    triggerWhenHasFdeOrSenior: true,
    options: [
      {
        id: 'opt_retention_bonus',
        label: '当场特批一笔 18 万留才签约奖金 + 承诺核心带队权',
        flavorText: '真金白银最实在，骨干当场撕了猎头 Offer！',
        effects: { cash: -18, morale: 5, reputation: 1, bossHp: -6 },
        projectProgressDelta: 4,
        stampText: '重金留才',
        stampTone: 'green',
      },
      {
        id: 'opt_heart_talk',
        label: '深夜请吃烧烤打感情牌 + 许诺年底项目分红',
        flavorText: '亲自掏心窝子，勉强稳住人心但透支精力。',
        effects: { cash: -6, kpi: -2, morale: 2, bossHp: -22 },
        stampText: '走心留人',
        stampTone: 'amber',
      },
      {
        id: 'opt_let_go_blessing',
        label: '尊重市场规律，开欢送会好聚好散并立刻整理交接文档',
        flavorText: '没花冤枉钱，但团队略显失落，项目进度受阻。',
        effects: { cash: 6, compliance: 2, morale: -10 },
        projectProgressDelta: -10,
        stampText: '体面送别',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_zeroday_alert',
    title: '生产环境突发零日高危漏洞，连夜被通报整改',
    category: 'AUDIT_STORM',
    npcName: '安全应急值班员',
    npcRole: '安全监管通报',
    npcAvatar: 'sec',
    sketchImage: img('evt_zeroday_alert'),
    dialogue:
      '“凌晨 2:15 紧急通报！贵司承建的在线平台检出高危远程代码执行 0day 漏洞，请于今日中午 12 点前完成封堵并提交溯源报告，否则全网点名！”',
    contextNote: '网络安全与集成项目的终极高压时刻，分秒必争。',
    options: [
      {
        id: 'opt_emergency_warroom',
        label: '拉起通宵战情室，停服打补丁+购买应急安全加固服务',
        flavorText: '高成本极限抢修，11:50 惊险通过复测！',
        effects: { cash: -18, compliance: 3, morale: -8, reputation: 1, bossHp: -20 },
        stampText: '满分封堵',
        stampTone: 'green',
      },
      {
        id: 'opt_waf_workaround',
        label: '先在防火墙上临时切规则拦住扫描器，补丁下周再打',
        flavorText: '省钱省事，但监管复检若深度扫描必炸。',
        effects: { cash: -4, compliance: -5, bossHp: -4 },
        auditRiskChance: 0.36,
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
        effects: { cash: -4, kpi: -7, compliance: 4, reputation: -8 },
        stampText: '断网自救',
        stampTone: 'amber',
      },
    ],
  },
  {
    id: 'evt_client_payment_delay',
    title: '甲方财务年底关账，回款要拖到“明年春天”',
    category: 'CLIENT_CHAOS',
    npcName: '甲方财务孙科长',
    npcRole: '甲方资金结算部',
    npcAvatar: 'client',
    sketchImage: img('evt_client_payment_delay'),
    dialogue:
      '“你们的发票收到了，但我们领导出国考察去了，签字笔锁在抽屉里。要不你们先打个 9 折走绿色通道，或者等明年开春再排号？”',
    contextNote: '账面现金告急，拖账期简直是在给公司放血。',
    triggerWhenLowCash: true,
    options: [
      {
        id: 'opt_discount_fastcash',
        label: '认栽让利走加急通道，立刻落袋 14 万救命现金',
        flavorText: '现金为王，活下去比面子重要！',
        effects: { cash: 14, kpi: -3, morale: -3, reputation: -5 },
        stampText: '落袋为安',
        stampTone: 'green',
      },
      {
        id: 'opt_boss_camp_office',
        label: '亲自去甲方走廊蹲点堵领导签字',
        flavorText: '靠脸皮厚度硬生生把 11 万款项催了回来。',
        effects: { cash: 11, compliance: -2, morale: 1, bossHp: -24 },
        stampText: '蹲点讨债',
        stampTone: 'amber',
      },
      {
        id: 'opt_wait_standard',
        label: '走正规发函排队，绝不折价破坏行业规矩',
        flavorText: '保住了合同尊严与合规，但这个月一分钱没进账。',
        effects: { cash: -4, compliance: 2, morale: -2, reputation: 2 },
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
    sketchImage: img('evt_cloud_bill_shock'),
    dialogue:
      '“老板救命！上周谁在公有云开了 8 张 H100 跑微调脚本忘了停机，刚才云厂商发欠费停机预警，账单 18 万……”',
    contextNote: '你的心脏和公司现金流同时骤停了一拍。',
    options: [
      {
        id: 'opt_negotiate_cloud',
        label: '亲自找云厂商大客户经理哭诉，申请 5 折减免',
        flavorText: '云厂商看在老客户份上给了代金券，实付 10 万并加上预算告警。',
        effects: { cash: -10, compliance: 1, morale: -3, bossHp: -16 },
        stampText: '砍价成功',
        stampTone: 'green',
      },
      {
        id: 'opt_pay_and_review',
        label: '全额买单不扣员工工资，但立刻建立资源审批机制',
        flavorText: '团队感动得热泪盈眶，士气和流程规范双双提升。',
        effects: { cash: -22, compliance: 2, morale: 3, bossHp: -6 },
        stampText: '大气担责',
        stampTone: 'amber',
      },
      {
        id: 'opt_shift_project_cost',
        label: '把这笔算力费拆分摊派进在建项目成本里报销',
        flavorText: '表面账目平了，但跨项目列支成本是审计最爱抓的肥羊。',
        effects: { cash: -4, kpi: 1, morale: -2 },
        auditRiskChance: 0.35,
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
    sketchImage: img('evt_group_reorg_rumor'),
    dialogue:
      '“老板，职场论坛匿名区有人爆料咱们公司年底要和兄弟单位合并，研发们今天一下午都在更新简历，连代码都不提交了！”',
    contextNote: '谣言比项目延期更可怕，团队人心浮动。',
    options: [
      {
        id: 'opt_townhall_feast',
        label: '召开全员坦诚沟通会 + 晚上全公司海鲜自助团建',
        flavorText: '吃饱喝足稳住军心，顺便公开账本打消焦虑。',
        effects: { cash: -12, compliance: -1, morale: 6, bossHp: -14 },
        stampText: '军心大定',
        stampTone: 'green',
      },
      {
        id: 'opt_ask_hq',
        label: '直接杀去集团总部找一把手要明确表态和背书',
        flavorText: '拿到总部一纸稳定军心的批示，考核分也稳了些。',
        effects: { cash: -4, kpi: 3, morale: 3, bossHp: -22 },
        stampText: '拿到尚方剑',
        stampTone: 'green',
      },
      {
        id: 'opt_ignore_rumor',
        label: '发一封措辞严厉的内部邮件要求“不信谣不传谣”',
        flavorText: '没花钱，但大家觉得此地无银三百两，士气继续下滑。',
        effects: { cash: 5, kpi: -2, compliance: 2, morale: -9 },
        stampText: '冷处理',
        stampTone: 'red',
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
    sketchImage: img('evt_procurement_audit_tip'),
    dialogue:
      '“你们上个项目询价的三家硬件代理商，系统一查发现居然留了同一个座机号！这涉嫌围标串标，立刻给出合理解释！”',
    contextNote: '其实只是采购员偷懒让熟人找了两家陪跑。',
    options: [
      {
        id: 'opt_redo_bidding',
        label: '主动废止该轮询价，重新走公开集采并内部通报整改',
        flavorText: '工期略受影响且多花了点采购差价，但彻底排雷！',
        effects: { cash: -14, kpi: -4, compliance: 3 },
        projectProgressDelta: -10,
        stampText: '彻底排雷',
        stampTone: 'green',
      },
      {
        id: 'opt_explain_mistake',
        label: '提交情况说明称“代理商填表笔误”，硬顶着走完流程',
        flavorText: '暂时糊弄过去，但台账上留了一笔沉重的问号。',
        effects: { cash: 6, compliance: -6, bossHp: -8 },
        auditRiskChance: 0.35,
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
        effects: { cash: -22, compliance: 3, morale: -4, reputation: 1, bossHp: -14 },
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
    sketchImage: img('evt_integration_legacy_api'),
    dialogue:
      '“老板，甲方核心业务库跑在一台贴满封条的 XP 老机器上，没有 API、没有源码，原厂 2016 年就倒闭了，甲方还不准重启！”',
    contextNote: '集成服务类经典魔幻现场：科技考古现场。',
    requiredCategory: 'INTEGRATION',
    options: [
      {
        id: 'opt_rpa_screen',
        label: '祭出 RPA 模拟点击 + OCR 屏幕抓取曲线救国',
        flavorText: '虽然架构师看吐了，但真的跑通了！',
        effects: { cash: -10, morale: -6, reputation: 1 },
        projectCategoryTarget: 'INTEGRATION',
        projectProgressDelta: 6,
        stampText: '黑科技通车',
        stampTone: 'green',
      },
      {
        id: 'opt_db_mirror',
        label: '派资深工程师写底层只读镜像同步工具，稳扎稳打',
        flavorText: '花时间但极其稳定，甲方信息科长直呼专业。',
        effects: { compliance: 1, morale: -5, reputation: 2, bossHp: -18 },
        projectCategoryTarget: 'INTEGRATION',
        projectProgressDelta: 2,
        stampText: '架构宗师',
        stampTone: 'green',
      },
      {
        id: 'opt_scope_exclude',
        label: '以“老旧系统不具备对接条件”为由将该模块踢出本期范围',
        flavorText: '省下天大麻烦，但甲方觉得你太会躲事。',
        effects: { cash: 4, kpi: -5, morale: 2, reputation: -6 },
        projectCategoryTarget: 'INTEGRATION',
        projectProgressDelta: 6,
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
    sketchImage: img('evt_annual_award_show'),
    dialogue:
      '“恭喜贵司入围年度大奖！只要赞助 15 万展位+晚宴费，明天就能站 C 位领奖杯，顺便安排两位甲方大咖跟您合影发通稿！”',
    contextNote: '花钱买奖业内皆知，但想攒市场口碑实在太难了。',
    options: [
      {
        id: 'opt_buy_award',
        label: '赞助上台拿奖！大合照发朋友圈并贴进公司展厅',
        flavorText: '花一笔营销费换取珍贵的市场曝光与集团认可。',
        effects: { cash: -16, kpi: 3, morale: -3, reputation: 3 },
        stampText: 'C位拿奖',
        stampTone: 'green',
      },
      {
        id: 'opt_free_panel',
        label: '拒付赞助费，靠硬核技术案例蹭一个免费圆桌嘉宾席位',
        flavorText: '亲自登台脱稿输出干货，零成本赚来口碑！',
        effects: { cash: -5, kpi: 2, reputation: 2, bossHp: -20 },
        stampText: '凭实力出圈',
        stampTone: 'green',
      },
      {
        id: 'opt_decline_award',
        label: '礼貌婉拒，把钱留给团队发季度下午茶和加班餐',
        flavorText: '没蹭到外部流量，但公司内部其乐融融。',
        effects: { cash: -7, kpi: -2, morale: 5, reputation: -1 },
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
    sketchImage: img('evt_open_source_license'),
    dialogue:
      '“代码合规扫描亮红灯了！你们核心模块引用了一个强传染 GPL 开源库，一旦交付商用可能被要求开源全部源码，甚至吃知识产权官司！”',
    contextNote: '研发小哥：我以为 GitHub 上能 clone 下来的都是免费的……',
    options: [
      {
        id: 'opt_rewrite_clean',
        label: '立刻组织重构替换成 Apache/MIT 合规组件',
        flavorText: '牺牲一点本月进度，换来彻底的知识产权安全。',
        effects: { cash: -7, compliance: 3, morale: -8 },
        projectProgressDelta: -10,
        stampText: '代码洗白',
        stampTone: 'green',
      },
      {
        id: 'opt_buy_commercial',
        label: '直接向原作者购买商业授权许可，一劳永逸',
        flavorText: '花钱买省心，进度丝毫不受影响！',
        effects: { cash: -22, compliance: 2, reputation: 1, bossHp: -12 },
        stampText: '正版授权',
        stampTone: 'green',
      },
      {
        id: 'opt_hide_source',
        label: '把源码混淆编译成二进制包交付，赌没人反编译',
        flavorText: '省钱省工期，但埋下一颗随时可能爆炸的法务大雷。',
        effects: { cash: -2, morale: 1 },
        auditRiskChance: 0.36,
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

  // ==================== 新增 15 张香港商政与民生事件（非政治） ====================
  {
    id: 'evt_hk_icac',
    title: '廉政公署（ICAC）防贪处回访：招投标礼品申报大排查',
    category: 'HK_SPECIAL',
    npcName: '防贪处陈主任',
    npcRole: '香港廉政公署防贪处',
    npcAvatar: 'icac',
    sketchImage: img('evt_hk_icac'),
    dialogue:
      '“早晨！我哋系 ICAC 防贪处，例行检视贵司在港承接工程与招采的利益冲突申报制度。顺便问一句，中秋节供应商送来的双黄莲蓉月饼礼盒都有登记吗？”',
    contextNote: '著名的“廉署咖啡”虽然很香，但谁都不想因为流程疏漏去北角总部喝。',
    options: [
      {
        id: 'opt_icac_workshop',
        label: '主动邀请防贪处开全员诚信讲座，全面升级电子申报台账',
        flavorText: '花费少许精力整改制度，换来极高合规背书与客户信赖！',
        effects: { cash: -14, compliance: 3, morale: -5, reputation: 2, bossHp: -18 },
        stampText: '诚信示范',
        stampTone: 'green',
      },
      {
        id: 'opt_icac_submit',
        label: '老实交出近一年全部商务招待与礼品明细配合核查',
        flavorText: '查出一两笔小额报销贴票不规范，小幅整改后顺利过关。',
        effects: { cash: -4, compliance: 2, morale: -6, bossHp: -12 },
        stampText: '配合核查',
        stampTone: 'amber',
      },
      {
        id: 'opt_icac_hide',
        label: '把几张高价月饼和红酒单据偷偷藏进杂费报销里搪塞',
        flavorText: '糊弄过一时，但一旦被抽中复核就会酿成灾难性合规危机。',
        effects: { cash: 4, morale: 2 },
        auditRiskChance: 0.38,
        auditRiskDraft: {
          title: '商务礼品与利益冲突申报隐瞒未报，触碰防贪红线',
          severity: 'HIGH',
          compliancePenalty: 22,
          cashPenalty: 25,
          kpiPenalty: 10,
        },
        riskHint: '⚠️ 极高风险埋下高危审计暗雷（防贪隐瞒未报）',
        stampText: '心存侥幸',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_hk_labour',
    title: '香港劳工处突击巡查工地：分包队险些混入无证黑工',
    category: 'HK_SPECIAL',
    npcName: '劳工督察林先生',
    npcRole: '香港劳工处巡查队',
    npcAvatar: 'labour',
    sketchImage: img('evt_hk_labour'),
    dialogue:
      '“你好，劳工处联合巡查！请立刻出示工地所有施工人员的香港身份证、平安卡、工伤劳保保单及分包雇佣合约！”',
    contextNote: '在港承接工程与弱电项目，总包方对分包队用工合规承担连带责任。',
    options: [
      {
        id: 'opt_labour_strict',
        label: '当场清退手续不全的分包散工，高价换聘持牌正规工程队',
        flavorText: '花钱买彻底安心，督察临走前还表扬你司响应迅速。',
        effects: { cash: -20, compliance: 3, morale: -5, reputation: 1 },
        projectProgressDelta: -7,
        stampText: '持牌合规',
        stampTone: 'green',
      },
      {
        id: 'opt_labour_docs',
        label: '紧急通知财务招采连夜补齐工伤保险与分包实名考勤表',
        flavorText: '惊险卡在截止时间前补交齐备，全员虚惊一场。',
        effects: { cash: -8, compliance: 2, morale: -6, bossHp: -16 },
        stampText: '连夜补件',
        stampTone: 'amber',
      },
      {
        id: 'opt_labour_blame',
        label: '推说全是二包商私下雇人，拒不签字整改',
        flavorText: '现场收到警告信，甲方得知后对你们的管理能力产生怀疑。',
        effects: { cash: 8, compliance: -5, reputation: -3 },
        auditRiskChance: 0.34,
        auditRiskDraft: {
          title: '劳工处现场用工合规警告未闭环整改',
          severity: 'HIGH',
          compliancePenalty: 16,
          cashPenalty: 18,
          kpiPenalty: 6,
        },
        riskHint: '⚠️ 高概率埋下审计暗雷（劳工合规连带追责）',
        stampText: '甩锅吃函',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_hk_mtr',
    title: '港铁早高峰信号故障全线大塞车，跨海通勤瘫痪',
    category: 'HK_SPECIAL',
    npcName: '港铁广播与行政群',
    npcRole: '全港交通突发',
    npcAvatar: 'hr',
    sketchImage: img('evt_hk_mtr'),
    dialogue:
      '“荃湾线与港岛线信号故障，金钟站人潮挤爆！半个公司的同事卡在红隧巴士和过海渡轮上，十点钟的甲方评审会眼看要迟到！”',
    contextNote: '平时 20 分钟的通勤今天变成了 2 小时铁人三项。',
    options: [
      {
        id: 'opt_mtr_wfh',
        label: '果断宣布全员今日居家办公（WFH），评审会改线上视频',
        flavorText: '人性化安排赢得满堂彩，大家在家效率反而没怎么掉！',
        effects: { kpi: -2, morale: 4, reputation: -2 },
        projectProgressDelta: -6,
        stampText: '丝滑WFH',
        stampTone: 'green',
      },
      {
        id: 'opt_mtr_taxi',
        label: '全员报销的士与过海隧道费，务必准时杀到甲方现场',
        flavorText: '红的绿的齐上阵，甲方感叹你们“风雨无阻真敬业”。',
        effects: { cash: -9, kpi: 1, morale: -4, reputation: 2 },
        projectProgressDelta: 3,
        stampText: '使命必达',
        stampTone: 'green',
      },
      {
        id: 'opt_mtr_strict',
        label: '按考勤制度照常算迟到，督促大家赶紧跑过来',
        flavorText: '一分钱没多花，但全员顶着一头汗进门，怨声载道。',
        effects: { kpi: 2, compliance: 2, morale: -8, bossHp: -6 },
        stampText: '铁面考勤',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_hk_typhoon8',
    title: '天文台悬起八号风球！全港即刻停工防风',
    category: 'HK_SPECIAL',
    npcName: '香港天文台预警广播',
    npcRole: '热带气旋警告',
    npcAvatar: 'hr',
    sketchImage: img('evt_hk_typhoon8'),
    dialogue:
      '“八号东北烈风或暴风信号将于两小时后生效！全港写字楼瞬间进入下班大撤离，超市货架清空，只剩李氏力场传说在群里刷屏。”',
    contextNote: '八号波停工是香港职场铁律，但手头项目交付期就在月底。',
    options: [
      {
        id: 'opt_t8_dismiss',
        label: '提前一小时发通知放人安全回家，并备好台风应急津贴',
        flavorText: '公司大群齐刷刷点赞“神仙老板”，士气飙升！',
        effects: { cash: -9, kpi: -3, compliance: 1, morale: 4 },
        projectProgressDelta: -7,
        stampText: '安全第一',
        stampTone: 'green',
      },
      {
        id: 'opt_t8_remote',
        label: '准时放行回家，但安排核心小组在家远程盯紧上线窗口',
        flavorText: '既守了法例也没耽误上线节点，大家拿了双倍调休也能接受。',
        effects: { cash: -8, compliance: 1, morale: -2, bossHp: -14 },
        projectProgressDelta: 3,
        stampText: '风中上线',
        stampTone: 'amber',
      },
      {
        id: 'opt_t8_stay',
        label: '要求工程队冒风抢完机房布线再撤离',
        flavorText: '违反劳工处台风工作指引，安全隐患极大，全员怒火中烧！',
        effects: { cash: 6, kpi: 3, compliance: -4, morale: -8 },
        projectProgressDelta: 6,
        auditRiskChance: 0.28,
        auditRiskDraft: {
          title: '八号烈风信号期间违规安排现场作业，存在职安健隐患',
          severity: 'MEDIUM',
          compliancePenalty: 14,
          cashPenalty: 12,
          kpiPenalty: 5,
        },
        riskHint: '⚠️ 可能埋下职安健与合规暗雷',
        stampText: '迎风硬干',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_hk_christmas',
    title: '十二月维港圣诞短假：全城过节与年底冲刺撞车',
    category: 'HK_SPECIAL',
    npcName: '行政与客户经理',
    npcRole: '香港圣诞公众假期',
    npcAvatar: 'hr',
    sketchImage: img('evt_hk_christmas'),
    dialogue:
      '“Jingle Bells！冬至加圣诞连假将至，中环皇后像广场圣诞树都亮灯了！外籍同事和港方客户都准备连请年假去滑雪，咱们年底项目怎么办？”',
    contextNote: '12 月限定节日事件：如何在节庆温情与年底交付之间找到平衡。',
    requiredMonth: 12,
    options: [
      {
        id: 'opt_xmas_party',
        label: '提早半天收工办圣诞交换礼物派对 + 烧鹅火鸡自助餐',
        flavorText: '虽然工期稍微松了两天，但全员幸福感爆棚、凝聚力拉满！',
        effects: { cash: -10, kpi: -2, morale: 6, reputation: 1 },
        projectProgressDelta: -6,
        stampText: '圣诞狂欢',
        stampTone: 'green',
      },
      {
        id: 'opt_xmas_shift',
        label: '实行 AB 轮休制，节假日值班发三倍红包并寄出客户圣诞礼篮',
        flavorText: '既有节味又不误工，港方客户收到礼篮连连回信点赞。',
        effects: { cash: -15, kpi: 2, morale: 2, reputation: 2, bossHp: -10 },
        projectProgressDelta: 3,
        stampText: '礼数周全',
        stampTone: 'green',
      },
      {
        id: 'opt_xmas_freeze',
        label: '宣布圣诞期间冻结年假审批，全员留守冲刺 KPI',
        flavorText: '年底考核保住了，但茶水间圣诞树下弥漫着怨气。',
        effects: { cash: 2, kpi: 3, morale: -11, bossHp: -12 },
        projectProgressDelta: 5,
        stampText: '节假封杀',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_hk_easter',
    title: '四月复活节四天长假：跨团队联调全员飞去旅游',
    category: 'HK_SPECIAL',
    npcName: '项目管理代表',
    npcRole: '香港复活节公众假期',
    npcAvatar: 'partner',
    sketchImage: img('evt_hk_easter'),
    dialogue:
      '“老板，复活节耶稣受难节连休四天，机场快线挤爆了！甲方对接人全飞北海道看樱花了，咱们这边同事也早就买好机票了……”',
    contextNote: '4 月限定节日事件：复活节全港放假，业务节奏明显放缓。',
    requiredMonth: 4,
    options: [
      {
        id: 'opt_easter_enjoy',
        label: '顺应假期节奏，发一盒复活节朱古力礼盒让大家安心休假',
        flavorText: '顺手把长假用来复盘沉淀，团队充完电回来活力满满！',
        effects: { cash: -8, kpi: -3, morale: 5, bossHp: 8 },
        projectProgressDelta: -7,
        stampText: '元气充电',
        stampTone: 'green',
      },
      {
        id: 'opt_easter_refactor',
        label: '趁甲方休假不提新需求，鼓励自愿加班做底层重构并给调休',
        flavorText: '没有甲方催命的四天居然写出了全年最干净的代码！',
        effects: { cash: -9, compliance: 2, morale: -3, bossHp: -10 },
        projectProgressDelta: 6,
        stampText: '清净攻坚',
        stampTone: 'green',
      },
      {
        id: 'opt_easter_call',
        label: '假期里每天拉两次线上进度站会，生怕节后掉链子',
        flavorText: '同事在关西机场边啃饭团边开会，回来集体黑着脸。',
        effects: { kpi: 3, morale: -10, reputation: 1, bossHp: -12 },
        stampText: '夺命连环Call',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_hk_itib_fund',
    title: '香港创新科技及工业局（ITIB）创科基金开放申领',
    category: 'HK_SPECIAL',
    npcName: '创科署项目经理 Grace',
    npcRole: '香港创科局基金办',
    npcAvatar: 'itib',
    sketchImage: img('evt_hk_itib_fund'),
    dialogue:
      '“Hello！新一轮企业支援计划（ESS）与科技券专项资助开始接受审批了！只要你们提交真实的研发架构与香港落地应用案例，最高可获配对资助！”',
    contextNote: '正向利好事件：香港创科政策红利，合规申报既拿钱又涨口碑。',
    options: [
      {
        id: 'opt_itib_honest',
        label: '组织技术骨干认真撰写研发计划书，走正规审计核销路径',
        flavorText: '成功获批一笔扎实资助金，官方示范名单也让市场口碑上扬！',
        effects: { cash: 14, kpi: 2, compliance: 1, morale: -5, reputation: 2, bossHp: -22 },
        stampText: '创科获批',
        stampTone: 'green',
      },
      {
        id: 'opt_itib_agency',
        label: '委托专业科技顾问公司代办申报，省时省力拿基础档补贴',
        flavorText: '付了点顾问费，稳稳入账一笔净补贴，不耽误手头业务。',
        effects: { cash: 8, kpi: 1, morale: -2, reputation: 1, bossHp: -10 },
        stampText: '稳健申领',
        stampTone: 'green',
      },
      {
        id: 'opt_itib_inflate',
        label: '虚报研发人天与外包发票冲击最高资助上限',
        flavorText: '钱是到手不少，但创科署事后审计查得极严，后患无穷。',
        effects: { cash: 26, kpi: 2, compliance: -3 },
        auditRiskChance: 0.34,
        auditRiskDraft: {
          title: '创科资助基金核销工时与凭证虚报，面临全额追缴',
          severity: 'HIGH',
          compliancePenalty: 22,
          cashPenalty: 38,
          kpiPenalty: 10,
        },
        riskHint: '⚠️ 极高风险埋下审计暗雷（资助款核销造假）',
        stampText: '虚报套补',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_hk_cyber_police',
    title: '香港警务处网罪科（CSTCB）开展企业网络安全联合巡检',
    category: 'HK_SPECIAL',
    npcName: '网罪科高级督察阿 Sir',
    npcRole: '网络安全及科技罪案调查科',
    npcAvatar: 'sec',
    sketchImage: img('evt_hk_cyber_police'),
    dialogue:
      '“你好，我哋系网罪科！近期跨境钓鱼邮件与勒索软件高发，建议贵司立即配合完成核心网关渗透演练与日志留存合规自查。”',
    contextNote: '香港商业基础设施对网络安全零容忍，做好了还能拿到安全加分。',
    options: [
      {
        id: 'opt_cyber_drill',
        label: '全面配合红蓝对抗演练，顺手加固公司与客户所有网关',
        flavorText: '零事故通过巡检！合规值大涨，行业客户对你们刮目相看。',
        effects: { cash: -15, compliance: 3, morale: -4, reputation: 2, bossHp: -16 },
        stampText: '安全满分',
        stampTone: 'green',
      },
      {
        id: 'opt_cyber_self',
        label: '提交现有防病毒与堡垒机日志清单完成标准报备',
        flavorText: '平平稳稳交卷，没有额外支出。',
        effects: { cash: -5, compliance: 2, morale: -6, bossHp: -12 },
        stampText: '标准报备',
        stampTone: 'amber',
      },
      {
        id: 'opt_cyber_delay',
        label: '以“项目上线太忙”为由反复拖延复查与补丁更新',
        flavorText: '省下了几天功夫，但安全隐患持续发酵，合规亮黄灯。',
        effects: { cash: 7, compliance: -5, reputation: -2 },
        auditRiskChance: 0.32,
        auditRiskDraft: {
          title: '网罪科建议的高危端口与日志留存整改逾期未落实',
          severity: 'MEDIUM',
          compliancePenalty: 15,
          cashPenalty: 10,
          kpiPenalty: 5,
        },
        riskHint: '⚠️ 可能埋下安全合规暗雷',
        stampText: '拖延整改',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_hk_digital_office',
    title: '香港数字政策办公室推动“智慧营商数字化转型”计划',
    category: 'HK_SPECIAL',
    npcName: '数字办专员黄小姐',
    npcRole: '香港数字政策办公室',
    npcAvatar: 'itib',
    sketchImage: img('evt_hk_digital_office'),
    dialogue:
      '“数字办正在遴选本地合资格 IT 服务商加入‘企业数字化转型参考名录’，入选企业可直接对接大批中小企与公共机构数字化采购需求！”',
    contextNote: '正向商机事件：进入官方服务商白名单能显著拉升口碑与业务含金量。',
    options: [
      {
        id: 'opt_do_showcase',
        label: '精挑细选王牌交付案例制作双语方案册，高规格路演入选',
        flavorText: '成功跻身推荐名录！市场口碑与集团考核双双报喜。',
        effects: { cash: -11, kpi: 3, compliance: 1, morale: -4, reputation: 3, bossHp: -18 },
        stampText: '入选名录',
        stampTone: 'green',
      },
      {
        id: 'opt_do_basic',
        label: '线上填报基础资质入库，低成本蹭一波生态曝光',
        flavorText: '稳妥入库，收获小幅口碑提升与少量咨询线索。',
        effects: { cash: 4, kpi: 1, morale: -4, reputation: 2, bossHp: -14 },
        stampText: '顺利入库',
        stampTone: 'green',
      },
      {
        id: 'opt_do_pass',
        label: '觉得填表太繁琐，直接略过专心赶现有工期',
        flavorText: '把精力全留给了手头项目，本月交付顺畅推进。',
        effects: { cash: -2, morale: 2, reputation: -2 },
        projectProgressDelta: 5,
        stampText: '埋头交付',
        stampTone: 'amber',
      },
    ],
  },
  {
    id: 'evt_hk_ird_tax',
    title: '香港税务局（IRD）绿色信封驾到：利得税评税与账目复核',
    category: 'HK_SPECIAL',
    npcName: '评税主任周先生',
    npcRole: '香港税务局（IRD）',
    npcAvatar: 'ird',
    sketchImage: img('evt_hk_ird_tax'),
    dialogue:
      '“寄给贵司董事的绿色利得税报税表及暂缴税通知书已发出，请核实本年度跨境技术服务费抵扣凭证，逾期将加征 5%–10% 附加费。”',
    contextNote: '每个香港公司老板看到绿色信封都会心跳加速。',
    options: [
      {
        id: 'opt_ird_cpa',
        label: '聘请四大/持牌香港执业会计师（CPA）规范审计并按期缴税',
        flavorText: '出了一笔税款与核数费，但账目清清白白、合规分大涨！',
        effects: { cash: -24, compliance: 3, morale: -4, reputation: 1 },
        stampText: '清白纳税',
        stampTone: 'green',
      },
      {
        id: 'opt_ird_apply_holdover',
        label: '依据研发支出加计扣除条款，依法申请暂缓部分暂缴税',
        flavorText: '合理税务筹划省下不少现金流，税务局核准通过！',
        effects: { cash: -10, compliance: 2, morale: -4, bossHp: -16 },
        stampText: '合法节税',
        stampTone: 'green',
      },
      {
        id: 'opt_ird_aggressive',
        label: '把一大堆无发票私人消费塞进差旅费硬抵利润',
        flavorText: '当期少交了一笔税，但已进入税务局实地审核高危名单。',
        effects: { cash: 2, kpi: -2, compliance: -5 },
        auditRiskChance: 0.32,
        auditRiskDraft: {
          title: '利得税抵扣凭证不实，面临税务局补税及三倍罚款风险',
          severity: 'HIGH',
          compliancePenalty: 20,
          cashPenalty: 30,
          kpiPenalty: 8,
        },
        riskHint: '⚠️ 高概率埋下税务审计暗雷（虚列抵扣）',
        stampText: '激进避税',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_hk_science_park',
    title: '香港科学园（HKSTP）金蛋创科对接会抛来橄榄枝',
    category: 'HK_SPECIAL',
    npcName: '科学园孵化经理 Raymond',
    npcRole: '香港科技园公司',
    npcAvatar: 'itib',
    sketchImage: img('evt_hk_science_park'),
    dialogue:
      '“沙田科学园大金蛋下周办大湾区企业应用对接会，我们给贵司留了核心路演时段，现场有二十多家本地银行与地产集团 CIO！”',
    contextNote: '正向商机事件：拓展香港高端商业客户圈层的绝佳舞台。',
    options: [
      {
        id: 'opt_stp_demo',
        label: '带精锐团队赴沙田布展实景演示，签下一笔咨询意向费',
        flavorText: '现场反响热烈，顺手签回一笔小额顾问费并大涨市场口碑！',
        effects: { cash: 8, kpi: 1, morale: -4, reputation: 2, bossHp: -18 },
        stampText: '金蛋出圈',
        stampTone: 'green',
      },
      {
        id: 'opt_stp_recruit',
        label: '顺道在科学园招聘角摆摊宣讲，给全员提升自豪感',
        flavorText: '品牌调性拉满，团队觉得公司在港越来越有排面！',
        effects: { cash: -7, morale: 4, reputation: 2, bossHp: -6 },
        stampText: '雇主加分',
        stampTone: 'green',
      },
      {
        id: 'opt_stp_online',
        label: '只寄送公司电子手册远程参会，节省交通和人力消耗',
        flavorText: '轻装上阵，小幅刷了一波存在感。',
        effects: { compliance: 1, morale: 1, reputation: 1, bossHp: -8 },
        stampText: '云端刷脸',
        stampTone: 'amber',
      },
    ],
  },
  {
    id: 'evt_hk_mpf',
    title: '强积金（MPF）积金易平台切换，薪酬供款核对大考',
    category: 'HK_SPECIAL',
    npcName: '积金局合规提醒函',
    npcRole: '强制性公积金计划管理局',
    npcAvatar: 'labour',
    sketchImage: img('evt_hk_mpf'),
    dialogue:
      '“提示：本月起贵司强积金供款全面接入积金易电子平台，所有新入职、管培生及合约人员须于限期内准确申报，迟交需缴 5% 附加费。”',
    contextNote: '琐碎但绝对不能出错的香港企业基础合规必修课。',
    options: [
      {
        id: 'opt_mpf_extra',
        label: '准时完成平台切换，并给核心老员工额外加 2% 自愿供款',
        flavorText: '不仅合规无忧，老员工看到强积金账户多出补贴更是干劲十足！',
        effects: { cash: -16, compliance: 3, morale: 3, bossHp: -10 },
        stampText: '暖心合规',
        stampTone: 'green',
      },
      {
        id: 'opt_mpf_standard',
        label: '加班核对全员花名册与薪资表，一分不差准时过数',
        flavorText: '滴水不漏完成切换，守住零违规纪录。',
        effects: { cash: -3, compliance: 2, morale: -4, bossHp: -16 },
        stampText: '准时过数',
        stampTone: 'green',
      },
      {
        id: 'opt_mpf_miss',
        label: '忘了把新招管培生和外派人头算进去，等系统报错再说',
        flavorText: '收到拖欠供款附加费通知书，员工也对财务专业度产生疑虑。',
        effects: { cash: 6, compliance: -4, morale: -4 },
        auditRiskChance: 0.28,
        auditRiskDraft: {
          title: '事件处理遗留的内控合规隐患',
          severity: 'MEDIUM',
          compliancePenalty: 12,
          cashPenalty: 10,
          kpiPenalty: 5,
        },
        stampText: '漏报受罚',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_hk_black_rain',
    title: '黑色暴雨警告突袭！机房渗水与现场设备告急',
    category: 'HK_SPECIAL',
    npcName: '现场值班工程师',
    npcRole: '突发恶劣天气',
    npcAvatar: 'engineer',
    sketchImage: img('evt_hk_black_rain'),
    dialogue:
      '“外面黑雨瀑布一样往下倒，柴湾那边的客户低洼机房门口开始倒灌积水了！防水沙包快撑不住了，要不要立刻调抽水机和应急电源过去？”',
    contextNote: '百年一遇级别的黑雨考验公司的应急交付能力。',
    options: [
      {
        id: 'opt_rain_rescue',
        label: '立刻出钱调专业防水抢险队与热备机架，保住客户零宕机',
        flavorText: '黑雨夜力挽狂澜！甲方高层亲自致谢，口碑和考核齐飞。',
        effects: { cash: -18, kpi: 2, morale: -5, reputation: 3, bossHp: -18 },
        projectProgressDelta: 3,
        stampText: '黑雨奇功',
        stampTone: 'green',
      },
      {
        id: 'opt_rain_cloud',
        label: '远程把业务流量紧急切换至异地容灾云，人等雨停再进场',
        flavorText: '保障员工人身安全的同时扛住了宕机风险，教科书级处置！',
        effects: { cash: -12, kpi: -4, compliance: 2, morale: 2 },
        projectProgressDelta: -6,
        stampText: '容灾护航',
        stampTone: 'green',
      },
      {
        id: 'opt_rain_wait',
        label: '发免责邮件声明属不可抗力，明天雨停再看损失',
        flavorText: '省了抢险钱，但客户核心设备泡水报废，彻底记恨上你们。',
        effects: { cash: 6, kpi: -4, morale: -2, reputation: -5 },
        projectProgressDelta: -8,
        stampText: '坐视泡水',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_hk_central_lunch',
    title: '中环置地广场商务午宴：大客户高管临时加桌',
    category: 'HK_SPECIAL',
    npcName: '港资大客户董事 Victor',
    npcRole: '核心商机关键人',
    npcAvatar: 'client',
    sketchImage: img('evt_hk_central_lunch'),
    dialogue:
      '“今日约咗两位银行 IT 负责人一齐饮茶倾下明年预算，大家喺中环米其林包厢等紧你，记得带埋你们最亮眼的案例来交流！”',
    contextNote: '中环的一顿饭不便宜，但可能是撬动大单的黄金敲门砖。',
    options: [
      {
        id: 'opt_lunch_treat',
        label: '大方买单并送上定制方案白皮书，席间相谈甚欢',
        flavorText: '花了一笔中环饭钱，却直接打进香港金融科技圈人脉层！',
        effects: { cash: -12, kpi: 2, morale: -2, reputation: 3, bossHp: -12 },
        stampText: '中环破圈',
        stampTone: 'green',
      },
      {
        id: 'opt_lunch_aa',
        label: '严格按集团接待标准改约茶餐厅简餐，主打真诚务实',
        flavorText: '既省钱又零合规风险，客户反而夸你像实干的技术派。',
        effects: { cash: -5, kpi: -1, compliance: 2, reputation: 1, bossHp: -8 },
        stampText: '务实饮茶',
        stampTone: 'amber',
      },
      {
        id: 'opt_lunch_lavish',
        label: '豪点顶级年份红酒并把发票拆成五张办公用品费报销',
        flavorText: '场面撑到极致，但拆票报销已是妥妥的审计重灾区。',
        effects: { cash: -15, kpi: 2, reputation: 4 },
        auditRiskChance: 0.52,
        auditRiskDraft: {
          title: '高额商务宴请拆单伪装办公用品费入账',
          severity: 'MEDIUM',
          compliancePenalty: 16,
          cashPenalty: 16,
          kpiPenalty: 6,
        },
        riskHint: '⚠️ 高概率埋下招待费拆单审计暗雷',
        stampText: '豪宴埋雷',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_hk_office_ac',
    title: '香港甲级写字楼周末冷气按小时天价计费',
    category: 'HK_SPECIAL',
    npcName: '大厦物业管理处',
    npcRole: '写字楼物管',
    npcAvatar: 'vendor',
    sketchImage: img('evt_hk_office_ac'),
    dialogue:
      '“致租户：本大厦周六下午一时后停止中央空调供应，如需延时供冷，收费为每小时 800 港元且最少两小时起计，请提前填表付款。”',
    contextNote: '在香港租甲级写字楼，加班最贵的不是外卖而是冷气费。',
    options: [
      {
        id: 'opt_ac_pay',
        label: '毫不犹豫给加班团队续满冷气，再加点冰镇冻柠茶',
        flavorText: '凉爽舒适效率高，员工夸公司绝不在体验上抠门。',
        effects: { cash: -8, morale: 4, bossHp: -4 },
        projectProgressDelta: 4,
        stampText: '冷气管够',
        stampTone: 'green',
      },
      {
        id: 'opt_ac_home',
        label: '周五傍晚清场关灯，周末严禁进办公室改为弹性在家办公',
        flavorText: '一分冤枉冷气费不花，团队周末幸福度直线上升！',
        effects: { kpi: -2, compliance: -2, morale: 3 },
        projectProgressDelta: -5,
        stampText: '准时清场',
        stampTone: 'green',
      },
      {
        id: 'opt_ac_fan',
        label: '买几台 USB 小风扇凑合，大家汗流浃背硬扛周六加班',
        flavorText: '机房热得像桑拿房，键盘都被手汗打滑了，士气大跌。',
        effects: { cash: 2, kpi: 3, morale: -9, bossHp: -8 },
        projectProgressDelta: 3,
        stampText: '桑拿加班',
        stampTone: 'red',
      },
    ],
  },

  // ==================== 新增 15 张正向红利与综合职场事件 ====================
  {
    id: 'evt_pos_client_praise',
    title: '客户寄来烫金锦旗与表扬信，盛赞交付品质！',
    category: 'POSITIVE_OPPORTUNITY',
    npcName: '老客户信息中心主任',
    npcRole: '满意甲方',
    npcAvatar: 'client',
    sketchImage: img('evt_pos_client_praise'),
    dialogue:
      '“贵司上次交付的系统上线半年零故障！我们特此发来正式感谢信抄送贵司集团总部，顺便给你们推荐了隔壁兄弟单位！”',
    contextNote: '难得的正向高光时刻，口碑与内部考核的绝佳催化剂。',
    options: [
      {
        id: 'opt_praise_share',
        label: '把表扬信抄送全员并给项目组发一笔即时赞赏红包',
        flavorText: '正向激励拉满，全员士气高涨，口碑与考核双收！',
        effects: { cash: -8, kpi: 2, morale: 6, reputation: 2 },
        stampText: '皆大欢喜',
        stampTone: 'green',
      },
      {
        id: 'opt_praise_pr',
        label: '借机写成公众号标杆推文并呈报集团领导邀功',
        flavorText: '零成本刷爆集团存在感，考核分与市场知名度双双上扬！',
        effects: { kpi: 4, morale: -2, reputation: 2, bossHp: -8 },
        stampText: '标杆出圈',
        stampTone: 'green',
      },
      {
        id: 'opt_praise_upsell',
        label: '趁热打铁向客户推销年度金牌巡检增值包',
        flavorText: '客户爽快签下小额维保增补单，立马入账一笔纯利！',
        effects: { cash: 9, kpi: 1, morale: -3, reputation: 1 },
        stampText: '顺势追单',
        stampTone: 'green',
      },
    ],
  },
  {
    id: 'evt_pos_audit_commend',
    title: '集团年度内审抽检获评“合规风控红旗示范单位”',
    category: 'POSITIVE_OPPORTUNITY',
    npcName: '内审部总监',
    npcRole: '集团审计委员会',
    npcAvatar: 'auditor',
    sketchImage: img('evt_pos_audit_commend'),
    dialogue:
      '“经复核，贵司近几个季度的合同台账与内控闭环率位居全集团前列！特予全集团通报表扬，并奖励专项管理经费！”',
    contextNote: '平时忍痛守合规的回报终于来了！',
    options: [
      {
        id: 'opt_commend_cash',
        label: '笑纳专项合规管理奖励金，并把经验做成标准化模板',
        flavorText: '合规值大幅攀升，账上还多了一笔实打实的奖励现金！',
        effects: { cash: 8, kpi: 2, compliance: 3, morale: -3 },
        stampText: '合规标兵',
        stampTone: 'green',
      },
      {
        id: 'opt_commend_team',
        label: '把奖励金全数充入团队福利基金，慰劳财务与项目管理岗',
        flavorText: '后台同事第一次当主角，全公司士气与协作氛围爆表！',
        effects: { cash: -4, kpi: 1, compliance: 2, morale: 5 },
        stampText: '表彰功臣',
        stampTone: 'green',
      },
      {
        id: 'opt_commend_brand',
        label: '把“零缺陷合规”资质写进最新投标书核心卖点',
        flavorText: '国企与港资大客户最吃这一套，市场口碑稳步攀升！',
        effects: { kpi: 1, compliance: 3, reputation: 2, bossHp: -10 },
        stampText: '金字招牌',
        stampTone: 'green',
      },
    ],
  },
  {
    id: 'evt_pos_patent_bonus',
    title: '自研核心算法获批国家发明专利，收获研发转化奖励',
    category: 'POSITIVE_OPPORTUNITY',
    npcName: '知识产权服务专员',
    npcRole: '科创成果转化中心',
    npcAvatar: 'engineer',
    sketchImage: img('evt_pos_patent_bonus'),
    dialogue:
      '“好消息！你们去年提交的两项架构发明专利和四项软著全部正式授权下证了！区级专利资助金也同步批下来了！”',
    contextNote: '硬核技术沉淀开始释放现金与品牌红利。',
    options: [
      {
        id: 'opt_patent_split',
        label: '拿出部分奖金激励发明人团队，其余并入公司研发池',
        flavorText: '既有真金白银落袋，技术团队的创新热情也被彻底点燃！',
        effects: { cash: 8, kpi: 1, morale: 5, reputation: 2, bossHp: -8 },
        stampText: '专利丰收',
        stampTone: 'green',
      },
      {
        id: 'opt_patent_license',
        label: '顺势把底层组件打包成付费 SDK 授权给生态伙伴试用',
        flavorText: '开启轻资产软件授权新收入，财务报表一片飘红！',
        effects: { cash: 14, kpi: 2, morale: -4, reputation: 1 },
        stampText: '技术变现',
        stampTone: 'green',
      },
      {
        id: 'opt_patent_kit',
        label: '将专利能力直接沉淀进公司自研资产包（获 1 份自研资产包）',
        flavorText: '既拿了基础补贴，又白赚一套强大的自研交付加速器！',
        effects: { cash: 2, morale: 1, reputation: 1, bossHp: -8 },
        grantBuff: 'PRODUCTIZATION_KIT',
        stampText: '资产沉淀',
        stampTone: 'green',
      },
    ],
  },
  {
    id: 'evt_pos_team_hackathon',
    title: '周五极客黑客松爆出效率神器，全员情绪高涨',
    category: 'POSITIVE_OPPORTUNITY',
    npcName: '技术极客小组',
    npcRole: '方案研发团队',
    npcAvatar: 'engineer',
    sketchImage: img('evt_pos_team_hackathon'),
    dialogue:
      '“老板快看！我们利用午休和周五下午搞了个内部黑客松，写出一套自动生成标书测试报告和部署脚本的工具，省了一半重复劳动！”',
    contextNote: '工程师文化爆发的闪光瞬间。',
    options: [
      {
        id: 'opt_hack_apply',
        label: '立刻在所有在建项目推广该工具，全线提速并奖励披萨大奖',
        flavorText: '所有在建项目进度齐刷刷往前蹿了一截，士气拉满！',
        effects: { cash: -6, morale: 5, bossHp: -6 },
        projectProgressDelta: 6,
        stampText: '效率起飞',
        stampTone: 'green',
      },
      {
        id: 'opt_hack_opensource',
        label: '经安全脱敏后开源一部分工具模块，技术社区吸粉无数',
        flavorText: 'GitHub Star 破千，行业口碑大涨，吸引无数高手关注！',
        effects: { compliance: 1, morale: 3, reputation: 3, bossHp: -10 },
        stampText: '极客出圈',
        stampTone: 'green',
      },
      {
        id: 'opt_hack_doc',
        label: '做成集团创新提案上报评优，拿回考核加分',
        flavorText: '集团科技委高度赞扬，内部考核分稳步上涨。',
        effects: { cash: 3, kpi: 3, morale: 2, bossHp: -8 },
        stampText: '创新立功',
        stampTone: 'green',
      },
    ],
  },
  {
    id: 'evt_pos_old_client_addon',
    title: '老客户回头追加紧急运维小单，当月直结现款',
    category: 'POSITIVE_OPPORTUNITY',
    npcName: '老客户运维科长',
    npcRole: '长期合作甲方',
    npcAvatar: 'client',
    sketchImage: img('evt_pos_old_client_addon'),
    dialogue:
      '“我们下周要做季度灾备演练，信得过你们团队的手艺，给你们发个 16 万的定向技术护航小单，流程极简，做完当月打款！”',
    contextNote: '口碑积累带来的高质量回头客现金流。',
    options: [
      {
        id: 'opt_addon_take',
        label: '稳稳接下！按规范签正式补充协议并圆满完成护航',
        flavorText: '账面进账真金白银，还顺手赚了一波口碑和合规赞誉！',
        effects: { cash: 11, compliance: 1, morale: -4, reputation: 1, bossHp: -14 },
        stampText: '口碑变现',
        stampTone: 'green',
      },
      {
        id: 'opt_addon_trainee',
        label: '让骨干带队练兵，给新人涨经验并分出部分项目奖金',
        flavorText: '钱照赚、人也练出来了，团队士气喜气洋洋！',
        effects: { cash: 6, morale: 4, reputation: 1, bossHp: -8 },
        stampText: '练兵创收',
        stampTone: 'green',
      },
      {
        id: 'opt_addon_gift',
        label: '友情半价优惠只收成本，换取客户明年大型项目优先入围权',
        flavorText: '格局打开！客户感动坏了，口碑直接飙升。',
        effects: { cash: 2, kpi: 2, reputation: 3, bossHp: -10 },
        stampText: '放长线钓大鱼',
        stampTone: 'green',
      },
    ],
  },
  {
    id: 'evt_pos_industry_report',
    title: '权威咨询机构年度报告免费收录我司标杆案例',
    category: 'POSITIVE_OPPORTUNITY',
    npcName: '资深行业分析师',
    npcRole: '权威研究机构',
    npcAvatar: 'partner',
    sketchImage: img('evt_pos_industry_report'),
    dialogue:
      '“我们在调研今年亚太区政企数字化落地案例时，发现贵司交付质量非常扎实，希望能免费把贵司收录进年度行业象限推荐案例！”',
    contextNote: '不花一分赞助费的自然品牌曝光。',
    options: [
      {
        id: 'opt_report_full',
        label: '亲自接受专访并开放脱敏架构图，把专业度拉满',
        flavorText: '报告发布后业内刷屏，市场口碑与集团考核双丰收！',
        effects: { cash: -3, kpi: 2, reputation: 3, bossHp: -14 },
        stampText: '名扬业内',
        stampTone: 'green',
      },
      {
        id: 'opt_report_team',
        label: '把出镜专访机会让给核心技术骨干，彰显团队星光',
        flavorText: '骨干们倍感荣耀，全公司凝聚力与口碑齐飞！',
        effects: { cash: -4, morale: 4, reputation: 2, bossHp: -6 },
        stampText: '成就员工',
        stampTone: 'green',
      },
      {
        id: 'opt_report_lowkey',
        label: '仅允许以匿名标杆形式收录，严守甲方数据保密底线',
        flavorText: '极度克制严谨，换来监管与大客户的深度合规信赖。',
        effects: { kpi: 1, compliance: 3, reputation: 1, bossHp: -10 },
        stampText: '低调严谨',
        stampTone: 'green',
      },
    ],
  },
  {
    id: 'evt_pos_vendor_rebate',
    title: '核心硬件原厂年度渠道返点到账！',
    category: 'POSITIVE_OPPORTUNITY',
    npcName: '原厂渠道经理',
    npcRole: '战略生态原厂',
    npcAvatar: 'vendor',
    sketchImage: img('evt_pos_vendor_rebate'),
    dialogue:
      '“恭喜！贵司过去几个季度的集成采购达标，原厂刚批了一笔合规渠道返点，可以折现冲抵账款，也可以换成厂商深度折扣券！”',
    contextNote: '阳光透明的正规商业返利，给紧张的现金流注入活水。',
    options: [
      {
        id: 'opt_rebate_cash',
        label: '全部走对公红字发票折现入账，直接补充现金流',
        flavorText: '实打实的阳光现金到账，还顺带加了点合规印象分！',
        effects: { cash: 12, compliance: 1, morale: -3 },
        stampText: '返点落袋',
        stampTone: 'green',
      },
      {
        id: 'opt_rebate_coupon',
        label: '拿一半现金 + 1 张【供应商友情折扣券】留着打大单',
        flavorText: '灵活组合，既补现金又囤下稀缺战略道具！',
        effects: { cash: 4, reputation: 1, bossHp: -6 },
        grantBuff: 'VENDOR_COUPON',
        stampText: '现金加券',
        stampTone: 'green',
      },
      {
        id: 'opt_rebate_training',
        label: '把返点全额置换为原厂认证培训名额，赋能全员',
        flavorText: '大家免费考了含金量证书，士气与合规双提升！',
        effects: { cash: -2, kpi: 1, compliance: 2, morale: 5 },
        stampText: '全员赋能',
        stampTone: 'green',
      },
    ],
  },
  {
    id: 'evt_pos_health_day',
    title: '集团工会赞助“员工健康减压与推拿日”',
    category: 'POSITIVE_OPPORTUNITY',
    npcName: '集团工会主席',
    npcRole: '职工关怀中心',
    npcAvatar: 'hr',
    sketchImage: img('evt_pos_health_day'),
    dialogue:
      '“听说你们子公司平时项目压力大，工会专门划拨了一笔免费福利名额，请专业中医推拿师上门给全员按肩颈，连你这位老总也必须来按半小时！”',
    contextNote: '难得的零成本身心疗愈日。',
    options: [
      {
        id: 'opt_health_all',
        label: '欣然接受！全员轮流推拿按摩，自己也顺便回口血',
        flavorText: '脖子不僵了，腰也不酸了，全员士气和老板精力同时回升！',
        effects: { cash: -3, morale: 4, bossHp: 12 },
        stampText: '满血舒筋',
        stampTone: 'green',
      },
      {
        id: 'opt_health_upgrade',
        label: '公司再自掏一点小钱升级成全员年度高端体检套餐',
        flavorText: '老板太贴心了！大家干劲飙升，团队归属感直接拉满。',
        effects: { cash: -7, morale: 6, reputation: 1, bossHp: 8 },
        stampText: '神仙福利',
        stampTone: 'green',
      },
      {
        id: 'opt_health_invite',
        label: '顺便邀请几位驻场甲方代表一起来体验茶歇与肩颈理疗',
        flavorText: '顺手把客情关系润物细无声地维护了一波！',
        effects: { cash: -2, kpi: 2, morale: 2, reputation: 2, bossHp: 5 },
        stampText: '润物客情',
        stampTone: 'green',
      },
    ],
  },
  {
    id: 'evt_gen_ppt_midnight',
    title: '凌晨一点群通知：明天九点汇报材料格式全部推倒重排版',
    category: 'LEADER_PIVOT',
    npcName: '集团秘书处小吴',
    npcRole: '高层办公室',
    npcAvatar: 'leader',
    sketchImage: img('evt_gen_ppt_midnight'),
    dialogue:
      '“各位老总辛苦了！领导临时决定明早九点经营会改用新版汇报模板，所有表格字体统一改仿宋三号，图表配色改复古金棕，请八点前发终稿！”',
    contextNote: '这就是大型企业深夜魔幻的“格式大于内容”时刻。',
    options: [
      {
        id: 'opt_ppt_boss',
        label: '自己扛下通宵改 PPT，不半夜把员工从被窝里叫醒',
        flavorText: '黑眼圈重了三圈，但第二天团队得知后对你敬佩有加！',
        effects: { cash: -2, kpi: 2, morale: 4, bossHp: -24 },
        stampText: '硬扛保团',
        stampTone: 'green',
      },
      {
        id: 'opt_ppt_team',
        label: '火速拉两个骨干通宵改稿，次日发双倍外卖补贴+调休',
        flavorText: '汇报惊艳全场拿了高分，花点小钱稳住团队情绪。',
        effects: { cash: -6, kpi: 3, morale: -7, bossHp: -12 },
        stampText: '完美交卷',
        stampTone: 'amber',
      },
      {
        id: 'opt_ppt_plain',
        label: '礼貌回复“核心经营数据无误，暂用原清晰版汇报”',
        flavorText: '大家睡了个好觉，但会上被分管领导点名批评“不够重视”。',
        effects: { kpi: -7, compliance: 1, morale: 3, bossHp: 4 },
        stampText: '拒绝内卷',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_gen_hardware_shortage',
    title: '上游芯片与高端交换机突发缺货涨价 30%',
    category: 'PARTNER_SLEEPWALK',
    npcName: '分销代理商老梁',
    npcRole: '供应链伙伴',
    npcAvatar: 'vendor',
    sketchImage: img('evt_gen_hardware_shortage'),
    dialogue:
      '“老板不好意思，原厂芯片产线排期大塞车，之前谈好的这批高端交换机现货全线涨价 30%，要么加钱抢货，要么等三个月期货！”',
    contextNote: '供应链波动瞬间吞噬集成与弱电项目的毛利。',
    options: [
      {
        id: 'opt_hw_pay',
        label: '咬牙加价抢下现货，绝不耽误甲方承诺工期',
        flavorText: '花钱买准时，客户高度认可你的履约信誉。',
        effects: { cash: -26, kpi: 1, morale: -4, reputation: 2 },
        projectProgressDelta: 3,
        stampText: '抢货履约',
        stampTone: 'amber',
      },
      {
        id: 'opt_hw_alt',
        label: '带技术团队做国产同级替代方案，正式报甲方评审通过',
        flavorText: '费了一番唇舌和联调精力，省下大笔差价还合规！',
        effects: { cash: -8, compliance: 2, morale: -4, bossHp: -16 },
        projectProgressDelta: -6,
        stampText: '合规替代',
        stampTone: 'green',
      },
      {
        id: 'opt_hw_gray',
        label: '托水货渠道低价收一批拆机翻新件顶上去',
        flavorText: '表面省了一大笔钱，实则随时面临维保穿帮和审计雷暴。',
        effects: { cash: -2, morale: -2 },
        auditRiskChance: 0.34,
        auditRiskDraft: {
          title: '采购非正规渠道翻新硬件设备交付项目',
          severity: 'HIGH',
          compliancePenalty: 20,
          cashPenalty: 24,
          kpiPenalty: 8,
        },
        riskHint: '⚠️ 极高风险埋下高危审计暗雷（翻新水货设备）',
        stampText: '水货顶包',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_gen_intern_drop_db',
    title: '新人误把清库脚本跑在预发环境，全组心跳骤停',
    category: 'TEAM_CRISIS',
    npcName: '满头大汗的初级研发',
    npcRole: '研发项目组',
    npcAvatar: 'engineer',
    sketchImage: img('evt_gen_intern_drop_db'),
    dialogue:
      '“老、老板对不起！我刚才手抖把清理测试数据的脚本连错地址跑在预发库上了……虽然有昨晚的自动备份，但今天刚录的联调数据全没了！”',
    contextNote: '所幸没动到生产库，但明天演示的测试环境一片空白。',
    options: [
      {
        id: 'opt_db_recover',
        label: '安抚新人不追责，立刻启动备份回滚并补建权限隔离机制',
        flavorText: '事故变成最好的一堂安全课，团队士气和规范双提升！',
        effects: { cash: -4, compliance: 2, morale: 3, bossHp: -14 },
        projectProgressDelta: -7,
        stampText: '复盘升级',
        stampTone: 'green',
      },
      {
        id: 'opt_db_vendor',
        label: '花钱请数据库专家做 Binlog 日志精确闪回恢复',
        flavorText: '数据分毫未损完美复活，工期完全没受影响！',
        effects: { cash: -12, compliance: 2, morale: 1, bossHp: -6 },
        stampText: '闪回救场',
        stampTone: 'green',
      },
      {
        id: 'opt_db_punish',
        label: '在全员会上严厉痛批并扣发整组本月绩效以儆效尤',
        flavorText: '表面立了威，实际上大家人人自危，生怕背锅不敢干活。',
        effects: { cash: 2, kpi: 1, compliance: 3, morale: -10 },
        projectProgressDelta: -5,
        stampText: '严惩立威',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_gen_client_poc_free',
    title: '行业巨头抛来诱饵：要求免费做两个月深度 POC',
    category: 'CLIENT_CHAOS',
    npcName: '巨头采购总监',
    npcRole: '潜在超大客户',
    npcAvatar: 'client',
    sketchImage: img('evt_gen_client_poc_free'),
    dialogue:
      '“我们明年有个几千万的大盘子！现在挑三家供应商免费做两个月驻场深度验证，方案做得最好的一家有机会入围短名单，你们跟不跟？”',
    contextNote: '经典的“白嫖方案还是鲤鱼跃龙门”赌局。',
    options: [
      {
        id: 'opt_poc_smart',
        label: '用现有自研 Demo 做两周限时沙箱演示，绝不交源码白打工',
        flavorText: '进退有据！既秀了肌肉赢得尊重，又守住了人力成本。',
        effects: { cash: -7, morale: -3, reputation: 2, bossHp: -14 },
        stampText: '有礼有节',
        stampTone: 'green',
      },
      {
        id: 'opt_poc_allin',
        label: '咬牙砸钱抽调精兵全力投入免费 POC 拼一把',
        flavorText: '大客户对你赞不绝口口碑大涨，但在建项目进度吃紧。',
        effects: { cash: -14, kpi: 2, morale: -8, reputation: 4 },
        projectProgressDelta: -10,
        stampText: '重注博标',
        stampTone: 'amber',
      },
      {
        id: 'opt_poc_decline',
        label: '礼貌婉拒无偿 POC，专注伺候好已签约的付费甲方',
        flavorText: '拒绝内耗，团队专注现有交付稳健提速！',
        effects: { kpi: -2, morale: 2, reputation: -3 },
        projectProgressDelta: 5,
        stampText: '拒绝白嫖',
        stampTone: 'green',
      },
    ],
  },
  {
    id: 'evt_gen_iso_renewal',
    title: 'ISO27001 与 CMMI 资质突击年审，文控台账大考',
    category: 'AUDIT_STORM',
    npcName: '认证审核组长',
    npcRole: '第三方国际认证机构',
    npcAvatar: 'auditor',
    sketchImage: img('evt_gen_iso_renewal'),
    dialogue:
      '“下周开展信息安全与软件成熟度监督审核，如果关键项目评审纪录和风险登记册缺失，证书将暂停使用，直接影响大型项目投标资格！”',
    contextNote: '证书虽像一张纸，没了它连大单标书门都进不去。',
    options: [
      {
        id: 'opt_iso_real',
        label: '全员认真补齐真实过程文档与安全演练记录，扎实过审',
        flavorText: '不仅高分续证，还把公司合规内控提升了一个台阶！',
        effects: { cash: -10, compliance: 4, morale: -8, reputation: 2, bossHp: -8 },
        stampText: '高分续证',
        stampTone: 'green',
      },
      {
        id: 'opt_iso_consult',
        label: '请专业认证辅导机构驻场五天协助梳理台账',
        flavorText: '花钱买效率，不占用太多研发精力顺利通过审核。',
        effects: { cash: -20, compliance: 3, morale: -3, reputation: 1, bossHp: -8 },
        stampText: '专家护航',
        stampTone: 'green',
      },
      {
        id: 'opt_iso_fake',
        label: '让文员批量倒签日期补打印几十份“完美评审表”应付',
        flavorText: '蒙混过一时，一旦集团交叉抽查签字笔迹直接露馅。',
        effects: { cash: -2, morale: -3 },
        auditRiskChance: 0.36,
        auditRiskDraft: {
          title: '资质年审过程评审记录存在批量倒签造假痕迹',
          severity: 'MEDIUM',
          compliancePenalty: 16,
          cashPenalty: 12,
          kpiPenalty: 6,
        },
        riskHint: '⚠️ 高概率埋下审计暗雷（过程文档倒签）',
        stampText: '倒签蒙混',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_gen_ai_hallucination',
    title: '演示现场大模型“胡说八道”，把甲方领导编成竞争对手',
    category: 'CLIENT_CHAOS',
    npcName: '尴尬的售前架构师',
    npcRole: '产品演示现场',
    npcAvatar: 'engineer',
    sketchImage: img('evt_gen_ai_hallucination'),
    dialogue:
      '“完蛋了！刚才甲方董事长亲自在智慧助手里输入自己名字，AI 产生幻觉一本正经地说他去年跳槽去了隔壁竞对，全场瞬间死寂！”',
    contextNote: '生成式 AI 时代的全新社死翻车现场。',
    options: [
      {
        id: 'opt_ai_humor',
        label: '老板当场幽默圆场，立即开启 RAG 私有知识库锁定模式重演',
        flavorText: '化解尴尬还顺势科普了企业级护栏价值，甲方破涕为笑！',
        effects: { compliance: 1, morale: -4, reputation: 2, bossHp: -18 },
        stampText: '神级救场',
        stampTone: 'green',
      },
      {
        id: 'opt_ai_guardrail',
        label: '立刻花钱采购专业大模型内容安全护栏与敏感词网关',
        flavorText: '彻底根治幻觉与合规隐患，顺手拉高安全口碑！',
        effects: { cash: -13, compliance: 3, reputation: 1, bossHp: -6 },
        stampText: '安全加固',
        stampTone: 'green',
      },
      {
        id: 'opt_ai_blame',
        label: '把锅甩给开源基座模型，草草结束演示溜之大吉',
        flavorText: '现场气氛降到冰点，甲方对你们的 AI 落地能力直摇头。',
        effects: { cash: 4, kpi: -5, morale: 2, reputation: -6 },
        stampText: '社死退场',
        stampTone: 'red',
      },
    ],
  },
  {
    id: 'evt_gen_coffee_union',
    title: '茶水间“摸鱼联盟”成形，员工联名吐槽办公福利缩水',
    category: 'TEAM_CRISIS',
    npcName: '员工代表小周',
    npcRole: '内部心声反馈',
    npcAvatar: 'hr',
    sketchImage: img('evt_gen_coffee_union'),
    dialogue:
      '“老板，大伙最近觉得加班多、零食柜空了半年、饮水机还总漏水……茶水间每天下午三点准时开吐槽大会，再不管管干活都没劲了！”',
    contextNote: '细节决定人心，小福利往往能撬动大士气。',
    options: [
      {
        id: 'opt_coffee_upgrade',
        label: '立刻焕新茶水间！配齐现磨咖啡豆、气泡水与周五甜品日',
        flavorText: '吐槽大会秒变夸夸群，全员士气高歌猛进！',
        effects: { cash: -10, compliance: -1, morale: 6 },
        stampText: '重燃士气',
        stampTone: 'green',
      },
      {
        id: 'opt_coffee_talk',
        label: '亲自坐进茶水间请大家喝奶茶聊心声，同步透明化经营目标',
        flavorText: '换位思考赢得理解，花小钱换来不错的团队凝聚力。',
        effects: { cash: -4, morale: 3, bossHp: -16 },
        stampText: '真诚对话',
        stampTone: 'green',
      },
      {
        id: 'opt_coffee_ban',
        label: '下令撤掉茶水间休息沙发，严禁上班期间闲聊',
        flavorText: '茶水间是安静了，全员却转入更隐蔽的消极怠工。',
        effects: { cash: 4, kpi: 2, compliance: 1, morale: -9 },
        stampText: '高压管控',
        stampTone: 'red',
      },
    ],
  },
];

/**
 * 按公司规模动态缩放突发事件中所有涉及金钱（cash / auditRiskDraft.cashPenalty）的额度：
 * 1 档 1.0x / 2 档 1.4x / 3 档 1.8x
 */
export function scaleEventCard(
  card: EventCard,
  scaleTier: CompanyScaleTier,
): EventCard {
  const mult = getCompanyScaleConfig(scaleTier).eventMoneyMultiplier;
  if (mult === 1) return card;

  const scaleVal = (v: number): number => {
    if (v === 0) return 0;
    const scaled = Math.round(v * mult);
    return scaled === 0 ? (v > 0 ? 1 : -1) : scaled;
  };

  const scaleOption = (opt: EventOption): EventOption => ({
    ...opt,
    effects: {
      ...opt.effects,
      cash:
        typeof opt.effects.cash === 'number'
          ? scaleVal(opt.effects.cash)
          : undefined,
    },
    auditRiskDraft: opt.auditRiskDraft
      ? {
          ...opt.auditRiskDraft,
          cashPenalty: scaleVal(opt.auditRiskDraft.cashPenalty),
        }
      : undefined,
  });

  return {
    ...card,
    options: [
      scaleOption(card.options[0]),
      scaleOption(card.options[1]),
      scaleOption(card.options[2]),
    ],
  };
}

/** 每年 12 月底（第 12 / 24 回合）在月结人力模块中使用的年终奖决策配置 */
export interface AnnualBonusOption {
  id: 'NONE' | 'NORMAL' | 'GENEROUS';
  label: string;
  flavorText: string;
  cashCost: number;
  moraleDelta: number;
  reputationDelta: number;
  stampText: string;
  stampTone: 'red' | 'amber' | 'green';
}

export function buildAnnualBonusOptions(totalPayroll: number): AnnualBonusOption[] {
  const base = Math.max(8, Math.round(totalPayroll));
  const normalBonus = base;
  const generousBonus = Math.round(base * 2.2);
  return [
    {
      id: 'NONE',
      label: '今年市场寒冬，不发年终奖（发感谢信）',
      flavorText: '一分钱不掏守住现金流，但群里鸦雀无声、全员心凉透顶（士气 -25）。',
      cashCost: 0,
      moraleDelta: -25,
      reputationDelta: 0,
      stampText: '颗粒无收',
      stampTone: 'red',
    },
    {
      id: 'NORMAL',
      label: `按行情一般发：全员十三薪（支出 ${normalBonus} 万）`,
      flavorText: '中规中矩兑现基本预期，团队情绪平稳回暖。',
      cashCost: normalBonus,
      moraleDelta: 7,
      reputationDelta: 0,
      stampText: '稳健发奖',
      stampTone: 'amber',
    },
    {
      id: 'GENEROUS',
      label: `豪气超发：2.2 倍月薪 + 礼盒（支出 ${generousBonus} 万）`,
      flavorText: '全员沸腾刷屏晒朋友圈，士气拉满，雇主口碑也顺势上扬！',
      cashCost: generousBonus,
      moraleDelta: 18,
      reputationDelta: 2,
      stampText: '壕气超发',
      stampTone: 'green',
    },
  ];
}

export function drawContextualEvent(state: GameState): EventCard {
  const calendarMonth = ((state.turn - 1) % 12) + 1; // 1..12
  // 整局游戏绝不重复同一突发事件（每局 24 回合必定出现 24 个不同事件）
  const usedSet = new Set(state.recentEventIds);
  const activeCategories = new Set(state.activeProjects.map((p) => p.category));
  const hasSeniorOrFde = state.staff.some(
    (s) => s.role === 'FDE' || s.role === 'SEC' || s.efficiency >= 120,
  );

  // 季节限定事件（4月复活节 / 12月圣诞节）优先高概率触发，但整局同样仅限触发一次
  const seasonalMatch = EVENT_CARDS.find(
    (evt) => evt.requiredMonth === calendarMonth && !usedSet.has(evt.id),
  );
  if (seasonalMatch && Math.random() < 0.78) {
    return scaleEventCard(seasonalMatch, state.companyScaleTier);
  }

  const candidates = EVENT_CARDS.filter((evt) => {
    if (usedSet.has(evt.id)) return false;
    if (evt.requiredMonth && evt.requiredMonth !== calendarMonth) return false;
    if (evt.requiredCategory && !activeCategories.has(evt.requiredCategory)) {
      return false;
    }
    if (evt.minTurn && state.turn < evt.minTurn) return false;
    if (evt.triggerWhenHasFdeOrSenior && !hasSeniorOrFde) return false;
    // 若上月商务接待触发 KTV/赛马升级，100% 屏蔽合作伙伴梦游类事件！
    if (
      evt.category === 'PARTNER_SLEEPWALK' &&
      state.vendorPerfectShieldNextTurn
    ) {
      return false;
    }
    return true;
  });

  // 兜底池同样严格排除已出现过的事件（49 张卡池远超 24 回合，保证 0 重复）
  const unusedFallback = EVENT_CARDS.filter(
    (evt) =>
      !usedSet.has(evt.id) &&
      !evt.requiredMonth &&
      !(
        evt.category === 'PARTNER_SLEEPWALK' &&
        state.vendorPerfectShieldNextTurn
      ),
  );

  const pool =
    candidates.length > 0
      ? candidates
      : unusedFallback.length > 0
        ? unusedFallback
        : EVENT_CARDS.filter((evt) => !usedSet.has(evt.id));

  const safePool = pool.length > 0 ? pool : EVENT_CARDS;

  const weighted = safePool.map((evt) => {
    let weight = 1.0;
    if (evt.requiredCategory && activeCategories.has(evt.requiredCategory)) {
      weight += 1.3;
    }
    if (evt.triggerWhenLowCash && state.metrics.cash < 75) {
      weight += 1.5;
    }
    if (evt.category === 'HK_SPECIAL') {
      weight += 0.35; // 适度提高香港商政特色事件登场频率
    }
    if (evt.category === 'POSITIVE_OPPORTUNITY') {
      weight *= 0.65; // 正向红利事件保持惊喜感（少量出现）
    }
    if (
      evt.category === 'PARTNER_SLEEPWALK' &&
      state.vendorDinnerShieldTurns > 0
    ) {
      weight *= 0.25;
    }
    if (evt.category === 'AUDIT_STORM' && state.metrics.compliance < 65) {
      weight += 0.9;
    }
    return { evt, weight };
  });

  const totalWeight = weighted.reduce((sum, item) => sum + item.weight, 0);
  let r = Math.random() * totalWeight;
  for (const item of weighted) {
    r -= item.weight;
    if (r <= 0) return scaleEventCard(item.evt, state.companyScaleTier);
  }
  return scaleEventCard(weighted[0].evt, state.companyScaleTier);
}

// ==================== 月度推进中随机抉择弹窗事件池（50 个模板，每月 0~2 次） ====================

function randIntInclusive(min: number, max: number): number {
  return Math.floor(min + Math.random() * (max - min + 1));
}

export function rollMidMonthEvents(
  settledTurn: number,
  scaleTier: CompanyScaleTier = 1,
  unlockedTechIds?: TechId[],
): MidMonthPopupEvent[] {
  const mods = getTechModifiers(unlockedTechIds);
  const roll = Math.random();
  let count = 0;
  if (mods.midMonthIncomeBias) {
    // 黑暗 L5B 灰产工业化：大幅提高月中创收插曲触发率
    if (roll < 0.2) count = 0;
    else if (roll < 0.65) count = 1;
    else count = 2;
  } else {
    if (roll < 0.44) count = 0;
    else if (roll < 0.84) count = 1;
    else count = 2;
  }

  if (count === 0) return [];

  const mult = getCompanyScaleConfig(scaleTier).eventMoneyMultiplier;
  const shuffled = [...MID_MONTH_TEMPLATES].sort(() => Math.random() - 0.5);
  const chosen: MidMonthTemplate[] = [];
  if (count === 1) {
    if (mods.midMonthIncomeBias && Math.random() < 0.78) {
      chosen.push(
        shuffled.find((t) => t.kind === 'EXTRA_INCOME_COMPLIANCE') ??
          shuffled[0],
      );
    } else {
      chosen.push(shuffled[0]);
    }
  } else {
    const exp = shuffled.find((t) => t.kind === 'EXTRA_EXPENSE_MORALE')!;
    const incs = shuffled.filter((t) => t.kind === 'EXTRA_INCOME_COMPLIANCE');
    if (mods.midMonthIncomeBias && incs.length >= 2 && Math.random() < 0.65) {
      chosen.push(incs[0], incs[1]);
    } else {
      const inc = incs[0]!;
      chosen.push(Math.random() < 0.5 ? exp : inc);
      chosen.push(chosen[0] === exp ? inc : exp);
    }
  }

  const days =
    count === 1
      ? [randIntInclusive(7, 23)]
      : [randIntInclusive(6, 13), randIntInclusive(17, 25)];

  return chosen.map((tpl, idx) => {
    const rawCash = randIntInclusive(tpl.cashRange[0], tpl.cashRange[1]);
    const incomeBoost =
      tpl.kind === 'EXTRA_INCOME_COMPLIANCE' ? mods.midMonthIncomeMultiplier : 1;
    return {
      id: `mid_m${settledTurn}_${idx}_${Date.now().toString(36)}`,
      day: days[idx],
      kind: tpl.kind,
      title: tpl.title,
      npcName: tpl.npcName,
      npcRole: tpl.npcRole,
      npcAvatar: tpl.npcAvatar,
      description: tpl.description,
      cashDelta: Math.round(rawCash * mult * incomeBoost),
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
    };
  });
}
