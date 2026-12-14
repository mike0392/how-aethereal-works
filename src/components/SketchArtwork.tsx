import React, { useState } from 'react';

interface SketchArtworkProps {
  src?: string;
  sceneKey: string;
  title: string;
  subtitle?: string;
  category?: string;
  className?: string;
}

/** 磁盘中已具备高清 AI 原画的路径清单（避免 404 控制台报错，同时其余场景立即展示精致维多利亚墨水手绘插画） */
const AVAILABLE_RASTER_ART = new Set<string>([
  '/images/actions/default.jpg',
  '/images/actions/firefight.jpg',
  '/images/actions/headhunt.jpg',
  '/images/actions/beg_funds.jpg',
  '/images/actions/biz_reception.jpg',
  '/images/actions/pr_promotion.jpg',
  '/images/actions/rest_recover.jpg',
  '/images/actions/hq_meeting.jpg',
  '/images/actions/expansion_tier2.jpg',
  '/images/actions/expansion_tier3.jpg',
  '/images/actions/horse_racing.jpg',
  '/images/actions/lottery_win.jpg',
  '/images/events/evt_annual_award_show.jpg',
  '/images/events/evt_hk_black_rain.jpg',
  '/images/events/evt_hk_central_lunch.jpg',
  '/images/events/evt_hk_office_ac.jpg',
  '/images/events/evt_integration_legacy_api.jpg',
  '/images/events/evt_open_source_license.jpg',
  '/images/events/evt_pos_client_praise.jpg',
  '/images/events/evt_procurement_audit_tip.jpg',
]);

type MotifKind =
  | 'icac'
  | 'labour'
  | 'mtr'
  | 'typhoon'
  | 'christmas'
  | 'easter'
  | 'fund'
  | 'cyber'
  | 'digital'
  | 'tax'
  | 'science_park'
  | 'mpf'
  | 'audit'
  | 'leader'
  | 'partner'
  | 'client'
  | 'team'
  | 'positive'
  | 'ktv'
  | 'workout'
  | 'lottery';

function pickMotif(sceneKey: string, category?: string): MotifKind {
  const k = sceneKey.toLowerCase();
  if (k.includes('icac')) return 'icac';
  if (k.includes('labour')) return 'labour';
  if (k.includes('mtr')) return 'mtr';
  if (k.includes('typhoon')) return 'typhoon';
  if (k.includes('christmas')) return 'christmas';
  if (k.includes('easter')) return 'easter';
  if (k.includes('itib') || k.includes('subsidy') || k.includes('patent') || k.includes('rebate')) return 'fund';
  if (k.includes('cyber') || k.includes('zeroday')) return 'cyber';
  if (k.includes('digital') || k.includes('hackathon')) return 'digital';
  if (k.includes('ird') || k.includes('tax')) return 'tax';
  if (k.includes('science_park')) return 'science_park';
  if (k.includes('mpf')) return 'mpf';
  if (k.includes('ktv')) return 'ktv';
  if (k.includes('workout')) return 'workout';
  if (k.includes('lottery') || k.includes('embezzle')) return 'lottery';
  if (category === 'AUDIT_STORM') return 'audit';
  if (category === 'LEADER_PIVOT') return 'leader';
  if (category === 'PARTNER_SLEEPWALK') return 'partner';
  if (category === 'CLIENT_CHAOS') return 'client';
  if (category === 'POSITIVE_OPPORTUNITY') return 'positive';
  return 'team';
}

const MOTIF_PALETTE: Record<
  MotifKind,
  { wash: string; accent: string; stamp: string }
