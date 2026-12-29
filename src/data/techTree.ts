import type {
  BuffItemId,
  GameMode,
  MetricDelta,
  ProjectScaleTier,
  TechBranchId,
  TechId,
} from '../types/game';

export interface TechNodeConfig {
  id: TechId;
  branch: TechBranchId;
  tier: 1 | 2 | 3 | 4 | 5 | 6;
  lane: 'CENTER' | 'LEFT' | 'RIGHT';
  name: string;
  shortTag: string;
  durationMonths: 1 | 2;
  cost: number; // 万元
  prerequisites: TechId[];
  effectSummary: string;
  flavorText: string;
}

export interface TechBranchMeta {
  id: TechBranchId;
  name: string;
  subtitle: string;
  tagline: string;
  icon: string;
  artwork: string;
  leftLaneName: string;
  rightLaneName: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  badgeClass: string;
  signaturePreview: string;
}

export const TECH_BRANCH_ORDER: TechBranchId[] = ['DARK', 'ROYAL', 'HERO'];

export const TECH_BRANCH_META: Record<TechBranchId, TechBranchMeta> = {
  DARK: {
    id: 'DARK',
    name: '暗黑商人',
    subtitle: '无视合规 · 纯利至上',
    tagline: '撕掉内控枷锁，靠壳公司顶雷、极致压本与灰产工业化狂飙盈利！',
    icon: '🕶️',
    artwork: '/images/talents/talent_dark_merchant.webp',
    leftLaneName: '极限压榨轨',
    rightLaneName: '灰产套利轨',
    accentBg: 'bg-[#3D181B]',
    accentBorder: 'border-[#8B2635]',
    accentText: 'text-[#8B2635]',
    badgeClass: 'bg-[#8B2635] text-[#FAF3E0]',
    signaturePreview: '入门即免疫「合规<20审计熔断」出局，终极每单套利 +12% 且解锁无限连抽博彩！',
  },
  ROYAL: {
    id: 'ROYAL',
    name: '运营大师',
    subtitle: '效率登峰 · 组织进化',
    tagline: '运筹帷幄羽扇轻摇，打通工程流水线、破除并发瓶颈与零缺陷交付，正统剑指主板敲钟！',
    icon: '⚙️',
    artwork: '/images/talents/talent_ops_master.webp',
    leftLaneName: '工程提效轨',
    rightLaneName: '中台质保轨',
    accentBg: 'bg-[#1D4339]',
    accentBorder: 'border-[#2E6B5E]',
    accentText: 'text-[#1F5447]',
    badgeClass: 'bg-[#2E6B5E] text-[#FAF3E0]',
    signaturePreview: '攻克自研高战力门槛、并发上限突破 2.05x，终极全项目自动 +8% 推进！',
  },
  HERO: {
    id: 'HERO',
    name: '超人领袖',
    subtitle: '领导超人 · 强运逆转',
    tagline: '老板化身金光超人与维港锦鲤，靠多动救火、命运重掷与玄学博彩逆天改命！',
    icon: '⚡',
    artwork: '/images/talents/talent_super_leader.webp',
    leftLaneName: '超人行动轨',
    rightLaneName: '强运玄学轨',
    accentBg: 'bg-[#7A3E10]',
    accentBorder: 'border-[#C57B27]',
    accentText: 'text-[#A05214]',
    badgeClass: 'bg-[#C57B27] text-[#FAF3E0]',
    signaturePreview: '降耗多动 + 双倍救火 + 命运重掷，终极每回合行动 +1 且永久免疫送医！',
  },
};

/**
 * 三大分支 × 10 节点 = 30 项科技（黄金 7 / 13 / 15-16 个月节奏，留足 8 个月爽玩 L6 终极流派）：
 * - L1 启蒙：1 个月
 * - L2~L3 前中阶双轨各 2 节点：每个 1 个月
 * - L4~L5 高阶双轨各 2 节点：每个 2 个月（单轨 L1→L5 = 1+1+1+2+2 = 7 个月；双轨全满 = 1+6+6 = 13 个月）
 * - L6 终极奥义（需 L5A + L5B 双前置同时点完）：2 个月（累计 15 个月纯研发 → 第 16 个月大成！）
 */
