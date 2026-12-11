import { Award, Newspaper, RotateCcw, Skull, TrendingUp } from 'lucide-react';
import type { EndingType, GameState } from '../types/game';
import { ComicStamp } from './ComicVisuals';

interface EndingModalProps {
  state: GameState;
  onRestart: () => void;
}

const ENDING_META: Record<
  EndingType,
  {
    isVictory: boolean;
    headline: string;
    subhead: string;
    stampText: string;
    stampTone: 'red' | 'green' | 'amber';
  }
> = {
  BANKRUPT: {
    isVictory: false,
    headline: '突发快讯：知名 IT 子公司现金流彻底枯竭，宣告破产清算！',
    subhead: '“项目回款永远在路上，发薪日却从未迟到。”',
    stampText: '破产清算',
    stampTone: 'red',
  },
  KPI_DISMISSED: {
    isVictory: false,
    headline: '集团人事任免通报：年度考核未达标，子公司负责人就地免职！',
    subhead: '“光活下来不够，年底那张考核打分表才是生死状。”',
    stampText: '考核免职',
    stampTone: 'red',
  },
  AUDIT_MELTDOWN: {
    isVictory: false,
    headline: '特大号外：审计合规值跌破熔断红线，专案组连夜进驻接管！',
    subhead: '“所有曾经偷过的懒和补过的假截图，审计都会替你记着。”',
    stampText: '审计熔断',
    stampTone: 'red',
  },
  VICTORY_UNICORN: {
    isVictory: true,
    headline: '行业传奇：《何以美好》两年逆风翻盘，加冕科技标杆独角兽！',
    subhead: '“顶住内审高压，熬死梦游友商，利润、口碑、考核全面登顶！”',
    stampText: '独角兽传奇',
    stampTone: 'green',
  },
  VICTORY_STEADY: {
    isVictory: true,
    headline: '年度喜报：《何以美好》两年稳健收官，荣升集团核心柱石！',
    subhead: '“一手紧抓合规红线，一手死守项目交付，堪称职场经营教科书。”',
    stampText: '集团柱石',
    stampTone: 'green',
  },
  VICTORY_SURVIVOR: {
    isVictory: true,
    headline: '奇迹生还：历经 24 个月腥风血雨，《何以美好》硬生生活下来了！',
    subhead: '“虽几度濒临破产与过劳送医，但你终究带着团队熬完了全部两个财年！”',
    stampText: '夹缝生还',
    stampTone: 'amber',
  },
};

