import type { EndingType, EvaluationGrade, GameState } from '../types/game';

export interface GradeReview {
  grade: EvaluationGrade;
  score: number;
  title: string;
  comment: string;
}

export interface VictoryEndingMeta {
  type: EndingType;
  title: string;
  subtitle: string;
  stamp: string;
  artwork: string;
  headline: string;
  epilogue: string;
  badgeColor: string;
  isHidden?: boolean;
}

export interface FinalEvaluationReport {
  management: GradeReview;
  operation: GradeReview;
  /** 24 个月常规评价主结局（3×3 矩阵评出） */
  ending: VictoryEndingMeta;
  /** 同时满足的神秘隐藏结局列表（可与常规评价结局同时展示并收录） */
  hiddenEndings: VictoryEndingMeta[];
  finalCash: number;
  pendingReceivablesTotal: number;
  finalLiquidAssets: number;
  finalNetProfit: number;
  minNonFinancialMetric: number;
  nonFinancialBreakdown: {
    kpi: number;
    compliance: number;
    morale: number;
    reputation: number;
  };
}

export const MANAGEMENT_REVIEWS: Record<EvaluationGrade, { title: string; comment: string }> = {
  S: {
    title: '治理典范 · 教科书级掌舵人',
    comment:
      '审计组来查你最后变成向你取经，员工离职率低得像编外铁饭碗，甲方提起来直呼“你们公司居然真按流程办事”！',
  },
  A: {
    title: '稳舵能臣 · 人心合规两手硬',
    comment:
      '虽偶尔在深夜 PPT 和突发黑雨间走钢丝，但团队凝聚力与内控口碑始终在线，集团领导逢会必点名表扬。',
  },
  B: {
    title: '务实管家 · 磕磕绊绊也过关',
    comment:
      '台账偶尔补签、团建时有时无，全靠你一张能说会道的嘴和抗压铁胃，把这艘 IT 小船稳稳开过了两年暗礁区。',
  },
  C: {
    title: '救火队长 · 随时在边缘试探',
    comment:
      '茶水间天天流传你的传说，合规红线被你踩成了跳绳，好在每次暴雷前总能惊险打上补丁。',
  },
  D: {
    title: '草台班子艺术总监',
    comment:
      '能靠这套极其松散的内部管理撑满 24 个月不被免职也不触发熔断，本身就是现代企业管理史上的未解之谜。',
  },
};

export const OPERATION_REVIEWS: Record<EvaluationGrade, { title: string; comment: string }> = {
  S: {
    title: '印钞机级商业奇迹',
    comment:
      '现金流厚到财务每天数利息数到手抽筋，自研大单与外包现金牛齐飞，连投行保荐人都排着队在楼下等你喝咖啡！',
  },
  A: {
    title: '高增长利润引擎',
    comment:
      '从初创小作坊一路扩容至行业精锐，营收与现金储备节节攀升，年终奖发得让隔壁兄弟单位集体眼红。',
  },
  B: {
    title: '稳健盈利小确幸',
    comment:
      '虽没一夜暴富，但账上始终留着安全垫，该赚的钱一分没少赚，稳稳跑赢了 80% 的同行 IT 子公司。',
  },
  C: {
    title: '贴地飞行现金流杂技团',
    comment:
      '账面余额像心电图一样起起伏伏，每次发薪日前夕全靠回款和化缘续命，愣是没断过气。',
  },
  D: {
    title: '慈善型 IT 生存样本',
    comment:
      '忙活整整两年回头一看账本，利润全贡献给了房租、工资和云厂商，唯一赚到的是沉甸甸的行业阅历。',
  },
};

export const VICTORY_ENDINGS: Record<
  Exclude<EndingType, 'BANKRUPT' | 'KPI_DISMISSED' | 'AUDIT_MELTDOWN'>,
  VictoryEndingMeta