export const TECH_NODES: TechNodeConfig[] = [
  // ==================== 🕶️ 黑暗财阀路线（10 节点） ====================
  {
    id: 'DARK_L1',
    branch: 'DARK',
    tier: 1,
    lane: 'CENTER',
    name: '离岸壳公司防火墙',
    shortTag: '合规熔断免疫',
    durationMonths: 1,
    cost: 8,
    prerequisites: [],
    effectSummary: '核心免疫：即使合规值跌破 20 也永不触发「审计熔断」出局！（但合规 < 20 期间每月须付 20 万离岸顶雷封口费且口碑 -2）',
    flavorText: '“只要主体层层嵌套在开曼和 BVI，审计通报就永远追不上我们的公章。”',
  },
  {
    id: 'DARK_L2A',
    branch: 'DARK',
    tier: 2,
    lane: 'LEFT',
    name: '抠门精算术',
    shortTag: '极速压本',
    durationMonths: 1,
    cost: 11,
    prerequisites: ['DARK_L1'],
    effectSummary: '自研【抠门省钱】节省利润由 12% 升至 20%，进度减速由 -10% 缓和为 -5%。',
    flavorText: '“服务器降配、测试砍半、外包压缩，省下来的每一分都是纯利润！”',
  },
  {
    id: 'DARK_L2B',
    branch: 'DARK',
    tier: 2,
    lane: 'RIGHT',
    name: '渠道暗箱返点',
    shortTag: '灰产 +25%',
    durationMonths: 1,
    cost: 9,
    prerequisites: ['DARK_L1'],
    effectSummary: '月结 50 个随机插曲中，所有【额外创收】灰产收益提升 +25%。',
    flavorText: '“熟人介绍的通道费和咨询费，走对门路价格还能再谈高两成。”',
  },
  {
    id: 'DARK_L3A',
    branch: 'DARK',
    tier: 3,
    lane: 'LEFT',
    name: '影子分包压价',
    shortTag: '外包-6% · 签约-40%',
    durationMonths: 1,
    cost: 16,
    prerequisites: ['DARK_L2A'],
    effectSummary: '所有外包管理单分包成本额外 -6%；招聘新员工的一次性签约费降低 40%。',
    flavorText: '“层层转包给三手外包商，再给新人画一张三年期权大饼。”',
  },
  {
    id: 'DARK_L3B',
    branch: 'DARK',
    tier: 3,
    lane: 'RIGHT',
    name: '壳公司顶雷机制',
    shortTag: '爆雷罚金减半',
    durationMonths: 1,
    cost: 13,
    prerequisites: ['DARK_L2B'],
    effectSummary: '季度/年度审计翻牌爆雷时，现金罚款减免 50%，且爆雷不再扣除内部考核分！',
    flavorText: '“出了事全是临时外聘主体和离职前任干的，和本司业绩无关。”',
  },
  {
    id: 'DARK_L4A',
    branch: 'DARK',
    tier: 4,
    lane: 'LEFT',
    name: '腐蚀员工',
    shortTag: '薪资+15% · 40%恶魔卡(+50%利)',
    durationMonths: 2,
    cost: 21,
    prerequisites: ['DARK_L3A'],
    effectSummary: '每月额外支付员工薪水 +15% 作为封口与线人费；每月 40% 概率刷出员工密报的黑灰产项目（恶魔卡片：无视一切维度门槛、完工不加任何维度，但利润较同级暴涨 +50%）！',
    flavorText: '“高薪封口之后，底下的兄弟自然会把见不得光但油水极厚的私活悄悄递到你桌上。”',
  },
  {
    id: 'DARK_L4B',
    branch: 'DARK',
    tier: 4,
    lane: 'RIGHT',
    name: '体外资金池套利',
    shortTag: '月息+3% · 考核线降至40',
    durationMonths: 2,
    cost: 17,
    prerequisites: ['DARK_L3B'],
    effectSummary: '每月末若账面现金 > 100 万，自动产生 3% 的灰色过桥理财收益（单月封顶 +25 万）；年度内部考核及格标准由 60 分降至 40 分！',
    flavorText: '“趴在账上的预付款绝不能闲着，放一轮短期拆借又是一笔快钱。”',
  },
  {
    id: 'DARK_L5A',
    branch: 'DARK',
    tier: 5,
    lane: 'LEFT',
    name: '借壳围标通行证',
    shortTag: '无视政单门槛',
    durationMonths: 2,
    cost: 28,
    prerequisites: ['DARK_L4A'],
    effectSummary: '彻底无视政府单「合规 ≥ 50」接单限制，且所有竞标项目的综合中标率额外 +18%！',
    flavorText: '“牌照不够？借三家关联马甲公司联合陪标，标书页码都对得严丝合缝。”',
  },
  {
    id: 'DARK_L5B',
    branch: 'DARK',
    tier: 5,
    lane: 'RIGHT',
    name: '灰产工业化体系',
    shortTag: '灰产+55% · 免扣考核',
    durationMonths: 2,
    cost: 22,
    prerequisites: ['DARK_L4B'],
    effectSummary: '月中插曲额外创收概率大增且收益再 +30%（累计 +55%）；所有项目合规未达标验收免扣考核分！',
    flavorText: '“当擦边收益形成稳定现金流，合规报告就只是打印店的一叠废纸。”',
  },
  {
    id: 'DARK_L6',
    branch: 'DARK',
    tier: 6,
    lane: 'CENTER',
    name: '黑暗之路 · 公海赌王',
    shortTag: '终极奥义 · +12%溢价 · 200万连抽',
    durationMonths: 2,
    cost: 35,
    prerequisites: ['DARK_L5A', 'DARK_L5B'],
    effectSummary: '每验收 1 个项目额外套利合同额 +12% 资本溢价；【挪用公款进入公海赌博】可选单次押注 50 / 100 / 200 万，且无视体力与行动次数连续重复行动（上限 10 次或变为负资产为止）！',
    flavorText: '“营收包装、财技腾挪、两百万一注连抽梭哈——你已成为资本市场最令人胆寒的暗黑巨鳄！”',
  },

  // ==================== ⚙️ 王道精工路线（10 节点） ====================
  {
    id: 'ROYAL_L1',
    branch: 'ROYAL',
    tier: 1,
    lane: 'CENTER',
    name: '标准化敏捷规范',
    shortTag: '自研门槛 110',
    durationMonths: 1,
    cost: 8,
    prerequisites: [],
    effectSummary: '自研交付项目的核心岗位基准战力要求由 120/槽 降至 110/槽，全员自研显著提速！',
    flavorText: '“清晰的接口契约与需求评审，胜过十次深夜救火。”',
  },
  {
    id: 'ROYAL_L2A',
    branch: 'ROYAL',
    tier: 2,
    lane: 'LEFT',
    name: '跨职能协同手册',
    shortTag: '跨岗55% · 超编28%',
    durationMonths: 1,
    cost: 11,
    prerequisites: ['ROYAL_L1'],
    effectSummary: '项目跨岗顶班效率由 40% 提升至 55%；满编后超编支援边际效率由 20% 提升至 28%。',
    flavorText: '“破除部门墙，让每位工程师都看得懂业务、商务也听得懂架构。”',
  },
  {
    id: 'ROYAL_L2B',
    branch: 'ROYAL',
    tier: 2,
    lane: 'RIGHT',
    name: '内控台账数字化',
    shortTag: '全项目合规+6 · AI无雷',
    durationMonths: 1,
    cost: 12,
    prerequisites: ['ROYAL_L1'],
    effectSummary: '所有项目验收自动自带基础合规护盾 +6；使用【AI 平台提质增效】不再埋合规隐患！',
    flavorText: '“每一份合同、审批流与代码脱敏记录全部上链留痕。”',
  },
  {
    id: 'ROYAL_L3A',
    branch: 'ROYAL',
    tier: 3,
    lane: 'LEFT',
    name: '精益工程底座',
    shortTag: '自研100 · 加速+16%',
    durationMonths: 1,
    cost: 17,
    prerequisites: ['ROYAL_L2A'],
    effectSummary: '自研核心岗位战力门槛再降至 100/槽；【砸钱加速】本月进度增幅由 +10% 升至 +16%。',
    flavorText: '“CI/CD 全自动流水线跑起来后，加预算终于能线性换速度。”',
  },
  {
    id: 'ROYAL_L3B',
    branch: 'ROYAL',
    tier: 3,
    lane: 'RIGHT',
    name: '自动测试与零缺陷',
    shortTag: '季清1隐患 · 梦游减半',
    durationMonths: 1,
    cost: 17,
    prerequisites: ['ROYAL_L2B'],
    effectSummary: '每季度审计前自动核销后台 1 条隐患（助力零隐患 +5 合规）；伙伴梦游触发概率减半！',
    flavorText: '“把问题拦在集成测试门禁之前，分包商想糊弄都糊弄不过去。”',
  },
  {
    id: 'ROYAL_L4A',
    branch: 'ROYAL',
    tier: 4,
    lane: 'LEFT',
    name: '多兵种并发架构引擎',
    shortTag: '并发上限 2.05x',
    durationMonths: 2,
    cost: 23,
    prerequisites: ['ROYAL_L3A'],
    effectSummary: '纯人力单月并发提速上限由 1.7x 突破至 2.05x；团队士气 ≥ 80 即触发高士气提速 +12%！',
    flavorText: '“微服务解耦 + 模块并行交付，大团队终于不再互相踩脚。”',
  },
  {
    id: 'ROYAL_L4B',
    branch: 'ROYAL',
    tier: 4,
    lane: 'RIGHT',
    name: '通用产品化中台',
    shortTag: '2单掉资产包 · 道具7折',
    durationMonths: 2,
    cost: 23,
    prerequisites: ['ROYAL_L3B'],
    effectSummary: '【自研产品化资产包】由每 3 单改为每 2 单自研即掉落，推进 +18%；商店道具永久 7 折！',
    flavorText: '“把做过的项目沉淀成可复用组件库，从此交付自带复利。”',
  },
  {
    id: 'ROYAL_L5A',
    branch: 'ROYAL',
    tier: 5,
    lane: 'LEFT',
    name: 'FDE 大师孵化学院',
    shortTag: '2月培养 · 上限168',
    durationMonths: 2,
    cost: 28,
    prerequisites: ['ROYAL_L4A'],
    effectSummary: 'FDE 培养耗时 3→2 月、费用 30→20 万；FDE 能力上限突破至 168，非 FDE 新招上限升至 142！',
    flavorText: '“内部技术学院源源不断输出既懂代码又懂甲方的王牌全栈。”',
  },
  {
    id: 'ROYAL_L5B',
    branch: 'ROYAL',
    tier: 5,
    lane: 'RIGHT',
    name: '资本运作大师',
    shortTag: '30万礼品券 · 提前收款+10%奖/速',
    durationMonths: 2,
    cost: 28,
    prerequisites: ['ROYAL_L4B'],
    effectSummary: '解锁专属道具【大客户的礼品券】（30 万/张，每月限购 1 张）：贴于企业单可令其当月立即提前收款并额外享 +10% 履约奖金、本月进度 +10%；若原交付周期过后仍未完工，甲方将全额扣款！',
    flavorText: '“用精准的履约对赌撬动现金流周转——前提是你的交付节奏绝不能掉链子。”',
  },
  {
    id: 'ROYAL_L6',
    branch: 'ROYAL',
    tier: 6,
    lane: 'CENTER',
    name: '世界级工程卓越体系',
    shortTag: '终极奥义 · 全员+8%推进',
    durationMonths: 2,
    cost: 34,
    prerequisites: ['ROYAL_L5A', 'ROYAL_L5B'],
    effectSummary: '所有非外包在建项目每月自动获得 +8% 体系推进；全项目合规护盾再 +15；大单逾期多宽限 1 个月！',
    flavorText: '“不靠赌运、不走邪道，你亲手建起了一座精密运转的百年科技殿堂！”',
  },

  // ==================== ⚡ 个人英雄路线（10 节点） ====================
  {
    id: 'HERO_L1',
    branch: 'HERO',
    tier: 1,
    lane: 'CENTER',
    name: '钢铁意志 · 精力管理',
    shortTag: 'HP上限+20 · 月回23',
    durationMonths: 1,
    cost: 8,
    prerequisites: [],
    effectSummary: '领导精力上限永久 +20（立刻恢复 +20 HP）；每月初自然恢复精力由 +15 提升至 +23 HP！',
    flavorText: '“凌晨两点批完标书，清晨六点照样精神抖擞在维港晨跑。”',
  },
  {
    id: 'HERO_L2A',
    branch: 'HERO',
    tier: 2,
    lane: 'LEFT',
    name: '高效日程术',
    shortTag: '行动-5HP · 休息+65',
    durationMonths: 1,
    cost: 10,
    prerequisites: ['HERO_L1'],
    effectSummary: '所有消耗精力的领导行动 HP 消耗统一 -5（最低 5 HP）；【休息回血】恢复量由 +50 升至 +65 HP。',
    flavorText: '“拒绝无效会议，把每一滴老板精力都花在刀刃上。”',
  },
  {
    id: 'HERO_L2B',
    branch: 'HERO',
    tier: 2,
    lane: 'RIGHT',
    name: '江湖人脉与面子',
    shortTag: '化缘+35% · 宣传+2',
    durationMonths: 1,
    cost: 10,
    prerequisites: ['HERO_L1'],
    effectSummary: '【出去化缘】现金收益 +35%（上限升至 70 万）；【企业宣传】每次额外提升市场口碑 +2。',
    flavorText: '“中环茶楼里三句话就能凑齐周转金，这叫个人信用溢价。”',
  },
  {
    id: 'HERO_L3A',
    branch: 'HERO',
    tier: 3,
    lane: 'LEFT',
    name: '老板即首席架构师',
    shortTag: '救火+22% · 可用2次',
    durationMonths: 1,
    cost: 16,
    prerequisites: ['HERO_L2A'],
    effectSummary: '【亲自下场救火】单次进度增幅由 +10% 暴涨至 +22%，且每回合最多可执行 2 次救火！',
    flavorText: '“键盘拿来！当年老子一个人通宵写完核心网关的时候你们还在念大学！”',
  },
  {
    id: 'HERO_L3B',
    branch: 'HERO',
    tier: 3,
    lane: 'RIGHT',
    name: '逢凶化吉 · 锦鲤护体',
    shortTag: '埋雷减半 · 负事件减半',
    durationMonths: 1,
    cost: 16,
    prerequisites: ['HERO_L2B'],
    effectSummary: '突发事件所有概率埋雷选项的埋雷率减半；员工传闲话/摸鱼/病假触发概率减半！',
    flavorText: '“不知为什么，别人踩就爆的坑到你脚下总能神奇绕过去。”',
  },
  {
    id: 'HERO_L4A',
    branch: 'HERO',
    tier: 4,
    lane: 'LEFT',
    name: '顶层向上管理术',
    shortTag: '注资率40% · 考核+4',
    durationMonths: 2,
    cost: 21,
    prerequisites: ['HERO_L3A'],
    effectSummary: '【母公司开会疏通】获得注资概率由 10% 升至 40%（注资上限 80 万），且每次额外考核 +4！',
    flavorText: '“三页直击灵魂的战略汇报，把董事长听得当场拍板追加预算。”',
  },
  {
    id: 'HERO_L4B',
    branch: 'HERO',
    tier: 4,
    lane: 'RIGHT',
    name: '绝境翻盘直觉',
    shortTag: '事件重掷 · 正收益+30%',
    durationMonths: 2,
    cost: 21,
    prerequisites: ['HERO_L3B'],
    effectSummary: '阶段 4【突发事件】每回合解锁 1 次「重掷命运」免费换事件；突发事件所有正向现金/指标收益 +30%！',
    flavorText: '“危机感一响，你总能在最后一秒把坏牌洗成王炸。”',
  },
  {
    id: 'HERO_L5A',
    branch: 'HERO',
    tier: 5,
    lane: 'LEFT',
    name: '绝对领袖魅力',
    shortTag: '锻炼+10HP · 75士气防离职',
    durationMonths: 2,
    cost: 25,
    prerequisites: ['HERO_L4A'],
    effectSummary: '【锻炼身体】精力上限增幅翻倍（+10）且士气 +5；全员免疫挖角与离职的士气门槛由 90 放宽至 75！',
    flavorText: '“跟着这样的老板干，猎头开双倍工资大伙都懒得看一眼。”',
  },
  {
    id: 'HERO_L5B',
    branch: 'HERO',
    tier: 5,
    lane: 'RIGHT',
    name: '维港赌神 · 玄学博弈',
    shortTag: '21点对决 · 接待无损',
    durationMonths: 2,
    cost: 25,
    prerequisites: ['HERO_L4B'],
    effectSummary: '【挪用公款进入公海赌博】升级为玩一局 21 点对决小游戏（赢 +100 万 / 21 点赢 +500 万 / 平局 0 万 / 输 -50 万）；商务接待升级 KTV/赛马免扣合规且外包降本 -10%！',
    flavorText: '“牌桌之上见真章——一张黑桃 A 配一张人头牌，就是维港最响亮的钞票声。”',
  },
  {
    id: 'HERO_L6',
    branch: 'HERO',
    tier: 6,
    lane: 'CENTER',
    name: '天命逆转 · 传奇掌舵人',
    shortTag: '终极奥义 · 行动+1 · 免送医',
    durationMonths: 2,
    cost: 31,
    prerequisites: ['HERO_L5A', 'HERO_L5B'],
    effectSummary: '永久每回合领导行动 +1 次（常规 3 次 / 锻炼后 4 次）；突发事件负向损失减半；永久免疫过劳送医！',
    flavorText: '“以一人之力扛起整座科技帝国，维港商界从此只流传你的传奇！”',
  },
];