export function EndingModal({ state, onRestart }: EndingModalProps) {
  if (!state.ending) return null;

  const meta = ENDING_META[state.ending];
  const { metrics, stats, history } = state;
  const maxAbsCash = Math.max(
    100,
    ...history.map((h) => Math.abs(h.cash)),
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 p-4 backdrop-blur-xs">
      <div className="comic-box animate-pop-in max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-[#F8F3E8] p-5 sm:p-7">
        {/* Newspaper Masthead */}
        <div className="border-y-4 border-double border-zinc-900 py-3 text-center">
          <div className="flex items-center justify-center gap-2 text-xs font-black tracking-[0.25em] text-zinc-600">
            <Newspaper className="h-4 w-4" />
            THE AETHEREAL CHRONICLE · 职场经营结算特刊
          </div>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-zinc-950 sm:text-3xl">
            《何以美好》终局号外
          </h1>
          <div className="mt-1 flex items-center justify-center gap-4 text-[11px] font-bold text-zinc-600">
            <span>
              存活周期：第 {Math.min(state.turn - 1, state.maxTurns)} / {state.maxTurns} 个月
            </span>
            <span>·</span>
            <span>最终在职团队：{state.staff.length} 人</span>
            <span>·</span>
            <span>剩余未闭环隐患：{state.auditRisks.length} 条</span>
          </div>
        </div>

        {/* Headline + Big Rubber Stamp */}
        <div className="mt-5 flex flex-col items-start justify-between gap-4 border-b-2 border-zinc-900 pb-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              {meta.isVictory ? (
                <Award className="h-6 w-6 shrink-0 text-emerald-700" />
              ) : (
                <Skull className="h-6 w-6 shrink-0 text-red-700" />
              )}
              <h2 className="text-lg font-black leading-snug text-zinc-950 sm:text-xl">
                {meta.headline}
              </h2>
            </div>
            <p className="mt-1.5 text-sm font-bold italic text-zinc-600">
              {meta.subhead}
            </p>
            {state.endingReason && (
              <p className="mt-2 rounded-lg border-2 border-zinc-900 bg-white p-3 text-xs font-bold text-zinc-800">
                {state.endingReason}
              </p>
            )}
          </div>
          <ComicStamp
            text={meta.stampText}
            tone={meta.stampTone}
            size="lg"
            animate
            className="shrink-0"
          />
        </div>

        {/* Final Metrics & Career Scorecard */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <StatTile label="最终账面现金" value={`${metrics.cash} 万`} />
          <StatTile label="最终内部考核" value={`${metrics.kpi} / 100`} />
          <StatTile label="最终审计合规" value={`${metrics.compliance} / 100`} />
          <StatTile label="最终市场口碑" value={`${metrics.reputation} / 100`} />
          <StatTile
            label="自研 / 外包管理交付"
            value={`${stats.inHouseCompleted} / ${stats.outsourcedMgmtCompleted} 个`}
          />
          <StatTile
            label="大单累计逾期罚款"
            value={`-${stats.totalOverdueFines} 万`}
          />
          <StatTile
            label="培养 SSR FDE"
            value={`${stats.fdeCultivatedCount} 人`}
          />
          <StatTile label="累计总营收" value={`+${stats.totalRevenue} 万`} />
          <StatTile label="累计总支出" value={`-${stats.totalExpense} 万`} />
          <StatTile
            label="历经审计 / 爆雷"
            value={`${stats.auditsSurvived} 次 / ${stats.risksExploded} 雷`}
          />
        </div>

        {/* Simple Cash History Mini Bar Chart */}
        {history.length > 1 && (
          <div className="comic-box-sm mt-4 rounded-lg bg-white p-3.5">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-black text-zinc-800">
              <TrendingUp className="h-4 w-4 text-emerald-700" />
              全周期现金流走势（按月）
            </div>
            <div className="flex h-20 items-end gap-1 overflow-x-auto pt-2">
              {history.map((pt) => {
                const heightPct = Math.max(
                  8,
                  Math.round((Math.abs(pt.cash) / maxAbsCash) * 100),
                );
                return (
                  <div
                    key={pt.turn}
                    className="group relative flex min-w-[10px] flex-1 flex-col items-center justify-end h-full"
                    title={`M${pt.turn}: 现金 ${pt.cash}万 | KPI ${pt.kpi} | 合规 ${pt.compliance}`}
                  >
                    <div
                      className={`w-full rounded-t border border-zinc-900 ${
                        pt.cash < 0 ? 'bg-red-500' : 'bg-emerald-400'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="mt-1 flex justify-between text-[10px] font-bold text-zinc-500">
              <span>开局 M0</span>
              <span>悬停柱体查看各月现金/KPI/合规</span>
              <span>终局 M{history[history.length - 1].turn}</span>
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={onRestart}
            className="comic-btn flex items-center gap-2 rounded-lg bg-amber-300 px-7 py-3 text-base font-black text-zinc-950 hover:bg-amber-400"
          >
            <RotateCcw className="h-5 w-5" />
            撕掉这份报纸，重开一局！
          </button>
        </div>
      </div>
    </div>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="comic-box-sm rounded-lg bg-white p-2.5 text-center">
      <div className="text-[11px] font-bold text-zinc-500">{label}</div>
      <div className="mt-0.5 text-base font-black text-zinc-950 tabular-nums">
        {value}
      </div>
    </div>
  );
}