> = {
  END_IPO_BELL: {
    type: 'END_IPO_BELL',
    title: '主板上市 · 荣耀敲钟！',
    subtitle: '管理巅峰 × 运营巅峰 · 时代传奇结局',
    stamp: '上市敲钟',
    artwork: 'images/endings/end_ipo_bell.webp',
    headline: '《奇迹！“Aethereal”科技登陆主板，港交所铜锣响彻维港！》',
    epilogue:
      '两年 24 个月，你带领团队从一间五人小办公室出发，以无懈可击的合规口碑与爆发式自研业绩征服资本市场。聚光灯下，你与核心骨干共同敲响上市铜锣——这一刻，所有通宵救火与夹缝求生都化作了金色传说！',
    badgeColor: '#B8860B',
  },
  END_TECH_TITAN: {
    type: 'END_TECH_TITAN',
    title: '行业独角兽 · 商业霸主',
    subtitle: '稳健管理 × 运营巅峰 · 巨擘崛起结局',
    stamp: '行业独角兽',
    artwork: 'images/endings/end_tech_titan.webp',
    headline: '《营收狂飙！Aethereal 跃居大湾区头部数字化巨头》',
    epilogue:
      '凭借凶悍的拿单手腕与滚雪球般的现金储备，公司迅速扩编并垄断多个大型标杆工程。虽然内部偶有加班吐槽，但丰厚的回报让所有人甘之如饴，行业峰会第一排永远为你留着 C 位。',
    badgeColor: '#C57B27',
  },
  END_RICH_TYCOON: {
    type: 'END_RICH_TYCOON',
    title: '野蛮生长 · 暴富奇才',
    subtitle: '松散管理 × 运营巅峰 · 传奇土豪结局',
    stamp: '账上躺金',
    artwork: 'images/endings/end_rich_tycoon.webp',
    headline: '《魔幻商战！管理全靠直觉，账上现金却多到装不下》',
    epilogue:
      '谁也没想到这家天天在茶水间吵架、台账全靠突击补齐的奇葩 IT 公司，居然靠着惊人的商业嗅觉（或者逆天手气）攒下了金山银山。审计组摇着头感叹：“算了，谁让人家真能赚钱呢！”',
    badgeColor: '#A16207',
  },
  END_GROUP_PILLAR: {
    type: 'END_GROUP_PILLAR',
    title: '集团柱石 · 数字化中枢',
    subtitle: '管理巅峰 × 稳健运营 · 钦定王牌结局',
    stamp: '集团柱石',
    artwork: 'images/endings/end_group_pillar.webp',
    headline: '《定海神针！Aethereal 正式升格为集团一级数字化总部》',
    epilogue:
      '你用两年时间打造出一支高士气、零重大缺陷、交付极稳的铁军。集团董事会全票通过决议，授予你更高编制与战略话语权——从此再也不用看兄弟部门脸色接免费大屏了！',
    badgeColor: '#2E6B5E',
  },
  END_STEADY_CRAFT: {
    type: 'END_STEADY_CRAFT',
    title: '小而美工坊 · 稳健长青',
    subtitle: '稳健管理 × 稳健运营 · 百年匠心结局',
    stamp: '稳健长青',
    artwork: 'images/endings/end_steady_craft.webp',
    headline: '《不卷不垮！一家让打工人安心买房的口碑 IT 公司》',
    epilogue:
      '你没有盲目追逐虚火风口，也没有把员工榨干。在风浪迭起的科技寒冬里，公司像一间温暖明亮的维多利亚精工工坊，准点发薪、按期交付、利润稳健，成了无数打工人羡慕的“神仙去处”。',
    badgeColor: '#4A6B82',
  },
  END_SURVIVOR_GRIT: {
    type: 'END_SURVIVOR_GRIT',
    title: '夹缝战神 · 极限生还者',
    subtitle: '松散管理 × 稳健运营 · 铁血生存结局',
    stamp: '极限通关',
    artwork: 'images/endings/end_survivor_grit.webp',
    headline: '《惊魂 730 天！他们在重重危机中硬生生杀出一条血路》',
    epilogue:
      '这两年像坐过山车一样刺激——黑雨抢修、友商失联、审计突袭轮番上演，团队换过几轮血，可你愣是凭着顽强意志把账面稳在了安全线以上。江湖人送外号：打不死的 IT 战神！',
    badgeColor: '#8B5A2B',
  },
  END_IDEALIST_POOR: {
    type: 'END_IDEALIST_POOR',
    title: '口碑封神 · 清贫理想家',
    subtitle: '管理巅峰 × 资金吃紧 · 侠客口碑结局',
    stamp: '口碑封神',
    artwork: 'images/endings/end_idealist_poor.webp',
    headline: '《账上没剩多少钱，却收获了全行业的尊敬与锦旗》',
    epilogue:
      '客户办公室挂满你的锦旗，员工逢人就夸你是难得一见的良心好老板，内审报告更是干净得像白纸。唯一的小遗憾是利润率实在太薄——但投资人已经看中了你们的口碑底色，正准备下一轮注资！',
    badgeColor: '#6D4C7D',
  },
  END_PAPER_TIGER: {
    type: 'END_PAPER_TIGER',
    title: '面子大师 · 虚胖求生录',
    subtitle: '稳健管理 × 资金吃紧 · 职场戏精结局',
    stamp: '体面过关',
    artwork: 'images/endings/end_paper_tiger.webp',
    headline: '《PPT 美如画、账本薄如纸：高超汇报艺术赢得两年续约》',
    epilogue:
      '虽然营收增长略显乏力、现金流始终紧绷，但你凭借恰到好处的向上管理、漂亮的阶段汇报和勉强及格的合规表现，成功让董事会签下了下一个两年任期！',
    badgeColor: '#8C6239',
  },
  END_QUIET_RESET: {
    type: 'END_QUIET_RESET',
    title: '体面转身 · 静待春风',
    subtitle: '松散管理 × 资金吃紧 · 平凡重启结局',
    stamp: '安稳收官',
    artwork: 'images/endings/end_quiet_reset.webp',
    headline: '《两年历练落幕：虽未封神，亦无大错，收拾行囊再出发》',
    epilogue:
      '在预算吃紧与内耗频发的夹缝中，你艰难熬满了 24 个月的任期，既没破产也没被免职。夕阳洒满空荡的办公桌，你合上手账本深吸一口气——下一局，你知道该如何真正“何以美好”了。',
    badgeColor: '#6B5B4E',
  },
  END_SWEATSHOP: {
    type: 'END_SWEATSHOP',
    title: '血汗工厂 · 管培生流水线',
    subtitle: '隐藏结局 · 降本增效终极形态',
    stamp: '血汗工厂',
    artwork: 'images/endings/end_sweatshop.webp',
    headline: '《震惊业界！满屋都是实习工牌，“Aethereal”荣登年度最硬核实训基地！》',
    epilogue:
      '两年任期届满，推开维港写字楼玻璃门，映入眼帘的是清一色挂着管培生工牌、桌上堆满冻柠茶与泡面桶的年轻面孔——全公司超过一半都是廉价管培生！你端着保温杯微笑巡视：“年轻人嘛，多跟几个项目就是最好的福报！”虽被求职论坛匿名挂上避雷榜，但你的极致压成本神功已载入商学院反面教材史册！',
    badgeColor: '#8B2635',
    isHidden: true,
  },
  END_DARK_ENTERPRISE: {
    type: 'END_DARK_ENTERPRISE',
    title: '黑暗企业 · 公海赌王帝国',
    subtitle: '隐藏结局 · 两年豪赌十余次仍屹立不倒',
    stamp: '黑暗企业',
    artwork: 'images/endings/end_dark_enterprise.webp',
    headline: '《维港传奇秘闻！白天写代码谈标书，深夜包船公海豪赌，“Aethereal”竟成暗黑商界神话！》',
    epilogue:
      '整整 24 个月，你不仅没有被审计熔断、也没有资金断裂，反而带着公司公章出入公海赌船超过十二次，硬生生在波涛汹涌的资本暗流中全身而退！如今维港夜色下，霓虹与轮盘金光交相辉映，人人都说你们表面是一家 IT 科技公司，背地里却是深不可测的暗黑企业帝国！',
    badgeColor: '#4A1822',
    isHidden: true,
  },
  END_REVOLVING_DOOR: {
    type: 'END_REVOLVING_DOOR',
    title: '人来人往 · 铁打的营盘流水的兵',
    subtitle: '隐藏结局 · 累计离开 ≥10 人且期末在职 ≥10 人',
    stamp: '人来人往',
    artwork: 'images/endings/end_revolving_door.webp',
    headline: '《维港职场奇观！“Aethereal”两年送走十余位旧将，工位却越坐越满！》',
    epilogue:
      '辞退、跳槽、被大厂高薪挖角、甚至中六合彩原地退休……两年间旋转玻璃门转得飞起，前前后后竟有十多位同事挥手告别！可神奇的是，每走一人总有新鲜血液顶上，结算时公司依然兵强马壮坐满十余人。猎头圈集体感叹：这家公司简直是行业黄埔军校！',
    badgeColor: '#3A5A78',
    isHidden: true,
  },
};

