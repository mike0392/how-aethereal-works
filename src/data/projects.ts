import type {
  GameMetrics,
  GameMode,
  Project,
  ProjectClientType,
  ProjectDeliveryMode,
  ProjectOpportunity,
  ProjectScaleTier,
  ProjectTemplate,
  Staff,
  StaffRole,
  TechId,
} from '../types/game';
import { getTechModifiers } from './techTree';

/**
 * 38 个项目完整牌库（原 18 个 + 新增 20 个，覆盖科技创新、航天、网络安全、基础建设、弱电装修、系统开发）
 * 包含 5 条多阶段系列链（prerequisiteTemplateId：完成上一期后才解锁二期/衍生大单！）
 */
export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  // ==================== SMALL 小单（口碑 >= 0） ====================
  {
    templateId: 'sm_sw_miniapp',
    name: '市民智能报修与工单小程序',
    category: 'SOFTWARE',
    scaleTier: 'SMALL',
    clientName: '街道便民服务中心',
    description: '拍照上报+派单小程序，金额不大但适合初期攒经验与口碑。',
    minBudget: 38,
    maxBudget: 68,
    upfrontRatio: 0.08,
    minDuration: 2,
    maxDuration: 3,
    requiredRoles: ['DEV', 'BD'],
    complianceRequirement: 62,
    kpiReward: 5,
    reputationReward: 3,
    internalChance: 0.25,
    minReputation: 0,
  },
  {
    templateId: 'sm_sw_bi_report',
    name: '部门经营看板轻量版 V1',
    category: 'SOFTWARE',
    scaleTier: 'SMALL',
    clientName: '集团企划部',
    description: '把 12 张月报 Excel 做成可视化大屏，预算克制但考核权重高。',
    minBudget: 40,
    maxBudget: 72,
    upfrontRatio: 0.06,
    minDuration: 2,
    maxDuration: 3,
    requiredRoles: ['DEV'],
    complianceRequirement: 65,
    kpiReward: 7,
    reputationReward: 3,
    internalChance: 0.55,
    minReputation: 0,
  },
  {
    templateId: 'sm_elv_office_cam',
    name: '园区门禁道闸与监控补盲改造',
    category: 'ELV',
    scaleTier: 'SMALL',
    clientName: '孵化器物业中心',
    description: '补装 40 路高清枪机与车牌识别道闸，弱电工程师现场跟进即可。',
    minBudget: 45,
    maxBudget: 82,
    upfrontRatio: 0.26,
    minDuration: 2,
    maxDuration: 3,
    requiredRoles: ['SI_ENG'],
    hardGateRoles: ['SI_ENG'],
    complianceRequirement: 60,
    kpiReward: 5,
    reputationReward: 3,
    internalChance: 0.25,
    minReputation: 0,
  },
  {
    templateId: 'sm_int_oa_bridge',
    name: 'OA 审批流与财务接口轻集成',
    category: 'INTEGRATION',
    scaleTier: 'SMALL',
    clientName: '下属制造子公司',
    description: '打通考勤、报销与凭证同步，接口文档残缺但体量可控。',
    minBudget: 50,
    maxBudget: 85,
    upfrontRatio: 0.12,
    minDuration: 2,
    maxDuration: 3,
    requiredRoles: ['SI_ENG', 'DEV'],
    complianceRequirement: 68,
    kpiReward: 6,
    reputationReward: 3,
    internalChance: 0.45,
    minReputation: 0,
  },
  {
    templateId: 'sm_sec_pentest',
    name: '重点网站季度渗透测试与加固',
    category: 'CYBERSECURITY',
    scaleTier: 'SMALL',
    clientName: '城投数字化办',
    description: '高危端口排查+基线核验，需要网络安全专员兜底。',
    minBudget: 48,
    maxBudget: 78,
    upfrontRatio: 0.06,
    minDuration: 2,
    maxDuration: 2,
    requiredRoles: ['SEC'],
    hardGateRoles: ['SEC'],
    complianceRequirement: 80,
    kpiReward: 6,
    reputationReward: 4,
    internalChance: 0.3,
    minReputation: 0,
  },
  {
    templateId: 'sm_out_helpdesk',
    name: '政务大厅窗口 IT 驻场运维',
    category: 'OUTSOURCING',
    scaleTier: 'SMALL',
    clientName: '区行政审批局',
    description: '零垫资按月稳定结算回款，稳住现金流（人力外包单不可使用道具）。',
    minBudget: 45,
    maxBudget: 72,
    upfrontRatio: 0,
    minDuration: 3,
    maxDuration: 4,
    requiredRoles: ['SI_ENG'],
    complianceRequirement: 58,
    kpiReward: 4,
    reputationReward: 3,
    monthlyPayoutRange: [14, 20],
    internalChance: 0.3,
    minReputation: 0,
  },
  // --- 新增小单（6个，含系列一期） ---
  {
    templateId: 'sm_aero_ground_s1',
    name: '商业微小卫星地面站数据接入一期',
    category: 'INTEGRATION',
    scaleTier: 'SMALL',
    clientName: '星海 commercial 航天实验室',
    description: '对接低轨微小卫星下传遥测帧，做好本期将解锁二期星座云控大单！',
    minBudget: 56,
    maxBudget: 90,
    upfrontRatio: 0.1,
    minDuration: 2,
    maxDuration: 3,
    requiredRoles: ['DEV', 'SI_ENG'],
    complianceRequirement: 72,
    kpiReward: 6,
    reputationReward: 4,
    internalChance: 0.1,
    minReputation: 0,
    seriesTag: '低轨航天系列 · I期',
  },
  {
    templateId: 'sm_ai_vision_s1',
    name: '具身智能视觉质检原型验证一期',
    category: 'SOFTWARE',
    scaleTier: 'SMALL',
    clientName: '湾区精密智造中心',
    description: '在一条试点产线部署视觉缺陷识别模型，完成后可解锁工业大模型二期！',
    minBudget: 52,
    maxBudget: 86,
    upfrontRatio: 0.08,
    minDuration: 2,
    maxDuration: 3,
    requiredRoles: ['DEV', 'BD'],
    complianceRequirement: 66,
    kpiReward: 6,
    reputationReward: 4,
    internalChance: 0.15,
    minReputation: 0,
    seriesTag: 'AI智造系列 · I期',
  },
  {
    templateId: 'sm_elv_meeting_fitout',
    name: '写字楼无纸化智慧会议室弱电装修',
    category: 'ELV',
    scaleTier: 'SMALL',
    clientName: '中环置地物业',
    description: '布线、LED 小间距屏与中控音响一体化弱电装修，短平快回款稳。',
    minBudget: 48,
    maxBudget: 84,
    upfrontRatio: 0.22,
    minDuration: 2,
    maxDuration: 3,
    requiredRoles: ['SI_ENG', 'FIN'],
    hardGateRoles: ['SI_ENG'],
    complianceRequirement: 62,
    kpiReward: 5,
    reputationReward: 3,
    internalChance: 0.2,
    minReputation: 0,
  },
  {
    templateId: 'sm_sec_phishing_drill',
    name: '跨国商行全员反钓鱼攻防演练',
    category: 'CYBERSECURITY',
    scaleTier: 'SMALL',
    clientName: '汇联商业银行',
    description: '模拟逼真邮件钓鱼并出具培训报告，顺手帮行长抓出三位爱点陌生链接的高管。',
    minBudget: 44,
    maxBudget: 76,
    upfrontRatio: 0.05,
    minDuration: 2,
    maxDuration: 2,
    requiredRoles: ['SEC', 'BD'],
    hardGateRoles: ['SEC'],
    complianceRequirement: 78,
    kpiReward: 5,
    reputationReward: 4,
    internalChance: 0.1,
    minReputation: 0,
  },
  {
    templateId: 'sm_infra_water_iot',
    name: '老旧管网智慧水务声波漏损监测',
    category: 'ELV',
    scaleTier: 'SMALL',
    clientName: '水务基础设施运营署',
    description: '在 80 处主干阀井安装 NB-IoT 漏水传感器并汇聚告警大屏。',
    minBudget: 54,
    maxBudget: 88,
    upfrontRatio: 0.2,
    minDuration: 2,
    maxDuration: 3,
    requiredRoles: ['SI_ENG', 'DEV'],
    hardGateRoles: ['SI_ENG'],
    complianceRequirement: 66,
    kpiReward: 6,
    reputationReward: 3,
    internalChance: 0.25,
    minReputation: 0,
  },
  {
    templateId: 'sm_sw_hr_payroll',
    name: '港陆跨境考勤与强积金算薪系统',
    category: 'SOFTWARE',
    scaleTier: 'SMALL',
    clientName: '大湾区商贸控股',
    description: '打通两地假期、税表与 MPF 自动核算，财务和 HR 每天都在群里催细节。',
    minBudget: 46,
    maxBudget: 80,
    upfrontRatio: 0.06,
    minDuration: 2,
    maxDuration: 3,
    requiredRoles: ['DEV', 'FIN'],
    complianceRequirement: 70,
    kpiReward: 6,
    reputationReward: 3,
    internalChance: 0.2,
    minReputation: 0,
  },

  // ==================== MEDIUM 中单（口碑 >= 25） ====================
  {
    templateId: 'md_sw_ai_contract',
    name: 'AI 合同智能审查工作台',
    category: 'SOFTWARE',
    scaleTier: 'MEDIUM',
    clientName: '法务风控共享中心',
    description: '结合知识库自动标红霸王条款，法务总监坚持要求“准确率 100%”。',
    minBudget: 120,
    maxBudget: 195,
    upfrontRatio: 0.08,
    minDuration: 3,
    maxDuration: 5,
    requiredRoles: ['DEV', 'BD', 'PMO'],
    complianceRequirement: 74,
    kpiReward: 8,
    reputationReward: 5,
    internalChance: 0.35,
    minReputation: 25,
  },
  {
    templateId: 'md_elv_ai_video',
    name: '商业综合体 AI 视频安防改造',
    category: 'ELV',
    scaleTier: 'MEDIUM',
    clientName: '万象星城置业',
    description: '替换 600 路老旧球机并上架边缘分析盒子，需招采与弱电协同。',
    minBudget: 135,
    maxBudget: 225,
    upfrontRatio: 0.28,
    minDuration: 3,
    maxDuration: 5,
    requiredRoles: ['SI_ENG', 'BD', 'FIN'],
    hardGateRoles: ['SI_ENG'],
    complianceRequirement: 68,
    kpiReward: 7,
    reputationReward: 5,
    internalChance: 0.2,
    minReputation: 25,
  },
  {
    templateId: 'md_sec_zero_trust',
    name: '集团零信任安全架构改造',
    category: 'CYBERSECURITY',
    scaleTier: 'MEDIUM',
    clientName: '集团网信办',
    description: '全员内网接入改造，既要绝对安全又不能让领导多点一次验证码。',
    minBudget: 125,
    maxBudget: 210,
    upfrontRatio: 0.08,
    minDuration: 3,
    maxDuration: 4,
    requiredRoles: ['SEC', 'SI_ENG', 'PMO'],
    hardGateRoles: ['SEC'],
    complianceRequirement: 86,
    kpiReward: 10,
    reputationReward: 6,
    internalChance: 0.45,
    minReputation: 25,
  },
  {
    templateId: 'md_int_group_cloud',
    name: '集团多云混合灾备总集成',
    category: 'INTEGRATION',
    scaleTier: 'MEDIUM',
    clientName: '总部信息中心',
    description: '整合三家私有云形成统一纳管门户，汇报材料比代码还厚。',
    minBudget: 140,
    maxBudget: 230,
    upfrontRatio: 0.12,
    minDuration: 4,
    maxDuration: 5,
    requiredRoles: ['SI_ENG', 'DEV', 'BD'],
    complianceRequirement: 78,
    kpiReward: 10,
    reputationReward: 5,
    internalChance: 0.5,
    minReputation: 25,
  },
  {
    templateId: 'md_out_fin_fullstack',
    name: '金融客户驻场全栈人力框架',
    category: 'OUTSOURCING',
    scaleTier: 'MEDIUM',
    clientName: '某股份制银行研发中心',
    description: '零垫资按月高额结算，需配置研发与客户关系对接人。',
    minBudget: 130,
    maxBudget: 195,
    upfrontRatio: 0,
    minDuration: 4,
    maxDuration: 5,
    requiredRoles: ['DEV', 'BD'],
    complianceRequirement: 64,
    kpiReward: 4,
    reputationReward: 4,
    monthlyPayoutRange: [28, 38],
    internalChance: 0.1,
    minReputation: 25,
  },
  // --- 新增中单（6个，含系列一期） ---
  {
    templateId: 'md_fin_clearing_s1',
    name: '跨境多币种清算合规网关一期',
    category: 'SOFTWARE',
    scaleTier: 'MEDIUM',
    clientName: '太平金融清算中心',
    description: '打通港币/人民币实时对账与反洗钱风控，完成后解锁亚太风控中枢二期！',
    minBudget: 145,
    maxBudget: 220,
    upfrontRatio: 0.1,
    minDuration: 3,
    maxDuration: 5,
    requiredRoles: ['DEV', 'SEC', 'FIN'],
    hardGateRoles: ['DEV'],
    complianceRequirement: 84,
    kpiReward: 9,
    reputationReward: 6,
    internalChance: 0.15,
    minReputation: 25,
    seriesTag: '跨境金融系列 · I期',
  },
  {
    templateId: 'md_port_customs_s1',
    name: '智慧口岸旅客通关感知一期',
    category: 'INTEGRATION',
    scaleTier: 'MEDIUM',
    clientName: '深港陆路口岸建管办',
    description: '客流热力预警与智能闸机联调，交付成功可承接国际航空枢纽二期超大单！',
    minBudget: 150,
    maxBudget: 235,
    upfrontRatio: 0.16,
    minDuration: 4,
    maxDuration: 5,
    requiredRoles: ['SI_ENG', 'DEV', 'PMO'],
    complianceRequirement: 78,
    kpiReward: 10,
    reputationReward: 6,
    internalChance: 0.2,
    minReputation: 25,
    seriesTag: '智慧枢纽系列 · I期',
  },
  {
    templateId: 'md_infra_bridge_twin',
    name: '跨海大桥结构健康数字孪生平台',
    category: 'INTEGRATION',
    scaleTier: 'MEDIUM',
    clientName: '粤港交通基建集团',
    description: '接入 3000 个桥塔应力与风速传感器，台风天实时预警桥梁形变。',
    minBudget: 155,
    maxBudget: 240,
    upfrontRatio: 0.15,
    minDuration: 4,
    maxDuration: 5,
    requiredRoles: ['SI_ENG', 'DEV', 'PMO'],
    complianceRequirement: 76,
    kpiReward: 9,
    reputationReward: 6,
    internalChance: 0.2,
    minReputation: 25,
  },
  {
    templateId: 'md_elv_hotel_smart',
    name: '五星级海景酒店全楼智能化弱电装修',
    category: 'ELV',
    scaleTier: 'MEDIUM',
    clientName: '维港丽景酒店集团',
    description: '客房客控、光纤全覆盖与宴会厅声光电总包，验收标准极其挑剔。',
    minBudget: 140,
    maxBudget: 230,
    upfrontRatio: 0.25,
    minDuration: 3,
    maxDuration: 5,
    requiredRoles: ['SI_ENG', 'FIN', 'BD'],
    hardGateRoles: ['SI_ENG'],
    complianceRequirement: 70,
    kpiReward: 7,
    reputationReward: 5,
    internalChance: 0.1,
    minReputation: 25,
  },
  {
    templateId: 'md_sec_soc_cloud',
    name: '跨国药企全球 SOC 安全运营中心搭建',
    category: 'CYBERSECURITY',
    scaleTier: 'MEDIUM',
    clientName: '康泰生物科技',
    description: '7×24 日志态势感知与自动化编排响应，守住新药研发核心配方数据。',
    minBudget: 138,
    maxBudget: 215,
    upfrontRatio: 0.08,
    minDuration: 3,
    maxDuration: 4,
    requiredRoles: ['SEC', 'DEV', 'PMO'],
    hardGateRoles: ['SEC'],
    complianceRequirement: 86,
    kpiReward: 9,
    reputationReward: 6,
    internalChance: 0.1,
    minReputation: 25,
  },
  {
    templateId: 'md_sw_low_alt_drone',
    name: '低空经济无人机航路调度管理平台',
    category: 'SOFTWARE',
    scaleTier: 'MEDIUM',
    clientName: '都市低空物流示范区',
    description: '三维电子围栏与物流无人机空域防撞调度，科创展厅必看明星项目。',
    minBudget: 135,
    maxBudget: 215,
    upfrontRatio: 0.1,
    minDuration: 3,
    maxDuration: 5,
    requiredRoles: ['DEV', 'SI_ENG', 'BD'],
    complianceRequirement: 76,
    kpiReward: 9,
    reputationReward: 6,
    internalChance: 0.15,
    minReputation: 25,
  },

  // ==================== LARGE 大单（3-4 人，个别固定职业搭配，口碑 >= 50） ====================
  {
    templateId: 'lg_int_ioc',
    name: '智慧园区 IOC 一体化平台',
    category: 'INTEGRATION',
    scaleTier: 'LARGE',
    clientName: '高新产业集团',
    description: '打通 14 个子系统大屏联动，要求弱电与方案研发深度联调，逾期按月重罚！',
    minBudget: 290,
    maxBudget: 440,
    upfrontRatio: 0.16,
    minDuration: 5,
    maxDuration: 7,
    requiredRoles: ['BD', 'SI_ENG', 'DEV', 'PMO'],
    hardGateRoles: ['SI_ENG', 'DEV'],
    fixedComboRequired: true,
    complianceRequirement: 80,
    kpiReward: 11,
    reputationReward: 6,
    internalChance: 0.25,
    minReputation: 45,
  },
  {
    templateId: 'lg_elv_hospital_room',
    name: '三甲医院核心机房与全院弱电改造',
    category: 'ELV',
    scaleTier: 'LARGE',
    clientName: '省第一人民医院',
    description: '零停机割接 UPS、精密空调与全院安防，完成后可解锁智慧医院二期超大单！',
    minBudget: 280,
    maxBudget: 410,
    upfrontRatio: 0.28,
    minDuration: 5,
    maxDuration: 6,
    requiredRoles: ['SI_ENG', 'BD', 'FIN'],
    hardGateRoles: ['SI_ENG'],
    complianceRequirement: 78,
    kpiReward: 9,
    reputationReward: 6,
    internalChance: 0.15,
    minReputation: 45,
    seriesTag: '智慧医疗系列 · I期',
  },
  {
    templateId: 'lg_sec_llm_honeypot',
    name: '省级政务大模型蜜罐与全网防线',
    category: 'CYBERSECURITY',
    scaleTier: 'LARGE',
    clientName: '省政务云安全中心',
    description: '高毛利重磅安全大单，必须由网络安全与方案研发核心联合坐镇。',
    minBudget: 300,
    maxBudget: 460,
    upfrontRatio: 0.1,
    minDuration: 5,
    maxDuration: 6,
    requiredRoles: ['SEC', 'DEV', 'SI_ENG', 'PMO'],
    hardGateRoles: ['SEC', 'DEV'],
    fixedComboRequired: true,
    complianceRequirement: 90,
    kpiReward: 12,
    reputationReward: 7,
    internalChance: 0.2,
    minReputation: 45,
  },
  {
    templateId: 'lg_sw_supply_erp',
    name: '跨省供应链协同与业财一体中台',
    category: 'SOFTWARE',
    scaleTier: 'LARGE',
    clientName: '华东物流控股集团',
    description: '替换十年祖传业财 ERP，强制要求方案研发与财务招采专家搭档落地。',
    minBudget: 280,
    maxBudget: 420,
    upfrontRatio: 0.1,
    minDuration: 5,
    maxDuration: 7,
    requiredRoles: ['DEV', 'FIN', 'BD', 'PMO'],
    hardGateRoles: ['DEV', 'FIN'],
    fixedComboRequired: true,
    complianceRequirement: 76,
    kpiReward: 10,
    reputationReward: 7,
    internalChance: 0.2,
    minReputation: 45,
  },
  // --- 新增系列二期大单 + 独立大单（5个） ---
  {
    templateId: 'lg_aero_constellation_s2',
    name: '低轨星座多星遥测云控平台二期',
    category: 'SOFTWARE',
    scaleTier: 'LARGE',
    clientName: '星海商业航天集团',
    description: '【一期衍生大单】支撑 64 颗在轨低轨卫星自动编排与星间链路告警，完工后解锁航天总包三期！',
    minBudget: 330,
    maxBudget: 480,
    upfrontRatio: 0.12,
    minDuration: 5,
    maxDuration: 6,
    requiredRoles: ['DEV', 'SEC', 'PMO', 'SI_ENG'],
    hardGateRoles: ['DEV', 'SEC'],
    fixedComboRequired: true,
    complianceRequirement: 86,
    kpiReward: 13,
    reputationReward: 8,
    internalChance: 0.1,
    minReputation: 45,
    prerequisiteTemplateId: 'sm_aero_ground_s1',
    seriesTag: '低轨航天系列 · II期',
  },
  {
    templateId: 'lg_ai_factory_s2',
    name: '工业大模型多产线智造平台二期',
    category: 'SOFTWARE',
    scaleTier: 'LARGE',
    clientName: '湾区精密智造集团',
    description: '【一期衍生大单】将视觉质检扩展至 12 座灯塔工厂并接入排产大模型！',
    minBudget: 310,
    maxBudget: 450,
    upfrontRatio: 0.12,
    minDuration: 5,
    maxDuration: 6,
    requiredRoles: ['DEV', 'SI_ENG', 'BD', 'PMO'],
    hardGateRoles: ['DEV', 'SI_ENG'],
    fixedComboRequired: true,
    complianceRequirement: 78,
    kpiReward: 12,
    reputationReward: 8,
    internalChance: 0.15,
    minReputation: 45,
    prerequisiteTemplateId: 'sm_ai_vision_s1',
    seriesTag: 'AI智造系列 · II期',
  },
  {
    templateId: 'lg_fin_risk_hub_s2',
    name: '亚太区数字资产实时风控中枢二期',
    category: 'CYBERSECURITY',
    scaleTier: 'LARGE',
    clientName: '太平金融清算总部',
    description: '【一期衍生大单】毫秒级跨境反欺诈与隐私计算引擎，要求网安+研发+财务铁三角！',
    minBudget: 340,
    maxBudget: 490,
    upfrontRatio: 0.1,
    minDuration: 5,
    maxDuration: 6,
    requiredRoles: ['SEC', 'DEV', 'FIN', 'PMO'],
    hardGateRoles: ['SEC', 'DEV'],
    fixedComboRequired: true,
    complianceRequirement: 90,
    kpiReward: 13,
    reputationReward: 8,
    internalChance: 0.1,
    minReputation: 48,
    prerequisiteTemplateId: 'md_fin_clearing_s1',
    seriesTag: '跨境金融系列 · II期',
  },
  {
    templateId: 'lg_infra_green_dc',
    name: '液冷超算智算中心机电与弱电总包',
    category: 'ELV',
    scaleTier: 'LARGE',
    clientName: '华南绿电智算控股',
    description: '高密度液冷机柜、万兆光网与动环智能巡检机器人整体建设。',
    minBudget: 310,
    maxBudget: 460,
    upfrontRatio: 0.24,
    minDuration: 5,
    maxDuration: 7,
    requiredRoles: ['SI_ENG', 'FIN', 'PMO', 'BD'],
    hardGateRoles: ['SI_ENG', 'FIN'],
    fixedComboRequired: true,
    complianceRequirement: 80,
    kpiReward: 11,
    reputationReward: 7,
    internalChance: 0.15,
    minReputation: 45,
  },
  {
    templateId: 'lg_sec_quantum_vpn',
    name: '后量子密码金融专线加密升级工程',
    category: 'CYBERSECURITY',
    scaleTier: 'LARGE',
    clientName: '港粤金融数据走廊',
    description: '抗量子计算密钥分发与边界加密网关部署，技术含金量行业顶尖。',
    minBudget: 320,
    maxBudget: 470,
    upfrontRatio: 0.1,
    minDuration: 5,
    maxDuration: 6,
    requiredRoles: ['SEC', 'DEV', 'SI_ENG'],
    hardGateRoles: ['SEC', 'DEV'],
    fixedComboRequired: true,
    complianceRequirement: 90,
    kpiReward: 12,
    reputationReward: 8,
    internalChance: 0.15,
    minReputation: 45,
  },

  // ==================== MEGA 超级大单（4-5 人，强制固定职业搭配，口碑 >= 80） ====================
  {
    templateId: 'mg_int_smart_rail',
    name: '城市群智慧轨交多模态感知总包底座',
    category: 'INTEGRATION',
    scaleTier: 'MEGA',
    clientName: '市轨交建设总公司',
    description: '行业难遇的超级标杆总包工程，跨 7-9 个月多兵种联合攻坚，成则封神！',
    minBudget: 540,
    maxBudget: 780,
    upfrontRatio: 0.18,
    minDuration: 7,
    maxDuration: 9,
    requiredRoles: ['BD', 'SI_ENG', 'DEV', 'PMO', 'FIN'],
    hardGateRoles: ['SI_ENG', 'DEV', 'PMO'],
    fixedComboRequired: true,
    complianceRequirement: 84,
    kpiReward: 16,
    reputationReward: 9,
    internalChance: 0.15,
    minReputation: 65,
  },
  {
    templateId: 'mg_sec_energy_grid',
    name: '国家级能源调度网安纵深防御总工程',
    category: 'CYBERSECURITY',
    scaleTier: 'MEGA',
    clientName: '国家能源区域调度中心',
    description: '行业天花板级安全大单，强制要求网络安全 + 弱电工程 + 方案研发铁三角组合！',
    minBudget: 520,
    maxBudget: 740,
    upfrontRatio: 0.12,
    minDuration: 6,
    maxDuration: 8,
    requiredRoles: ['SEC', 'DEV', 'SI_ENG', 'PMO'],
    hardGateRoles: ['SEC', 'SI_ENG', 'DEV'],
    fixedComboRequired: true,
    complianceRequirement: 92,
    kpiReward: 16,
    reputationReward: 10,
    internalChance: 0.15,
    minReputation: 65,
  },
  {
    templateId: 'mg_elv_smart_city',
    name: '新区全域智能交通与弱电物联网总承建',
    category: 'ELV',
    scaleTier: 'MEGA',
    clientName: '未来科学城管委会',
    description: '超大规模硬件采购与工程铺设，必须由弱电工程 + 财务招采搭档护航！',
    minBudget: 560,
    maxBudget: 800,
    upfrontRatio: 0.24,
    minDuration: 7,
    maxDuration: 9,
    requiredRoles: ['SI_ENG', 'FIN', 'BD', 'PMO'],
    hardGateRoles: ['SI_ENG', 'FIN'],
    fixedComboRequired: true,
    complianceRequirement: 80,
    kpiReward: 14,
    reputationReward: 9,
    internalChance: 0.1,
    minReputation: 65,
  },
  // --- 新增系列三期 / 二期超级大单（3个） ---
  {
    templateId: 'mg_aero_mission_s3',
    name: '商业航天深空测控中心总包工程三期',
    category: 'INTEGRATION',
    scaleTier: 'MEGA',
    clientName: '星海商业航天集团',
    description: '【航天系列终极巨单】全栈地面天线阵联调 + 飞控云平台 + 航天级安全加固，行业传世之作！',
    minBudget: 620,
    maxBudget: 880,
    upfrontRatio: 0.16,
    minDuration: 7,
    maxDuration: 9,
    requiredRoles: ['DEV', 'SEC', 'SI_ENG', 'PMO', 'FIN'],
    hardGateRoles: ['DEV', 'SEC', 'SI_ENG'],
    fixedComboRequired: true,
    complianceRequirement: 90,
    kpiReward: 18,
    reputationReward: 10,
    internalChance: 0.1,
    minReputation: 65,
    prerequisiteTemplateId: 'lg_aero_constellation_s2',
    seriesTag: '低轨航天系列 · III期终章',
  },
  {
    templateId: 'mg_airport_hub_s2',
    name: '国际航空枢纽全栈弱电与联调二期',
    category: 'ELV',
    scaleTier: 'MEGA',
    clientName: '湾区国际机场管理局',
    description: '【智慧枢纽衍生巨单】T3 航站楼行李追踪、生物识别登机与全栈弱电总集成！',
    minBudget: 580,
    maxBudget: 840,
    upfrontRatio: 0.22,
    minDuration: 7,
    maxDuration: 9,
    requiredRoles: ['SI_ENG', 'DEV', 'PMO', 'FIN', 'BD'],
    hardGateRoles: ['SI_ENG', 'PMO', 'FIN'],
    fixedComboRequired: true,
    complianceRequirement: 86,
    kpiReward: 17,
    reputationReward: 10,
    internalChance: 0.1,
    minReputation: 65,
    prerequisiteTemplateId: 'md_port_customs_s1',
    seriesTag: '智慧枢纽系列 · II期巨单',
  },
  {
    templateId: 'mg_hospital_ai_s2',
    name: '智慧医院全院 AI 诊疗协同底座二期',
    category: 'SOFTWARE',
    scaleTier: 'MEGA',
    clientName: '省第一人民医院',
    description: '【医疗系列衍生巨单】打通全院影像大模型、电子病历隐私防线与手术室物联网！',
    minBudget: 550,
    maxBudget: 790,
    upfrontRatio: 0.14,
    minDuration: 6,
    maxDuration: 8,
    requiredRoles: ['DEV', 'SEC', 'PMO', 'BD'],
    hardGateRoles: ['DEV', 'SEC', 'PMO'],
    fixedComboRequired: true,
    complianceRequirement: 90,
    kpiReward: 17,
    reputationReward: 10,
    internalChance: 0.15,
    minReputation: 65,
    prerequisiteTemplateId: 'lg_elv_hospital_room',
    seriesTag: '智慧医疗系列 · II期巨单',
  },
];