export const TECH_NODE_MAP: Record<TechId, TechNodeConfig> = TECH_NODES.reduce(
  (acc, node) => {
    acc[node.id] = node;
    return acc;
  },
  {} as Record<TechId, TechNodeConfig>,
);

export function getBranchNodes(branch: TechBranchId): TechNodeConfig[] {
  return TECH_NODES.filter((n) => n.branch === branch);
}

export function hasTech(
  unlockedTechIds: TechId[] | undefined,
  techId: TechId,
): boolean {
  return Boolean(unlockedTechIds && unlockedTechIds.includes(techId));
}

export function canStartResearch(
  techId: TechId,
  selectedBranch: TechBranchId | null,
  unlockedTechIds: TechId[],
  activeTechResearch: { techId: TechId } | null,
  cash: number,
): { ok: boolean; reason?: string } {
  const node = TECH_NODE_MAP[techId];
  if (!node) return { ok: false, reason: '未知运营天赋节点' };
  if (!selectedBranch) return { ok: false, reason: '请先选择本局天赋路线' };
  if (node.branch !== selectedBranch) {
    return { ok: false, reason: '本局已锁定其他天赋路线' };
  }
  if (unlockedTechIds.includes(techId)) {
    return { ok: false, reason: '该运营天赋已领悟生效' };
  }
  if (activeTechResearch) {
    return { ok: false, reason: '当前已有运营天赋正在修炼中（每次限修 1 项）' };
  }
  const missingPrereqs = node.prerequisites.filter(
    (pre) => !unlockedTechIds.includes(pre),
  );
  if (missingPrereqs.length > 0) {
    const names = missingPrereqs.map((p) => TECH_NODE_MAP[p].name).join(' + ');
    return { ok: false, reason: `需先掌握前置天赋：${names}` };
  }
  if (cash < node.cost) {
    return { ok: false, reason: `现金不足（需要 ${node.cost} 万）` };
  }
  return { ok: true };
}