function managementGradeBand(g: EvaluationGrade): 'HIGH' | 'MID' | 'LOW' {
  if (g === 'S' || g === 'A') return 'HIGH';
  if (g === 'B') return 'MID';
  return 'LOW';
}

function operationGradeBand(g: EvaluationGrade): 'HIGH' | 'MID' | 'LOW' {
  if (g === 'S') return 'HIGH';
  if (g === 'A' || g === 'B') return 'MID';
  return 'LOW';
}

/**
 * 24 个月通关综合评级计算器（高难度标准）：
 * 1. 运营管理评价（非财务维度：考核 / 合规 / 士气 / 口碑）：
 *    - S 级：四项最低 ≥ 85 且四项均分 ≥ 90！
 *    - A 级：四项最低 ≥ 75 且均分 ≥ 80
 *    - B 级：四项最低 ≥ 60 且均分 ≥ 68
 *    - C 级：均分 ≥ 55
 *    - D 级：均分 < 55
 * 2. 盈利财务评价（考核期末总流动资产 = 期末账面现金 + 待收应收账款）：
 *    - S 级：> 2200 万！（盈利高）
 *    - A 级：> 1600 万（盈利中）
 *    - B 级：> 1100 万（盈利中）
 *    - C 级：> 650 万（盈利低）
 *    - D 级：≤ 650 万（盈利低）
 * 3. 隐藏结局优先判定：游戏结束时若公司超过一半员工是管培生，触发【血汗工厂】隐藏结局！
 * 4. 其余按 3×3 矩阵映射至 9 种常规手绘结局（HIGH × HIGH = 主板上市敲钟 END_IPO_BELL）
 */
