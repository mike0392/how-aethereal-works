import { useState } from 'react';
import {
  AlertOctagon,
  ArrowRight,
  BatteryCharging,
  Coffee,
  Flame,
  HandCoins,
  Megaphone,
  Search,
  Utensils,
} from 'lucide-react';
import type { GameAction } from '../engine/gameReducer';
import type { ExecActionId, GameState } from '../types/game';
import { ComicStamp } from './ComicVisuals';

interface ExecActionPhaseProps {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

export function ExecActionPhase({ state, dispatch }: ExecActionPhaseProps) {
  const {
    metrics,
    activeProjects,
    execActionsUsed,
    execActionLogs,
    bossHospitalizedThisTurn,
    bossHospitalizedNextTurn,
  } = state;

  const rescueCandidates = activeProjects.filter((p) => p.category !== 'OUTSOURCING');
  const [selectedRescueId, setSelectedRescueId] = useState<string>(
    rescueCandidates[0]?.id ?? '',
  );

  const effectiveRescueId = rescueCandidates.some((p) => p.id === selectedRescueId)
    ? selectedRescueId
    : (rescueCandidates[0]?.id ?? '');

  const actionsLeft = Math.max(0, 2 - execActionsUsed.length);

  const canRun = (id: ExecActionId, hpCost: number, cashCost = 0) => {
    if (bossHospitalizedThisTurn) return false;
    if (actionsLeft <= 0) return false;
    if (execActionsUsed.includes(id)) return false;
    if (id !== 'REST_RECOVER' && metrics.bossHp <= 0) return false;
    if (id === 'FIREFIGHT' && !effectiveRescueId) return false;
    if (metrics.cash < cashCost) return false;
    // 允许刚好透支到 <=0（触发过劳送医），但若本来就 <=0 不能再执行耗 HP 行动
    void hpCost;
    return true;
  };

  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <div className="comic-box rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-zinc-900 pb-3">
          <div>
            <h1 className="font-octo-serif text-lg font-black tracking-wide sm:text-xl">
              ⚡ 阶段 5：管理层自由事项（老板精力行动）
            </h1>
            <p className="mt-0.5 text-xs font-bold text-zinc-500">
              每回合可执行最多 <strong>2 项不同行动</strong>（或直接结束本月）。若老板 HP 降至 ≤ 0 将触发【过劳送医】！
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="comic-box-sm flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-black">
              <BatteryCharging className="h-4 w-4 text-emerald-700" />
              <span>老板当前精力：{metrics.bossHp} / 100 HP</span>
            </div>
            {!bossHospitalizedThisTurn && (
              <span className="rounded border-2 border-zinc-900 bg-amber-200 px-2.5 py-1.5 text-xs font-black">
                剩余行动次数：{actionsLeft} / 2
              </span>
            )}
          </div>
        </div>

        {/* Hospitalized Scene */}
        {bossHospitalizedThisTurn ? (
          <div className="mt-5 rounded-xl border-2 border-zinc-900 bg-rose-50 p-6 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-zinc-900 bg-white text-2xl">
              🏥
            </div>
            <ComicStamp text="过劳住院中" tone="red" size="lg" animate />
            <h2 className="mt-3 text-lg font-black text-rose-950">
              医生强行没收了你的手机与电脑！
            </h2>
            <p className="mx-auto mt-1 max-w-lg text-xs font-bold text-zinc-700">
              由于上回合精力透支见底，本月强制跳过全部管理层自由事项（考核已扣 8 分，精力已恢复至{' '}
              {metrics.bossHp} HP）。请直接点击下方按钮结束本月并生成月结！
            </p>
          </div>
        ) : (
          <>
            {bossHospitalizedNextTurn && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border-2 border-zinc-900 bg-red-100 px-3 py-2 text-xs font-black text-red-900">
                <AlertOctagon className="h-4 w-4 shrink-0" />
                🚑 警告：老板 HP 已跌至 0，下回合将触发【过劳送医】强制跳过自由事项并扣考核分 -8！现在可以执行【闭关休息】或直接结束本月。
              </div>
            )}

            {/* 5 Action Cards */}
            <div className="mt-4 grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
              {/* 1. Firefight */}
              <div className="comic-box-sm flex flex-col justify-between rounded-xl bg-rose-50 p-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-sm font-black text-rose-950">
                      <Flame className="h-4 w-4 text-rose-600" />
                      1. 亲自下场救火
                    </span>
                    <span className="rounded border border-zinc-900 bg-rose-200 px-1.5 py-0.5 text-[10px] font-black text-rose-950">
                      -40 HP
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-zinc-700">
                    老板亲自通宵写方案、改代码、盯现场：指定一个非外包在建项目进度立刻{' '}
                    <strong>+25%</strong>，即使缺硬门槛岗位也能强行推进！
                  </p>

                  {rescueCandidates.length > 0 ? (
                    <div className="mt-2.5">
                      <label className="text-[10px] font-black text-zinc-600">
                        选择救火目标项目：
                      </label>
                      <select
                        value={effectiveRescueId}
                        onChange={(e) => setSelectedRescueId(e.target.value)}
                        className="mt-1 w-full rounded border-2 border-zinc-900 bg-white px-2 py-1 text-xs font-bold text-zinc-900"
                      >
                        {rescueCandidates.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}（当前 {p.progress}%）
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="mt-2 rounded bg-white/80 p-1.5 text-[11px] font-bold text-zinc-500">
                      当前没有可救火的非外包在建项目
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!canRun('FIREFIGHT', 40)}
                  onClick={() =>
                    dispatch({
                      type: 'RUN_EXEC_ACTION',
                      actionId: 'FIREFIGHT',
                      targetProjectId: effectiveRescueId,
                    })
                  }
                  className="comic-btn mt-3 w-full rounded-lg bg-rose-500 py-2 text-xs font-black text-white hover:bg-rose-600"
                >
                  {execActionsUsed.includes('FIREFIGHT')
                    ? '本月已执行'
                    : '卷起袖子通宵救火 (-40 HP)'}
                </button>
              </div>

              {/* 2. Headhunt */}
              <div className="comic-box-sm flex flex-col justify-between rounded-xl bg-amber-50 p-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-sm font-black text-amber-950">
                      <Search className="h-4 w-4 text-amber-700" />
                      2. 市场寻才挖角
                    </span>
                    <span className="rounded border border-zinc-900 bg-amber-200 px-1.5 py-0.5 text-[10px] font-black text-amber-950">
                      -15 HP
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-zinc-700">
                    亲自约业内大牛喝手冲咖啡挖人。下回合【人事抽卡】牌数 <strong>+1 张（共3张）</strong>，
                    且大幅提高 <strong>高阶骨干 / SEC / FDE 金卡</strong> 出现概率！
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!canRun('HEADHUNT', 15)}
                  onClick={() =>
                    dispatch({ type: 'RUN_EXEC_ACTION', actionId: 'HEADHUNT' })
                  }
                  className="comic-btn mt-3 w-full rounded-lg bg-amber-300 py-2 text-xs font-black text-zinc-950 hover:bg-amber-400"
                >
                  {execActionsUsed.includes('HEADHUNT')
                    ? '本月已执行'
                    : '亲自喝咖啡挖大牛 (-15 HP)'}
                </button>
              </div>

              {/* 3. Dine Vendor */}
              <div className="comic-box-sm flex flex-col justify-between rounded-xl bg-orange-50 p-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-sm font-black text-orange-950">
                      <Utensils className="h-4 w-4 text-orange-600" />
                      3. 请供应商吃饭
                    </span>
                    <span className="rounded border border-zinc-900 bg-orange-200 px-1.5 py-0.5 text-[10px] font-black text-orange-950">
                      -25 HP · -4万
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-zinc-700">
                    维系生态伙伴客情：立刻获得 1 张 <strong>【供应商友情折扣券】</strong>，并大幅降低下回合“伙伴梦游”概率。
                  </p>
                  <p className="mt-1 text-[10px] font-bold text-rose-700">
                    ⚠️ 20% 概率因招待费发票不规范增加 1 条低危审计隐患
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!canRun('DINE_VENDOR', 25, 4)}
                  onClick={() =>
                    dispatch({ type: 'RUN_EXEC_ACTION', actionId: 'DINE_VENDOR' })
                  }
                  className="comic-btn mt-3 w-full rounded-lg bg-orange-400 py-2 text-xs font-black text-zinc-950 hover:bg-orange-500"
                >
                  {execActionsUsed.includes('DINE_VENDOR')
                    ? '本月已执行'
                    : metrics.cash < 4
                      ? '现金不足 4万'
                      : '组局攒人情拿折扣券'}
                </button>
              </div>

              {/* 4. Beg Funds */}
              <div className="comic-box-sm flex flex-col justify-between rounded-xl bg-cyan-50 p-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-sm font-black text-cyan-950">
                      <HandCoins className="h-4 w-4 text-cyan-700" />
                      4. 出去化缘救急
                    </span>
                    <span className="rounded border border-zinc-900 bg-cyan-200 px-1.5 py-0.5 text-[10px] font-black text-cyan-950">
                      -15 HP
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-zinc-700">
                    找集团兄弟单位凑零花钱、申请小额科创补贴或接咨询私活。立刻随机入账{' '}
                    <strong>+8万 ~ +18万 现金</strong>（消耗 -2 口碑或 -3 考核分）。
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!canRun('BEG_FUNDS', 15)}
                  onClick={() =>
                    dispatch({ type: 'RUN_EXEC_ACTION', actionId: 'BEG_FUNDS' })
                  }
                  className="comic-btn mt-3 w-full rounded-lg bg-cyan-400 py-2 text-xs font-black text-zinc-950 hover:bg-cyan-500"
                >
                  {execActionsUsed.includes('BEG_FUNDS')
                    ? '本月已执行'
                    : '厚着脸皮出去化缘 (-15 HP)'}
                </button>
              </div>