/**
 * 统一汇总所有已解锁科技对底层引擎的修正系数（Single Source of Truth）
 */
export interface TechModifiers {
  // 黑暗财阀线
  immuneAuditMeltdown: boolean; // DARK_L1
  frugalProfitSaveRate: number; // default 0.05 -> DARK_L2A 0.12
  frugalProgressPenalty: number; // default 20 -> DARK_L2A 12
  midMonthIncomeMultiplier: number; // default 1.0 -> DARK_L2B 1.25 -> DARK_L5B 1.55
  midMonthIncomeBias: boolean; // DARK_L5B
  outsourceCostExtraDiscount: number; // default 0 -> DARK_L3A 0.06
  signingFeeMultiplier: number; // default 1.0 -> DARK_L3A 0.6
  auditExplodeCashMultiplier: number; // default 1.0 -> DARK_L3B 0.5
  auditExplodeNoKpiPenalty: boolean; // DARK_L3B
  traineeRateBoost: boolean; // 已废弃，固定 false
  traineeNoRaiseOnPromote: boolean; // 已废弃，固定 false
  freeSeveranceAndHalfMorale: boolean; // 已废弃，固定 false
  corruptStaffPayrollSurcharge: number; // default 0 -> DARK_L4A 0.20（每月多付 20% 薪水）
  grayMarketProjectChance: number; // default 0 -> DARK_L4A 0.20（每月 20% 概率刷出黑灰产恶魔卡）
  shadowPoolInterestRate: number; // default 0 -> DARK_L4B 0.03
  annualKpiTarget: number; // default 60 -> DARK_L4B 40
  bypassGovComplianceGate: boolean; // DARK_L5A
  extraBidWinRate: number; // default 0 -> DARK_L5A 18
  projectComplianceNoKpiPenalty: boolean; // DARK_L5B
  completionArbitrageRate: number; // default 0 -> DARK_L6 0.12
  unlimitedLotteryMode: boolean; // DARK_L6：无视体力与行动点限制连抽六合彩（上限 10 次或变为负资产为止）
  lotteryMultiStakeMode: boolean; // DARK_L6：挪用公款支持 50 / 100 / 200 万三档
  bankruptStreakLimit: number; // 固定 3 回合