const COMPETITOR_NAMES = [
  '某上市大厂生态集成部',
  '头部央企数科铁军',
  '亚太低价卷王总包商',
  '知名安全独角兽渠道队',
  '老牌跨国咨询科技部',
];

let projUidCounter = 500;

function nextProjectId(): string {
  projUidCounter += 1;
  return `proj_${Date.now().toString(36)}_${projUidCounter}`;
}

function randInt(min: number, max: number): number {
  return Math.floor(min + Math.random() * (max - min + 1));
}

function getOutsourcedMgmtProbability(turn: number): number {
  if (turn <= 12) return 0.52;
  return 0.26;
}

export function getUnlockedMaxScaleTier(reputation: number): ProjectScaleTier {
  if (reputation >= 65) return 'MEGA';
  if (reputation >= 45) return 'LARGE';
  if (reputation >= 25) return 'MEDIUM';
  return 'SMALL';
}

/**
 * 计算含竞争者项目的综合中标率（保底从 50% 降为 30%，上限 100%）：
 * 合规、员工人数、现金流及财务招采（FIN）资信包装小幅度提升最终中标率
 */
export function calculateEffectiveBidWinRate(
  opp: Pick<ProjectOpportunity, 'hasCompetitor' | 'baseBidWinRate'>,
  metrics: GameMetrics,
  staff: Staff[],
  unlockedTechIds?: TechId[],
): {
  base: number;
  complianceBonus: number;
  staffBonus: number;
  cashBonus: number;
  finBonus: number;
  techBonus: number;
  finalRate: number;
} {
  if (!opp.hasCompetitor) {
    return {
      base: 100,
      complianceBonus: 0,
      staffBonus: 0,
      cashBonus: 0,
      finBonus: 0,
      techBonus: 0,
      finalRate: 100,
    };
  }
  const mods = getTechModifiers(unlockedTechIds);
  const base = Math.max(30, Math.min(100, opp.baseBidWinRate));
  const complianceBonus = Math.max(
    0,
    Math.min(10, Math.round((metrics.compliance - 60) * 0.25)),
  );
  const staffBonus = Math.max(
    0,
    Math.min(8, Math.round((staff.length - 4) * 1.5)),
  );
  const cashBonus = metrics.cash >= 260 ? 6 : metrics.cash >= 130 ? 3 : 0;
  const finCount = staff.filter((s) => s.role === 'FIN').length;
  const finBonus = finCount >= 2 ? 6 : finCount === 1 ? 4 : 0;
  const techBonus = mods.extraBidWinRate;

  const finalRate = Math.max(
    30,
    Math.min(
      100,
      base + complianceBonus + staffBonus + cashBonus + finBonus + techBonus,
    ),
  );
  return {
    base,
    complianceBonus,
    staffBonus,
    cashBonus,
    finBonus,
    techBonus,
    finalRate,
  };
}