              {/* 5. PR Promotion */}
              <div className="comic-box-sm flex flex-col justify-between rounded-xl bg-violet-50 p-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-sm font-black text-violet-950">
                      <Megaphone className="h-4 w-4 text-violet-700" />
                      5. 投身活动 · 企业宣传
                    </span>
                    <span className="rounded border border-zinc-900 bg-violet-200 px-1.5 py-0.5 text-[10px] font-black text-violet-950">
                      -20 HP
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-zinc-700">
                    亲自出席行业峰会演讲、技术开放日与媒体专访，免费为公司打响招牌。立刻小幅提升市场口碑{' '}
                    <strong>+2 ~ +5 点</strong>！
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!canRun('PR_PROMOTION', 20)}
                  onClick={() =>
                    dispatch({ type: 'RUN_EXEC_ACTION', actionId: 'PR_PROMOTION' })
                  }
                  className="comic-btn mt-3 w-full rounded-lg bg-violet-400 py-2 text-xs font-black text-zinc-950 hover:bg-violet-500"
                >
                  {execActionsUsed.includes('PR_PROMOTION')
                    ? '本月已宣传'
                    : '登台布道宣传 (+2~5 口碑, -20 HP)'}
                </button>
              </div>

              {/* 6. Rest & Recover */}
              <div className="comic-box-sm flex flex-col justify-between rounded-xl bg-emerald-50 p-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-sm font-black text-emerald-950">
                      <Coffee className="h-4 w-4 text-emerald-700" />
                      6. 闭关休息 / 摸鱼回血
                    </span>
                    <span className="rounded border border-zinc-900 bg-emerald-200 px-1.5 py-0.5 text-[10px] font-black text-emerald-950">
                      0 HP · 回血 +45
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-zinc-700">
                    彻底关掉工作群通知，去山庄泡温泉或宅家睡大觉。立刻恢复{' '}
                    <strong>+45 HP</strong>（不超过上限 100），顺便恢复全员团队士气{' '}
                    <strong>+3</strong>（老板不在公司，大家都很开心！）。
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!canRun('REST_RECOVER', 0)}
                  onClick={() =>
                    dispatch({ type: 'RUN_EXEC_ACTION', actionId: 'REST_RECOVER' })
                  }
                  className="comic-btn mt-3 w-full rounded-lg bg-emerald-400 py-2 text-xs font-black text-zinc-950 hover:bg-emerald-500"
                >
                  {execActionsUsed.includes('REST_RECOVER')
                    ? '本月已回血'
                    : '立刻闭关回血 (+45 HP, 士气+3)'}
                </button>
              </div>
            </div>
          </>
        )}

        {/* Executed Action Logs */}
        {execActionLogs.length > 0 && (
          <div className="mt-5 space-y-2">
            <div className="text-xs font-black text-zinc-600">本月老板行动战报：</div>
            {execActionLogs.map((log, i) => (
              <div
                key={`${log.actionId}-${i}`}
                className="animate-pop-in comic-box-sm flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#FAF6EE] px-3.5 py-2.5"
              >
                <div>
                  <span className="text-xs font-black text-zinc-950">
                    【{log.title}】
                  </span>
                  <span className="ml-1.5 text-xs font-medium text-zinc-700">
                    {log.summary}
                  </span>
                </div>
                <ComicStamp
                  text={log.stampText}
                  tone={log.stampTone}
                  size="sm"
                  animate
                />
              </div>
            ))}
          </div>
        )}

        {/* End Month CTA */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-zinc-900 pt-4">
          <span className="text-xs font-bold text-zinc-500">
            点击结束本月后，将进入第 {state.turn} 月的 30 天逐日运营滚动结算
            {state.turn % 3 === 0 ? '（含季度/年度审计清算！）' : '。'}
          </span>
          <button
            type="button"
            onClick={() => dispatch({ type: 'END_MONTH' })}
            className="comic-btn flex items-center gap-2 rounded-lg bg-zinc-900 px-6 py-3 text-base font-black text-amber-300 hover:bg-zinc-800"
          >
            结束第 {state.turn} 月，生成 30 天月结
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