  // 王道精工线
  inHouseCorePowerFactor: number; // default 1.2 -> ROYAL_L1 1.1 -> ROYAL_L3A 1.0
  crossRoleEfficiency: number; // default 0.4 -> ROYAL_L2A 0.55
  extraSupportEfficiency: number; // default 0.2 -> ROYAL_L2A 0.28
  baseComplianceShield: number; // default 0 -> ROYAL_L2B +6 -> ROYAL_L6 +21
  aiBoostNoRisk: boolean; // ROYAL_L2B
  accelerateProgressBonus: number; // default 10 -> ROYAL_L3A 16
  quarterAutoClearRisk: boolean; // ROYAL_L3B
  partnerSleepwalkMultiplier: number; // default 1.0 -> ROYAL_L3B 0.5
  concurrencyCap: number; // default 1.7 -> ROYAL_L4A 2.05
  highMoraleThreshold: number; // default 85 -> ROYAL_L4A 80
  highMoraleFactor: number; // default 1.08 -> ROYAL_L4A 1.12
  productizationThreshold: number; // default 3 -> ROYAL_L4B 2
  productizationProgressBonus: number; // default 11 -> ROYAL_L4B 18
  buffPriceMultiplier: number; // default 1.0 -> ROYAL_L4B 0.7
  fdeTrainingMonths: number; // default 3 -> ROYAL_L5A 2
  fdeTrainingCost: number; // default 30 -> ROYAL_L5A 20
  fdeEffCap: number; // default 150 -> ROYAL_L5A 168
  nonFdeEffCap: number; // default 130 -> ROYAL_L5A 142
  completionExtraReputation: number; // default 0
  projectKpiCap: number; // default 15
  enterpriseDelayMultiplier: number; // default 1.0
  canBuyVipGiftVoucher: boolean; // ROYAL_L5B：资本运作大师，每月限购 1 张大客户的礼品券（30 万）
  systemAutoProgressBonus: number; // default 0 -> ROYAL_L6 8
  overdueExtraGraceMonths: number; // default 0 -> ROYAL_L6 1