> = {
  icac: { wash: '#E6D8C0', accent: '#7A4B2A', stamp: 'ICAC · 廉洁防贪' },
  labour: { wash: '#E8DEC6', accent: '#B45309', stamp: 'LABOUR · 现场巡查' },
  mtr: { wash: '#DCE4E8', accent: '#3B657A', stamp: 'MTR · 跨海通勤' },
  typhoon: { wash: '#D4DFE4', accent: '#2E5368', stamp: 'SIGNAL NO.8 · 八号风球' },
  christmas: { wash: '#EDE0D4', accent: '#9B2C2C', stamp: 'DEC · 维港圣诞' },
  easter: { wash: '#E9E4D0', accent: '#4F7768', stamp: 'APR · 复活节长假' },
  fund: { wash: '#F2E5C4', accent: '#B07B27', stamp: 'GRANT · 创科红利' },
  cyber: { wash: '#DFD8E8', accent: '#5E467A', stamp: 'CYBER · 安全警报' },
  digital: { wash: '#D8E7E4', accent: '#2D6A62', stamp: 'DIGITAL · 智慧转型' },
  tax: { wash: '#DCE8DA', accent: '#3B6E4C', stamp: 'IRD · 绿色税单' },
  science_park: { wash: '#E2E9EC', accent: '#3D6B82', stamp: 'HKSTP · 沙田金蛋' },
  mpf: { wash: '#ECE2CF', accent: '#8A5A2B', stamp: 'MPF · 强积金核对' },
  audit: { wash: '#EBDDD6', accent: '#9B2C2C', stamp: 'AUDIT · 风控稽核' },
  leader: { wash: '#EFE0C9', accent: '#A8551E', stamp: 'HQ · 高层指示' },
  partner: { wash: '#EAE1D2', accent: '#8C6239', stamp: 'PARTNER · 生态联动' },
  client: { wash: '#DFEAEE', accent: '#3A667A', stamp: 'CLIENT · 甲方风云' },
  team: { wash: '#ECE3D3', accent: '#6B523B', stamp: 'TEAM · 团队百态' },
  positive: { wash: '#E3ECD9', accent: '#3E6F4E', stamp: 'GOOD NEWS · 喜报' },
  ktv: { wash: '#E6D7E8', accent: '#7D3C7A', stamp: 'VIP KTV · 商务狂欢' },
  workout: { wash: '#E2ECDE', accent: '#3C6E47', stamp: 'FITNESS · 体能突破' },
  lottery: { wash: '#F4E5C1', accent: '#B45309', stamp: 'MARK SIX · 六合彩博弈' },
};