/**
 * 10 张暗牌盲选发牌器：
 * - 每次发 10 张不重复（或尽量不重复）的暗牌，玩家按公司规模翻开 3/4/5 张后决定是否投标；
 * - 只有完成 prerequisiteTemplateId 的系列上一期，二期/衍生项目才会进入牌池；
 * - 高口碑高规模下仍保留一定比例小单（避免后期清一色超大单）。
 */
const GRAY_MARKET_TEMPLATES: {
  name: string;
  clientName: string;
  category: ProjectTemplate['category'];
  description: string;
  requiredRoles: StaffRole[];
}[] = [
  {
    name: '【黑灰产】跨境灰产支付通道密包',
    clientName: '匿名离岸金主（员工密报）',
    category: 'SOFTWARE',
    description: '被腐蚀员工悄悄引荐的地下高利私活：无视一切合规与口碑门槛，利润较同级暴涨 +50%，但完工不增加任何维度评价。',
    requiredRoles: ['DEV', 'FIN'],
  },
  {
    name: '【黑灰产】地下流量劫持与暗网清洗中台',
    clientName: '隐秘渠道财团（员工密报）',
    category: 'CYBERSECURITY',
    description: '见不得光但油水极厚的灰色高利单：无视合规与岗位硬门槛，完工纯赚厚利，不提升任何正面维度。',
    requiredRoles: ['SEC', 'DEV'],
  },
  {
    name: '【黑灰产】离岸博彩数据实时分发专线',
    clientName: '海外神秘机房（员工密报）',
    category: 'INTEGRATION',
    description: '现金直付、不走招投标、无视一切门槛的恶魔卡片！利润较同级项目暴涨 +50%，完成后不增考核/口碑/合规/士气。',
    requiredRoles: ['SI_ENG', 'DEV'],
  },
  {
    name: '【黑灰产】灰产机房隐蔽弱电与翻墙骨干布线',
    clientName: '不愿具名中间人（员工密报）',
    category: 'ELV',
    description: '深夜进场施工、免垫资免审查的高利灰产单，利润较同级暴涨 +50%，完工不计入任何维度成长。',
    requiredRoles: ['SI_ENG', 'BD'],
  },
];