  // 个人英雄线
  monthlyBossHpRecovery: number; // default 15 -> HERO_L1 23
  execHpCostReduction: number; // default 0 -> HERO_L2A 5
  restRecoverHp: number; // default 50 -> HERO_L2A 65
  beggingMultiplier: number; // default 1.0 -> HERO_L2B 1.35
  beggingCap: number; // default 50 -> HERO_L2B 70
  prExtraReputation: number; // default 0 -> HERO_L2B 2
  firefightProgressBonus: number; // default 10 -> HERO_L3A 22
  firefightMaxPerTurn: number; // default 1 -> HERO_L3A 2
  eventRiskChanceMultiplier: number; // default 1.0 -> HERO_L3B 0.5
  staffNegEventMultiplier: number; // default 1.0 -> HERO_L3B 0.5
  parentInjectChance: number; // default 0.1 -> HERO_L4A 0.4
  parentInjectCap: number; // default 50 -> HERO_L4A 80
  parentMeetingExtraKpi: number; // default 0 -> HERO_L4A 4
  canRerollEvent: boolean; // HERO_L4B（互换后）
  eventPositiveMultiplier: number; // default 1.0 -> HERO_L4B 1.3
  workoutMaxHpBonus: number; // default 5 -> HERO_L5A 10
  workoutMoraleBonus: number; // default 0 -> HERO_L5A 5
  moraleQuitShieldThreshold: number; // default 90 -> HERO_L5A 75
  lotteryLuckyMode: boolean; // 已由 21 点小游戏替代
  blackjackCasinoMode: boolean; // HERO_L5B：维港赌神 21 点小游戏对决
  vendorUpgradeNoPenalty: boolean; // HERO_L5B
  vendorUpgradeOutsourceDiscount: number; // default 0.05 -> HERO_L5B 0.1
  extraExecActionsPerTurn: number; // default 0 -> HERO_L6 1
  eventNegativeMultiplier: number; // default 1.0 -> HERO_L6 0.5
  immuneBossHospitalize: boolean; // HERO_L6
}