function renderMotifIllustration(motif: MotifKind, accent: string) {
  const ink = '#322318';
  switch (motif) {
    case 'icac':
      return (
        <g stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* 著名廉署咖啡杯 + 冒热气 + 公正天平 */}
          <ellipse cx="160" cy="145" rx="68" ry="14" fill="#F6EBCE" />
          <path d="M122 96 L128 140 C128 148 192 148 192 140 L198 96 Z" fill="#FAF3E0" />
          <ellipse cx="160" cy="96" rx="38" ry="8" fill="#5A3921" />
          <path d="M196 104 C216 104 216 132 193 132" strokeWidth="3" />
          <path d="M146 82 C142 70 152 64 148 52" stroke={accent} strokeWidth="2" />
          <path d="M162 80 C158 66 168 60 164 46" stroke={accent} strokeWidth="2" />
          <path d="M176 82 C173 72 182 65 178 54" stroke={accent} strokeWidth="2" />
          {/* 放大镜与合规档案 */}
          <rect x="46" y="72" width="56" height="72" rx="4" fill="#FAF3E0" />
          <line x1="56" y1="88" x2="92" y2="88" strokeWidth="1.6" />
          <line x1="56" y1="100" x2="88" y2="100" strokeWidth="1.6" />
          <line x1="56" y1="112" x2="92" y2="112" strokeWidth="1.6" />
          <circle cx="256" cy="94" r="24" fill="#FAF3E0" stroke={accent} strokeWidth="2.8" />
          <line x1="274" y1="112" x2="294" y2="132" stroke={accent} strokeWidth="5" />
          <path d="M248 94 L254 100 L266 86" stroke={accent} strokeWidth="2.6" />
        </g>
      );
    case 'typhoon':
      return (
        <g stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* 八号东北烈风信号标志（两三角尖相对） */}
          <polygon points="160,36 132,76 188,76" fill={accent} />
          <polygon points="160,124 132,84 188,84" fill={accent} />
          <text x="160" y="148" textAnchor="middle" fontSize="14" fontWeight="bold" fill={ink} stroke="none">
            SIGNAL NO. 8
          </text>
          {/* 狂风与吹翻的雨伞 */}
          <path d="M36 62 C64 52 84 72 112 60" stroke={accent} strokeWidth="2.2" />
          <path d="M24 94 C58 84 82 104 114 92" stroke={accent} strokeWidth="2" />
          <path d="M208 66 C236 54 264 74 294 60" stroke={accent} strokeWidth="2.2" />
          <path d="M224 118 Q256 88 286 116 Q256 108 224 118 Z" fill="#FAF3E0" />
          <line x1="255" y1="112" x2="246" y2="146" />
          <path d="M246 146 C244 152 254 154 256 148" />
        </g>
      );
    case 'mtr':
      return (
        <g stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* 港铁列车 + 信号灯 + 排队人群剪影 */}
          <rect x="64" y="56" width="192" height="72" rx="14" fill="#FAF3E0" />
          <rect x="78" y="70" width="44" height="28" rx="4" fill="#DCE4E8" />
          <rect x="132" y="70" width="56" height="28" rx="4" fill="#DCE4E8" />
          <rect x="198" y="70" width="44" height="28" rx="4" fill="#DCE4E8" />
          <line x1="64" y1="110" x2="256" y2="110" stroke={accent} strokeWidth="4" />
          <circle cx="96" cy="136" r="8" fill="#5A4230" />
          <circle cx="224" cy="136" r="8" fill="#5A4230" />
          <line x1="28" y1="146" x2="292" y2="146" strokeWidth="2.5" />
          {/* 故障感叹号信号灯 */}
          <circle cx="272" cy="46" r="14" fill="#B91C1C" />
          <line x1="272" y1="38" x2="272" y2="48" stroke="#FAF3E0" strokeWidth="2.8" />
          <circle cx="272" cy="53" r="1.5" fill="#FAF3E0" stroke="none" />
        </g>
      );
    case 'christmas':
      return (
        <g stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* 维港圣诞树 + 礼物盒 + 星光 */}
          <polygon points="160,28 118,86 202,86" fill="#4F7768" />
          <polygon points="160,56 106,118 214,118" fill="#3D6355" />
          <rect x="150" y="118" width="20" height="26" fill="#7A4B2A" />
          <circle cx="160" cy="24" r="7" fill="#D99B26" />
          <circle cx="144" cy="74" r="4" fill="#C53030" />
          <circle cx="176" cy="96" r="4" fill="#D99B26" />
          <circle cx="136" cy="104" r="4" fill="#FAF3E0" />
          {/* 礼物盒 */}
          <rect x="70" y="114" width="32" height="30" fill="#FAF3E0" />
          <line x1="86" y1="114" x2="86" y2="144" stroke="#9B2C2C" strokeWidth="3" />
          <line x1="70" y1="129" x2="102" y2="129" stroke="#9B2C2C" strokeWidth="3" />
          <rect x="218" y="118" width="34" height="26" fill="#F2DEC0" />
          <line x1="235" y1="118" x2="235" y2="144" stroke="#C59449" strokeWidth="3" />
        </g>
      );
    case 'easter':
      return (
        <g stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* 复活节彩蛋 + 远飞的度假飞机 */}
          <ellipse cx="122" cy="112" rx="26" ry="34" fill="#FAF3E0" />
          <path d="M98 104 Q122 92 146 104" stroke={accent} strokeWidth="2.5" />
          <path d="M98 122 Q122 134 146 122" stroke="#D97724" strokeWidth="2.5" />
          <ellipse cx="176" cy="118" rx="22" ry="28" fill="#F2DFC0" />
          <path d="M156 116 L196 116" stroke="#9B2C2C" strokeWidth="2.4" strokeDasharray="4 4" />
          {/* 纸飞机度假轨迹 */}
          <path d="M40 76 Q116 42 192 56" strokeDasharray="5 5" stroke={accent} />
          <polygon points="204,48 258,40 222,68 218,56" fill="#FAF3E0" />
        </g>
      );
    case 'tax':
      return (
        <g stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* 香港经典绿色税务局信封 + 算盘/印章 */}
          <rect x="64" y="54" width="192" height="92" rx="6" fill="#C9DEC4" />
          <polyline points="64,56 160,108 256,56" fill="#D9EBD4" />
          <circle cx="160" cy="108" r="14" fill="#9B2C2C" />
          <text x="160" y="112" textAnchor="middle" fontSize="9" fill="#FAF3E0" stroke="none" fontWeight="bold">
            IRD
          </text>
          <line x1="86" y1="126" x2="132" y2="126" strokeWidth="1.8" />
          <line x1="188" y1="126" x2="234" y2="126" strokeWidth="1.8" />
        </g>
      );
    case 'cyber':
      return (
        <g stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* 维多利亚徽章盾牌 + 锁芯 + 警报波纹 */}
          <path d="M160 32 L212 52 L206 106 C202 130 176 144 160 150 C144 144 118 130 114 106 L108 52 Z" fill="#FAF3E0" />
          <rect x="142" y="84" width="36" height="30" rx="4" fill={accent} />
          <path d="M149 84 L149 72 C149 62 171 62 171 72 L171 84" strokeWidth="3" />
          <circle cx="160" cy="98" r="4" fill="#FAF3E0" stroke="none" />
          <path d="M74 72 C62 84 62 104 74 116" stroke={accent} strokeWidth="2" />
          <path d="M246 72 C258 84 258 104 246 116" stroke={accent} strokeWidth="2" />
        </g>
      );
    case 'ktv':
      return (
        <g stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* 复古立麦 + 高脚杯 + 音符闪星 */}
          <rect x="144" y="42" width="32" height="48" rx="16" fill="#E8D4C0" />
          <line x1="144" y1="58" x2="176" y2="58" />
          <line x1="144" y1="68" x2="176" y2="68" />
          <line x1="160" y1="90" x2="160" y2="142" strokeWidth="3.5" />
          <ellipse cx="160" cy="144" rx="28" ry="7" fill="#C59449" />
          {/* 香槟杯 */}
          <path d="M84 82 L106 82 L100 114 L90 114 Z" fill="#FAF3E0" />
          <line x1="95" y1="114" x2="95" y2="142" />
          <line x1="84" y1="142" x2="106" y2="142" />
          {/* 音符 */}
          <circle cx="228" cy="84" r="6" fill={accent} />
          <line x1="234" y1="84" x2="234" y2="52" stroke={accent} strokeWidth="2.5" />
          <line x1="234" y1="52" x2="254" y2="48" stroke={accent} strokeWidth="3.5" />
          <circle cx="248" cy="78" r="6" fill={accent} />
          <line x1="254" y1="78" x2="254" y2="48" stroke={accent} strokeWidth="2.5" />
        </g>
      );
    case 'workout':
      return (
        <g stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* 哑铃 + 怀表秒表 + 活力脉冲 */}
          <rect x="66" y="76" width="22" height="52" rx="5" fill="#5A4636" />
          <rect x="92" y="84" width="14" height="36" rx="3" fill="#C59449" />
          <rect x="106" y="96" width="108" height="12" fill="#FAF3E0" />
          <rect x="214" y="84" width="14" height="36" rx="3" fill="#C59449" />
          <rect x="232" y="76" width="22" height="52" rx="5" fill="#5A4636" />
          {/* 心跳能量线 */}
          <polyline points="86,52 132,52 144,34 156,64 168,42 180,52 234,52" stroke={accent} strokeWidth="2.6" />
        </g>
      );
    case 'lottery':
      return (
        <g stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* 摇奖彩球 + 幸运号码 + 金币雨 */}
          <circle cx="110" cy="96" r="24" fill="#FAF3E0" />
          <text x="110" y="102" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#9B2C2C" stroke="none">
            08
          </text>
          <circle cx="160" cy="82" r="28" fill="#F2D184" />
          <text x="160" y="89" textAnchor="middle" fontSize="20" fontWeight="bold" fill="#322318" stroke="none">
            49
          </text>
          <circle cx="212" cy="100" r="24" fill="#FAF3E0" />
          <text x="212" y="106" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#2E6B5E" stroke="none">
            18
          </text>
          <path d="M52 136 Q160 116 268 136" stroke={accent} strokeWidth="2" strokeDasharray="6 4" />
        </g>
      );
    case 'fund':
    case 'positive':
      return (
        <g stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* 烫金奖杯/锦旗 + 橄榄枝 + 金币 */}
          <path d="M126 50 L194 50 L186 96 C182 114 138 114 134 96 Z" fill="#E6BE6C" />
          <path d="M126 60 C106 60 106 88 130 88" strokeWidth="2.6" />
          <path d="M194 60 C214 60 214 88 190 88" strokeWidth="2.6" />
          <rect x="150" y="110" width="20" height="20" fill="#C59449" />
          <rect x="130" y="130" width="60" height="14" rx="3" fill="#5A4230" />
          <circle cx="80" cy="116" r="14" fill="#F2D184" />
          <circle cx="240" cy="116" r="14" fill="#F2D184" />
        </g>
      );
    case 'science_park':
      return (
        <g stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* 香港科学园标志性“大金蛋”建筑剪影 */}
          <ellipse cx="160" cy="96" rx="54" ry="38" fill="#F3D689" />
          <path d="M114 96 Q160 72 206 96" stroke={accent} />
          <path d="M122 112 Q160 96 198 112" stroke={accent} />
          <line x1="160" y1="58" x2="160" y2="134" strokeWidth="1.5" />
          <rect x="76" y="134" width="168" height="10" rx="3" fill="#5A4230" />
        </g>
      );
    case 'audit':
      return (
        <g stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* 账本 + 红色火漆印 + 放大镜 */}
          <rect x="82" y="44" width="112" height="102" rx="4" fill="#FAF3E0" />
          <line x1="98" y1="68" x2="176" y2="68" />
          <line x1="98" y1="86" x2="168" y2="86" />
          <line x1="98" y1="104" x2="176" y2="104" />
          <line x1="98" y1="122" x2="146" y2="122" />
          <circle cx="212" cy="98" r="28" fill="#FAF3E0" stroke={accent} strokeWidth="3" />
          <line x1="232" y1="118" x2="254" y2="140" stroke={accent} strokeWidth="5.5" />
          <text x="212" y="104" textAnchor="middle" fontSize="16" fontWeight="bold" fill={accent} stroke="none">
            ?
          </text>
        </g>
      );
    default:
      return (
        <g stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* 维多利亚办公桌：羽毛笔 + 企划书 + 咖啡 + 齿轮 */}
          <rect x="74" y="48" width="120" height="96" rx="5" fill="#FAF3E0" />
          <line x1="92" y1="70" x2="176" y2="70" />
          <line x1="92" y1="88" x2="166" y2="88" />
          <line x1="92" y1="106" x2="174" y2="106" />
          <circle cx="156" cy="124" r="10" fill={accent} />
          {/* 羽毛笔 */}
          <path d="M214 134 L256 46 C242 52 222 72 216 98 Z" fill="#E8D2A6" />
          <line x1="214" y1="134" x2="246" y2="62" stroke={ink} strokeWidth="1.8" />
        </g>
      );
  }
}