function instantiateGrayMarketOpportunity(
  reputation: number,
  gameMode: GameMode,
): ProjectOpportunity {
  const maxTier = getUnlockedMaxScaleTier(reputation);
  const pick =
    GRAY_MARKET_TEMPLATES[
      Math.floor(Math.random() * GRAY_MARKET_TEMPLATES.length)
    ];
  // 参考同等级一般项目金额，再额外提升 20% 利润
  const tierSpec: Record<
    ProjectScaleTier,
    { minB: number; maxB: number; minD: number; maxD: number }
  > = {
    SMALL: { minB: 52, maxB: 86, minD: 2, maxD: 3 },
    MEDIUM: { minB: 135, maxB: 220, minD: 3, maxD: 4 },
    LARGE: { minB: 280, maxB: 430, minD: 4, maxD: 6 },
    MEGA: { minB: 540, maxB: 780, minD: 6, maxD: 8 },
  };
  const spec = tierSpec[maxTier];
  const durationMonths = randInt(spec.minD, spec.maxD);
  const baseNormalBudget =
    randInt(spec.minB, spec.maxB) *
    (0.75 * (gameMode === 'TALENT' ? 0.88 : 1.0));
  const totalBudget = Math.round(baseNormalBudget * 1.5);
  const isLargeOrder = maxTier === 'LARGE' || maxTier === 'MEGA';

  // 恶魔卡片所需岗位数随规模递增：小单 2 人 / 中单 3 人 / 大单 4 人 / 超大单 5 人（无硬门槛限制）
  const targetRoleCount =
    maxTier === 'MEGA'
      ? 5
      : maxTier === 'LARGE'
        ? 4
        : maxTier === 'MEDIUM'
          ? 3
          : 2;
  const fallbackRoles: StaffRole[] = ['DEV', 'SI_ENG', 'SEC', 'BD', 'FIN', 'PMO'];
  const grayRoles: StaffRole[] = [...pick.requiredRoles];
  for (const r of fallbackRoles) {
    if (grayRoles.length >= targetRoleCount) break;
    if (!grayRoles.includes(r)) grayRoles.push(r);
  }

  return {
    id: nextProjectId(),
    templateId: `gray_market_${maxTier.toLowerCase()}`,
    name: pick.name,
    category: pick.category,
    deliveryMode: 'IN_HOUSE',
    profitMarginRate: 1.0,
    scaleTier: maxTier,
    isLargeOrder,
    clientName: pick.clientName,
    clientType: 'ENTERPRISE',
    description: pick.description,
    isInternal: false,
    seriesTag: '😈 恶魔卡片 · 黑灰产',
    totalBudget,
    upfrontCost: 0,
    monthlyPayout: 0,
    durationMonths,
    elapsedMonths: 0,
    progress: 0,
    requiredRoles: grayRoles,
    hardGateRoles: [], // 无视所有维度与硬门槛限制
    fixedComboRequired: false,
    complianceRequirement: 0,
    complianceShield: 0,
    kpiReward: 0,
    reputationReward: 0,
    assignedStaffIds: [],
    lockedStaffIds: [],
    budgetTier: 'STANDARD',
    activeBuffs: [],
    purchasedBuffThisTurn: false,
    purchasedBuffIdThisTurn: null,
    vendorCouponApplied: false,
    secretaryShieldActive: false,
    bossRescuedThisTurn: false,
    acceptedTurn: 0,
    isGrayMarket: true,
    revealed: false,
    decision: 'PENDING',
    hasCompetitor: false,
    baseBidWinRate: 100,
    competitorName: undefined,
  };
}