export function getTechModifiers(unlockedTechIds?: TechId[]): TechModifiers {
  const has = (id: TechId) => hasTech(unlockedTechIds, id);

  return {
    // DARK
    immuneAuditMeltdown: has('DARK_L1'),
    frugalProfitSaveRate: has('DARK_L2A') ? 0.2 : 0.12,
    frugalProgressPenalty: has('DARK_L2A') ? 5 : 10,
    midMonthIncomeMultiplier:
      1 + (has('DARK_L2B') ? 0.25 : 0) + (has('DARK_L5B') ? 0.3 : 0),
    midMonthIncomeBias: has('DARK_L5B'),
    outsourceCostExtraDiscount: has('DARK_L3A') ? 0.06 : 0,
    signingFeeMultiplier: has('DARK_L3A') ? 0.6 : 1.0,
    auditExplodeCashMultiplier: has('DARK_L3B') ? 0.5 : 1.0,
    auditExplodeNoKpiPenalty: has('DARK_L3B'),
    traineeRateBoost: false,
    traineeNoRaiseOnPromote: false,
    freeSeveranceAndHalfMorale: false,
    corruptStaffPayrollSurcharge: has('DARK_L4A') ? 0.15 : 0,
    grayMarketProjectChance: has('DARK_L4A') ? 0.4 : 0,
    shadowPoolInterestRate: has('DARK_L4B') ? 0.03 : 0,
    annualKpiTarget: has('DARK_L4B') ? 40 : 60,
    bypassGovComplianceGate: has('DARK_L5A'),
    extraBidWinRate: has('DARK_L5A') ? 18 : 0,
    projectComplianceNoKpiPenalty: has('DARK_L5B'),
    completionArbitrageRate: has('DARK_L6') ? 0.12 : 0,
    unlimitedLotteryMode: has('DARK_L6'),
    lotteryMultiStakeMode: has('DARK_L6'),
    bankruptStreakLimit: 3,

    // ROYAL
    inHouseCorePowerFactor: has('ROYAL_L3A')
      ? 1.0
      : has('ROYAL_L1')
        ? 1.1
        : 1.2,
    crossRoleEfficiency: has('ROYAL_L2A') ? 0.55 : 0.4,
    extraSupportEfficiency: has('ROYAL_L2A') ? 0.28 : 0.2,
    baseComplianceShield:
      (has('ROYAL_L2B') ? 6 : 0) + (has('ROYAL_L6') ? 15 : 0),
    aiBoostNoRisk: has('ROYAL_L2B'),
    accelerateProgressBonus: has('ROYAL_L3A') ? 16 : 10,
    quarterAutoClearRisk: has('ROYAL_L3B'),
    partnerSleepwalkMultiplier: has('ROYAL_L3B') ? 0.5 : 1.0,
    concurrencyCap: has('ROYAL_L4A') ? 2.05 : 1.7,
    highMoraleThreshold: has('ROYAL_L4A') ? 80 : 85,
    highMoraleFactor: has('ROYAL_L4A') ? 1.12 : 1.08,
    productizationThreshold: has('ROYAL_L4B') ? 2 : 3,
    productizationProgressBonus: has('ROYAL_L4B') ? 18 : 11,
    buffPriceMultiplier: has('ROYAL_L4B') ? 0.7 : 1.0,
    fdeTrainingMonths: has('ROYAL_L5A') ? 2 : 3,
    fdeTrainingCost: has('ROYAL_L5A') ? 20 : 30,
    fdeEffCap: has('ROYAL_L5A') ? 168 : 150,
    nonFdeEffCap: has('ROYAL_L5A') ? 142 : 130,
    completionExtraReputation: 0,
    projectKpiCap: 15,
    enterpriseDelayMultiplier: 1.0,
    canBuyVipGiftVoucher: has('ROYAL_L5B'),
    systemAutoProgressBonus: has('ROYAL_L6') ? 8 : 0,
    overdueExtraGraceMonths: has('ROYAL_L6') ? 1 : 0,

    // HERO
    monthlyBossHpRecovery: has('HERO_L1') ? 23 : 15,
    execHpCostReduction: has('HERO_L2A') ? 5 : 0,
    restRecoverHp: has('HERO_L2A') ? 65 : 50,
    beggingMultiplier: has('HERO_L2B') ? 1.35 : 1.0,
    beggingCap: has('HERO_L2B') ? 70 : 50,
    prExtraReputation: has('HERO_L2B') ? 2 : 0,
    firefightProgressBonus: has('HERO_L3A') ? 22 : 10,
    firefightMaxPerTurn: has('HERO_L3A') ? 2 : 1,
    eventRiskChanceMultiplier: has('HERO_L3B') ? 0.5 : 1.0,
    staffNegEventMultiplier: has('HERO_L3B') ? 0.5 : 1.0,
    parentInjectChance: has('HERO_L4A') ? 0.4 : 0.1,
    parentInjectCap: has('HERO_L4A') ? 80 : 50,
    parentMeetingExtraKpi: has('HERO_L4A') ? 4 : 0,
    canRerollEvent: has('HERO_L4B'),
    eventPositiveMultiplier: has('HERO_L4B') ? 1.3 : 1.0,
    workoutMaxHpBonus: has('HERO_L5A') ? 10 : 5,
    workoutMoraleBonus: has('HERO_L5A') ? 5 : 0,
    moraleQuitShieldThreshold: has('HERO_L5A') ? 75 : 90,
    lotteryLuckyMode: false,
    blackjackCasinoMode: has('HERO_L5B'),
    vendorUpgradeNoPenalty: has('HERO_L5B'),
    vendorUpgradeOutsourceDiscount: has('HERO_L5B') ? 0.1 : 0.05,
    extraExecActionsPerTurn: has('HERO_L6') ? 1 : 0,
    eventNegativeMultiplier: has('HERO_L6') ? 0.5 : 1.0,
    immuneBossHospitalize: has('HERO_L6'),
  };
}