export const SketchArtwork: React.FC<SketchArtworkProps> = ({
  src,
  sceneKey,
  title,
  subtitle,
  category,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const canUseRaster = Boolean(src && AVAILABLE_RASTER_ART.has(src) && !imgFailed);

  if (canUseRaster && src) {
    return (
      <div
        className={`relative overflow-hidden rounded-xl border-2 border-[#322318] bg-[#F2E5C9] shadow-[3px_3px_0px_#322318] ${className}`}
      >
        <img
          src={src}
          alt={title}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-center"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            boxShadow: 'inset 0 0 24px rgba(50,35,24,0.35)',
          }}
        />
        {subtitle && (
          <div className="absolute bottom-2 left-2 rounded-full border border-[#C59449] bg-[#322318]/85 px-2.5 py-0.5 text-[10px] font-bold text-[#FAF3E0] backdrop-blur-xs">
            {subtitle}
          </div>
        )}
      </div>
    );
  }

  const motif = pickMotif(sceneKey, category);
  const palette = MOTIF_PALETTE[motif];

  return (
    <div
      className={`relative overflow-hidden rounded-xl border-2 border-[#322318] bg-[#F6ECD6] shadow-[3px_3px_0px_#322318] ${className}`}
    >
      <svg
        viewBox="0 0 320 180"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern
            id={`hatch-${sceneKey}`}
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(35)"
          >
            <line x1="0" y1="0" x2="0" y2="8" stroke="#322318" strokeOpacity="0.06" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="320" height="180" fill={palette.wash} />
        <rect width="320" height="180" fill={`url(#hatch-${sceneKey})`} />

        {/* 维多利亚内嵌双层细框与四角卷草点缀 */}
        <rect
          x="8"
          y="8"
          width="304"
          height="164"
          rx="8"
          fill="none"
          stroke="#322318"
          strokeOpacity="0.35"
          strokeWidth="1.2"
        />
        <rect
          x="13"
          y="13"
          width="294"
          height="154"
          rx="5"
          fill="none"
          stroke="#C59449"
          strokeOpacity="0.65"
          strokeWidth="1"
          strokeDasharray="4 3"
        />

        {/* 核心手绘插画主题 */}
        {renderMotifIllustration(motif, palette.accent)}

        {/* 右上角复古手账印记 */}
        <g transform="translate(216, 18)">
          <rect
            x="0"
            y="0"
            width="84"
            height="18"
            rx="9"
            fill="#FAF3E0"
            stroke={palette.accent}
            strokeWidth="1.2"
          />
          <text
            x="42"
            y="12"
            textAnchor="middle"
            fontSize="8"
            fontWeight="bold"
            fill={palette.accent}
          >
            {palette.stamp.split(' · ')[0]}
          </text>
        </g>
      </svg>

      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-2">
        <span className="truncate rounded-full border border-[#C59449] bg-[#322318]/85 px-2.5 py-0.5 text-[10px] font-bold text-[#FAF3E0]">
          {subtitle ?? palette.stamp}
        </span>
      </div>
    </div>
  );
};