export function drawProjectOpportunities(
  reputation: number,
  activeTemplateIds: string[],
  completedTemplateIds: string[],
  turn: number,
  unlockedTechIds?: TechId[],
  gameMode: GameMode = 'NORMAL',
): ProjectOpportunity[] {
  const activeSet = new Set(activeTemplateIds);
  const completedSet = new Set(completedTemplateIds);

  const isEligible = (t: ProjectTemplate) => {
    if (t.prerequisiteTemplateId && !completedSet.has(t.prerequisiteTemplateId)) {
      return false;
    }
    return reputation >= t.minReputation;
  };

  const unlockedNotActive = PROJECT_TEMPLATES.filter(
    (t) => isEligible(t) && !activeSet.has(t.templateId),
  );
  const allEligible = PROJECT_TEMPLATES.filter(isEligible);
  const smallPool = allEligible.filter((t) => t.scaleTier === 'SMALL');

  const picked: ProjectTemplate[] = [];
  const deckSize = 10;

  // 若已解锁系列二期/三期项目，优先以高概率混入 1-2 张进 10 张暗牌池
  const unlockedSequels = unlockedNotActive.filter((t) => Boolean(t.prerequisiteTemplateId));
  for (const seq of unlockedSequels.slice(0, 2)) {
    if (Math.random() < 0.8) picked.push(seq);
  }

  // 即使口碑高、公司规模大，仍保证 10 张暗牌中混入 2 张小单，保留抽到小单的概率
  if (smallPool.length > 0) {
    const shuffledSmall = [...smallPool].sort(() => Math.random() - 0.5);
    for (const sm of shuffledSmall.slice(0, 2)) {
      if (!picked.includes(sm)) picked.push(sm);
    }
  }

  while (picked.length < deckSize) {
    const unused = unlockedNotActive.filter((t) => !picked.includes(t));
    const source = unused.length > 0 ? unused : allEligible;
    if (source.length === 0) break;

    const weights = source.map((t) => {
      if (t.prerequisiteTemplateId) return 2.0;
      if (t.scaleTier === 'MEGA') return 1.5;
      if (t.scaleTier === 'LARGE') return 1.45;
      if (t.scaleTier === 'MEDIUM') return 1.35;
      return reputation >= 50 ? 0.75 : 1.2;
    });
    const totalW = weights.reduce((a, b) => a + b, 0);
    let cursor = Math.random() * totalW;
    let chosen = source[0];
    for (let j = 0; j < source.length; j += 1) {
      cursor -= weights[j];
      if (cursor <= 0) {
        chosen = source[j];
        break;
      }
    }
    picked.push(chosen);
  }

  // 打乱 10 张暗牌顺序，增加盲翻桌游悬念
  const shuffledDeck = picked.sort(() => Math.random() - 0.5);
  const outProb = getOutsourcedMgmtProbability(turn);

  const deck = shuffledDeck.map((tpl) => {
    const mode: ProjectDeliveryMode =
      Math.random() < outProb ? 'OUTSOURCED_MGMT' : 'IN_HOUSE';
    return instantiateOpportunity(
      tpl,
      reputation,
      mode,
      unlockedTechIds,
      gameMode,
    );
  });

  // 暗黑商人 L4A【腐蚀员工】：每月 20% 概率刷出 1 张员工密报的黑灰产项目（恶魔卡片）
  const mods = getTechModifiers(unlockedTechIds);
  if (
    mods.grayMarketProjectChance > 0 &&
    deck.length > 0 &&
    Math.random() < mods.grayMarketProjectChance
  ) {
    const replaceIdx = Math.floor(Math.random() * deck.length);
    deck[replaceIdx] = instantiateGrayMarketOpportunity(reputation, gameMode);
  }

  return deck;
}