export function evaluateFinalRun(state: GameState): FinalEvaluationReport {
  const { metrics, stats } = state;

  // 1. 运营管理评价（非财务指标）
  const safeMetric = (val: unknown) => {
    const n = typeof val === 'number' && Number.isFinite(val) ? val : 0;
    return Math.max(0, Math.min(100, Math.round(n)));
  };
  const finalKpi = safeMetric(metrics.kpi);
  const finalCompliance = safeMetric(metrics.compliance);
  const finalMorale = safeMetric(metrics.morale);
  const finalReputation = safeMetric(metrics.reputation);
  const nonFinMetrics = [
    finalKpi,
    finalCompliance,
    finalMorale,
    finalReputation,
  ];
  const minNonFin = Math.min(...nonFinMetrics);
  const avgNonFin = Math.round(
    nonFinMetrics.reduce((sum, v) => sum + v, 0) / nonFinMetrics.length,
  );
  const mgmtScore = Math.max(0, Math.min(100, avgNonFin));

  let mgmtGrade: EvaluationGrade;
  if (minNonFin >= 85 && avgNonFin >= 90) {
    mgmtGrade = 'S';
  } else if (minNonFin >= 75 && avgNonFin >= 80) {
    mgmtGrade = 'A';
  } else if (minNonFin >= 60 && avgNonFin >= 68) {
    mgmtGrade = 'B';
  } else if (avgNonFin >= 55) {
    mgmtGrade = 'C';
  } else {
    mgmtGrade = 'D';
  }

  // 2. 盈利财务评价（考核期末总流动资产 = 期末现金 + 待收尾款/应收账款）
  const finalCash = Math.round(metrics.cash * 100) / 100;
  const pendingReceivablesTotal =
    Math.round(
      (state.pendingReceivables ?? []).reduce((sum, r) => sum + r.amount, 0) *
        100,
    ) / 100;
  const finalLiquidAssets =
    Math.round((finalCash + pendingReceivablesTotal) * 100) / 100;
  const finalNetProfit =
    Math.round((stats.totalRevenue - stats.totalExpense) * 100) / 100;

  let opGrade: EvaluationGrade;
  let opScore: number;
  if (finalLiquidAssets > 2200) {
    opGrade = 'S';
    opScore = Math.min(
      100,
      Math.round(92 + ((finalLiquidAssets - 2200) / 800) * 8),
    );
  } else if (finalLiquidAssets > 1600) {
    opGrade = 'A';
    opScore = Math.round(80 + ((finalLiquidAssets - 1600) / 600) * 11);
  } else if (finalLiquidAssets > 1100) {
    opGrade = 'B';
    opScore = Math.round(66 + ((finalLiquidAssets - 1100) / 500) * 13);
  } else if (finalLiquidAssets > 650) {
    opGrade = 'C';
    opScore = Math.round(52 + ((finalLiquidAssets - 650) / 450) * 13);
  } else {
    opGrade = 'D';
    opScore = Math.max(
      10,
      Math.min(51, Math.round(25 + (finalLiquidAssets / 650) * 25)),
    );
  }

  // 3. 常规 3×3 评价结局（无论是否触发隐藏结局，均正常评定并在结算时一并展示与收录！）
  const mBand = managementGradeBand(mgmtGrade);
  const oBand = operationGradeBand(opGrade);

  let endingType: Exclude<
    EndingType,
    'BANKRUPT' | 'KPI_DISMISSED' | 'AUDIT_MELTDOWN'
  >;

  if (oBand === 'HIGH') {
    if (mBand === 'HIGH') endingType = 'END_IPO_BELL';
    else if (mBand === 'MID') endingType = 'END_TECH_TITAN';
    else endingType = 'END_RICH_TYCOON';
  } else if (oBand === 'MID') {
    if (mBand === 'HIGH') endingType = 'END_GROUP_PILLAR';
    else if (mBand === 'MID') endingType = 'END_STEADY_CRAFT';
    else endingType = 'END_SURVIVOR_GRIT';
  } else {
    if (mBand === 'HIGH') endingType = 'END_IDEALIST_POOR';
    else if (mBand === 'MID') endingType = 'END_PAPER_TIGER';
    else endingType = 'END_QUIET_RESET';
  }

  // 4. 并行检测全部隐藏结局（可同时触发并同时收藏）：
  //    - 黑暗企业：24 月顺利通关且领导行动赌博超过 12 次
  //    - 人来人往：累计因各种原因离开人数（辞退+离职+挖角+中六合彩）≥ 10 且结算时在职 ≥ 10 人
  //    - 血汗工厂：结算时超过一半员工为管培生
  const isDarkEnterprise = (stats.gamblingCount ?? 0) > 12;
  const totalDeparted =
    (stats.firedCount ?? 0) +
    (stats.attritionCount ?? 0) +
    (stats.poachedCount ?? 0) +
    (stats.lotteryWinnersCount ?? 0);
  const isRevolvingDoor = totalDeparted >= 10 && state.staff.length >= 10;
  const traineeCount = state.staff.filter((s) => s.tier === 'TRAINEE').length;
  const isSweatshop =
    state.staff.length > 0 && traineeCount > state.staff.length / 2;

  const companyName = state.companyName?.trim() || 'Aethereal';
  const personalize = (meta: VictoryEndingMeta): VictoryEndingMeta => ({
    ...meta,
    headline: meta.headline.replace(/Aethereal|何以美好/g, companyName),
  });

  const personalizedEnding = personalize(VICTORY_ENDINGS[endingType]);
  const hiddenEndings: VictoryEndingMeta[] = [];
  if (isDarkEnterprise) {
    hiddenEndings.push(personalize(VICTORY_ENDINGS.END_DARK_ENTERPRISE));
  }
  if (isRevolvingDoor) {
    hiddenEndings.push(personalize(VICTORY_ENDINGS.END_REVOLVING_DOOR));
  }
  if (isSweatshop) {
    hiddenEndings.push(personalize(VICTORY_ENDINGS.END_SWEATSHOP));
  }

  return {
    management: {
      grade: mgmtGrade,
      score: mgmtScore,
      title: MANAGEMENT_REVIEWS[mgmtGrade].title,
      comment: MANAGEMENT_REVIEWS[mgmtGrade].comment,
    },
    operation: {
      grade: opGrade,
      score: opScore,
      title: OPERATION_REVIEWS[opGrade].title,
      comment: OPERATION_REVIEWS[opGrade].comment,
    },
    ending: personalizedEnding,
    hiddenEndings,
    finalCash,
    pendingReceivablesTotal,
    finalLiquidAssets,
    finalNetProfit,
    minNonFinancialMetric: minNonFin,
    nonFinancialBreakdown: {
      kpi: finalKpi,
      compliance: finalCompliance,
      morale: finalMorale,
      reputation: finalReputation,
    },
  };
}