export function getEffectiveBuffPrice(
  basePrice: number,
  unlockedTechIds?: TechId[],
  buffId?: BuffItemId,
  scaleTier?: ProjectScaleTier,
  estimatedProfit?: number,
): number {
  if (basePrice <= 0 && buffId !== 'TEMP_TEAM_PERMIT') return 0;
  // 运营大师 L5B 专属【大客户的礼品券】固定 30 万，不受常规道具折扣变动
  if (buffId === 'VIP_GIFT_VOUCHER') return basePrice;
  const mods = getTechModifiers(unlockedTechIds);
  // 购买必要项目人才：售价 = 项目预计利润的 20%
  if (buffId === 'TEMP_TEAM_PERMIT' && estimatedProfit !== undefined) {
    const dynamicBase = Math.max(2, Math.round(estimatedProfit * 0.2));
    return Math.max(1, Math.round(dynamicBase * mods.buffPriceMultiplier));
  }
  // AI 提效与加班命令按项目规模浮动：小单 5 折、中单 7.5 折、大单/超大单原价
  let scaleFactor = 1.0;
  if (
    scaleTier &&
    (buffId === 'AI_BOOST' || buffId === 'OVERTIME_ORDER')
  ) {
    if (scaleTier === 'SMALL') scaleFactor = 0.5;
    else if (scaleTier === 'MEDIUM') scaleFactor = 0.75;
  }
  return Math.max(
    1,
    Math.round(basePrice * scaleFactor * mods.buffPriceMultiplier),
  );
}

export function getEffectiveExecHpCost(
  baseCost: number,
  unlockedTechIds?: TechId[],
): number {
  if (baseCost <= 0) return 0;
  const mods = getTechModifiers(unlockedTechIds);
  return Math.max(5, baseCost - mods.execHpCostReduction);
}

/**
 * 统一计算突发事件选项的实际生效数值（供 EventPhase 预览与 gameReducer 结算共用）：
 * - 全局基准：所有四维指标（kpi / compliance / morale / reputation）与现金（cash）的增减统一减半（×0.5，非零保底 ±1），保持三选项原平衡
 * - 天赋模式（TALENT）：所有负向维度数值（kpi / compliance / morale / reputation）扣减力度加重 +35%（至少多扣 1 点）
 * - 超人领袖 L4B：正向收益 +30%
 * - 超人领袖 L6：负向扣减减半（×0.5）
 */
export function getEffectiveEventOptionEffects(
  effects: MetricDelta,
  gameMode: GameMode,
  unlockedTechIds?: TechId[],
): MetricDelta {
  const mods = getTechModifiers(unlockedTechIds);
  const talentDimensionPenaltyScale = gameMode === 'TALENT' ? 1.35 : 1.0;

  const scaleVal = (
    val: number | undefined,
    isDimensionMetric: boolean,
    halveBase: boolean,
  ): number | undefined => {
    if (val === undefined || val === 0) return val;
    let base = val;
    if (halveBase) {
      base =
        val > 0
          ? Math.max(1, Math.round(val * 0.5))
          : Math.min(-1, Math.round(val * 0.5));
    }
    if (base > 0) {
      if (mods.eventPositiveMultiplier !== 1) {
        return Math.max(1, Math.round(base * mods.eventPositiveMultiplier));
      }
      return base;
    }
    // 负向扣减
    let scaled = base;
    if (isDimensionMetric && talentDimensionPenaltyScale !== 1) {
      scaled = Math.min(base - 1, Math.round(base * talentDimensionPenaltyScale));
    }
    if (mods.eventNegativeMultiplier !== 1) {
      scaled = Math.min(-1, Math.round(scaled * mods.eventNegativeMultiplier));
    }
    return scaled;
  };

  return {
    cash: scaleVal(effects.cash, false, true),
    kpi: scaleVal(effects.kpi, true, true),
    compliance: scaleVal(effects.compliance, true, true),
    morale: scaleVal(effects.morale, true, true),
    reputation: scaleVal(effects.reputation, true, true),
    bossHp: scaleVal(effects.bossHp, false, false),
  };
}