function instantiateOpportunity(
  tpl: ProjectTemplate,
  reputation: number,
  deliveryMode: ProjectDeliveryMode,
  unlockedTechIds?: TechId[],
  gameMode: GameMode = 'NORMAL',
): ProjectOpportunity {
  const isInternal = Math.random() < tpl.internalChance;
  // 外部市场单细分为【政府单】与【企业单】，两者均不增加考核值
  const clientType: ProjectClientType = isInternal
    ? 'INTERNAL'
    : Math.random() < 0.48
      ? 'GOVERNMENT'
      : 'ENTERPRISE';

  const durationMonths = randInt(tpl.minDuration, tpl.maxDuration);
  const repMultiplier = 0.94 + Math.min(100, Math.max(0, reputation)) * 0.002;
  const rawBudget = randInt(tpl.minBudget, tpl.maxBudget) * repMultiplier;
  // 政府单金额显著高于同等级企业单（+28%），内部单偏低（0.78x）
  // 自研项目利润降至原先 70%–80%
  const budgetScale =
    clientType === 'INTERNAL'
      ? 0.78
      : clientType === 'GOVERNMENT'
        ? 1.28
        : 1.0;
  const inHouseProfitFactor =
    deliveryMode === 'IN_HOUSE' ? 0.7 + Math.random() * 0.1 : 1.0;
  // 天赋模式下：自研类项目金额减少 12%（收窄降幅并附带额外 +1 口碑以平衡外包高利）
  const talentInHouseBudgetScale =
    gameMode === 'TALENT' &&
    deliveryMode === 'IN_HOUSE' &&
    tpl.category !== 'OUTSOURCING'
      ? 0.88
      : 1.0;
  const totalBudget = Math.round(
    rawBudget * budgetScale * inHouseProfitFactor * talentInHouseBudgetScale,
  );

  let requiredRoles: StaffRole[] = [...tpl.requiredRoles];
  let hardGateRoles: StaffRole[] = [...(tpl.hardGateRoles ?? [])];
  let profitMarginRate = 1.0;

  if (deliveryMode === 'OUTSOURCED_MGMT') {
    const needsDevCoDelivery = Math.random() < 0.42;
    if (needsDevCoDelivery) {
      if (!requiredRoles.includes('DEV')) {
        requiredRoles.push('DEV');
      }
      const marginSteps = [0.3, 0.35, 0.4, 0.45, 0.5];
      profitMarginRate = marginSteps[Math.floor(Math.random() * marginSteps.length)];
    } else {
      requiredRoles = requiredRoles.filter((r) => r !== 'DEV');
      hardGateRoles = hardGateRoles.filter((r) => r !== 'DEV');
      if (requiredRoles.length === 0) {
        requiredRoles = [Math.random() < 0.5 ? 'BD' : Math.random() < 0.5 ? 'PMO' : 'FIN'];
      }
      profitMarginRate = 0.2;
    }
    // 天赋模式下：外包类项目利润增加 10%
    if (gameMode === 'TALENT') {
      profitMarginRate = Math.min(
        0.9,
        Math.round(profitMarginRate * 1.1 * 1000) / 1000,
      );
    }
  }

  const fixedComboRequired = Boolean(tpl.fixedComboRequired && hardGateRoles.length >= 2);

  const upfrontCost =
    tpl.category === 'OUTSOURCING' || deliveryMode === 'OUTSOURCED_MGMT'
      ? 0
      : Math.max(4, Math.round(totalBudget * tpl.upfrontRatio));

  // 天赋模式下：人力外包类项目利润同样增加 10%
  const talentOutsourceScale =
    gameMode === 'TALENT' && tpl.category === 'OUTSOURCING' ? 1.1 : 1.0;

  const monthlyPayout =
    tpl.category === 'OUTSOURCING' && tpl.monthlyPayoutRange
      ? Math.round(
          randInt(tpl.monthlyPayoutRange[0], tpl.monthlyPayoutRange[1]) *
            (clientType === 'INTERNAL'
              ? 0.85
              : clientType === 'GOVERNMENT'
                ? 1.25
                : 1.0) *
            inHouseProfitFactor *
            talentOutsourceScale,
        )
      : 0;

  const finalTotalBudget =
    tpl.category === 'OUTSOURCING' ? monthlyPayout * durationMonths : totalBudget;

  // 完成项目后的口碑值在原基础上 +1；天赋模式下自研交付额外 +1 口碑
  const talentInHouseExtraRep =
    gameMode === 'TALENT' &&
    deliveryMode === 'IN_HOUSE' &&
    tpl.category !== 'OUTSOURCING'
      ? 1
      : 0;
  const reputationReward =
    (isInternal
      ? Math.max(1, Math.round(tpl.reputationReward * 0.45)) + 1
      : Math.max(2, Math.round(tpl.reputationReward * 0.65)) + 1) +
    talentInHouseExtraRep;

  // 政府单与企业单均不增加内部考核分；仅内部考核单增加考核分（在原基础上 +2，受单项目上限约束）
  const mods = getTechModifiers(unlockedTechIds);
  const kpiReward =
    clientType === 'INTERNAL'
      ? Math.min(mods.projectKpiCap, Math.max(3, Math.round(tpl.kpiReward * 0.6) + 2) + 2)
      : 0;

  const isLargeOrder = tpl.scaleTier === 'LARGE' || tpl.scaleTier === 'MEGA';

  // 政府单无论单子大小必有竞争（且需合规值 ≥ 50）；企业单仅在口碑≥60的大单/超大单出现竞争
  const hasCompetitor =
    clientType === 'GOVERNMENT' ||
    (clientType === 'ENTERPRISE' && isLargeOrder && reputation >= 60);
  const baseBidWinRate = hasCompetitor ? randInt(30, 86) : 100;
  const competitorName = hasCompetitor
    ? COMPETITOR_NAMES[Math.floor(Math.random() * COMPETITOR_NAMES.length)]
    : undefined;

  // 政府单合规门槛至少 50；企业单限制较宽松
  const complianceRequirement =
    clientType === 'GOVERNMENT'
      ? Math.max(50, tpl.complianceRequirement)
      : clientType === 'ENTERPRISE'
        ? tpl.category === 'CYBERSECURITY'
          ? Math.max(60, tpl.complianceRequirement - 10)
          : Math.min(45, tpl.complianceRequirement)
        : tpl.complianceRequirement;

  return {
    id: nextProjectId(),
    templateId: tpl.templateId,
    name: tpl.name,
    category: tpl.category,
    deliveryMode,
    profitMarginRate,
    scaleTier: tpl.scaleTier,
    isLargeOrder,
    clientName:
      clientType === 'INTERNAL'
        ? `${tpl.clientName}（内部指令）`
        : clientType === 'GOVERNMENT'
          ? `${tpl.clientName}（政府标）`
          : `${tpl.clientName}（商业企客）`,
    clientType,
    description: tpl.description,
    isInternal,
    seriesTag: tpl.seriesTag,
    totalBudget: finalTotalBudget,
    upfrontCost,
    monthlyPayout,
    durationMonths,
    elapsedMonths: 0,
    progress: 0,
    requiredRoles,
    hardGateRoles,
    fixedComboRequired,
    complianceRequirement,
    complianceShield: 0,
    kpiReward,
    reputationReward,
    assignedStaffIds: [],
    lockedStaffIds: [],
    budgetTier: 'STANDARD',
    activeBuffs: [],
    purchasedBuffThisTurn: false,
    purchasedBuffIdThisTurn: null,
    vendorCouponApplied: false,
    secretaryShieldActive: false,
    bossRescuedThisTurn: false,
    acceptedTurn: 0,
    revealed: false,
    decision: 'PENDING',
    hasCompetitor,
    baseBidWinRate,
    competitorName,
  };
}

export function createStarterProject(): Project {
  const tpl = PROJECT_TEMPLATES.find((t) => t.templateId === 'sm_sw_bi_report')!;
  return {
    id: 'starter_proj_1',
    templateId: tpl.templateId,
    name: tpl.name,
    category: tpl.category,
    deliveryMode: 'IN_HOUSE',
    profitMarginRate: 1.0,
    scaleTier: 'SMALL',
    isLargeOrder: false,
    clientName: '集团企划部（内部指令）',
    clientType: 'INTERNAL',
    description: '上任前遗留的小型自研内控项目，已推进 25%，由 Rona 与 CoCo 联手跟进。',
    isInternal: true,
    totalBudget: 47,
    upfrontCost: 0,
    monthlyPayout: 0,
    durationMonths: 3,
    elapsedMonths: 0,
    progress: 25,
    requiredRoles: ['DEV', 'BD'],
    hardGateRoles: [],
    fixedComboRequired: false,
    complianceRequirement: 65,
    complianceShield: 0,
    kpiReward: 9,
    reputationReward: 3,
    assignedStaffIds: ['starter_rona', 'starter_coco'],
    lockedStaffIds: [],
    budgetTier: 'STANDARD',
    activeBuffs: [],
    purchasedBuffThisTurn: false,
    purchasedBuffIdThisTurn: null,
    vendorCouponApplied: false,
    secretaryShieldActive: false,
    bossRescuedThisTurn: false,
    acceptedTurn: 1,
  };
}
