import { useEffect, useReducer, useRef, useState } from 'react';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { AchievementPopupModal } from './components/AchievementPopupModal';
import { EndingGalleryModal } from './components/EndingGalleryModal';
import { EndingModal } from './components/EndingModal';
import { EventPhase } from './components/EventPhase';
import { ExecActionPhase } from './components/ExecActionPhase';
import { GameGuideModal } from './components/GameGuideModal';
import { HrPhase } from './components/HrPhase';
import { LeaderboardModal } from './components/LeaderboardModal';
import { ProjectPhase } from './components/ProjectPhase';
import { SettlementPhase } from './components/SettlementPhase';
import { TechTreeModal } from './components/TechTreeModal';
import { TitleScreen } from './components/TitleScreen';
import { TopHud } from './components/TopHud';
import {
  ALL_ACHIEVEMENTS,
  clearAchievementStore,
  countUnlockedAchievements,
  findNewlyEarnedAchievements,
  loadAchievementStore,
  unlockAchievementRecord,
  type AchievementDef,
  type AchievementId,
  type AchievementStore,
} from './data/achievements';
import {
  ALL_ENDING_GALLERY_ENTRIES,
  clearEndingGallery,
  countUnlockedEndings,
  loadEndingGallery,
  recordUnlockedEnding,
  type EndingGalleryStore,
} from './data/endingGallery';
import {
  audioEngine,
  selectMoodForState,
  type AudioPrefs,
  type BgmMood,
} from './engine/audioEngine';
import {
  createInitialGameState,
  gameReducer,
  loadGameState,
  saveGameState,
} from './engine/gameReducer';
import type { LeaderboardMode } from './engine/leaderboardApi';

function initGameState() {
  return loadGameState() ?? createInitialGameState();
}

export function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, initGameState);
  const [showTitle, setShowTitle] = useState(true);
  const [openModeSelectOnTitle, setOpenModeSelectOnTitle] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [leaderboardMode, setLeaderboardMode] =
    useState<LeaderboardMode>('NORMAL');
  const [leaderboardHighlightId, setLeaderboardHighlightId] = useState<
    number | null
  >(null);
  const [galleryStore, setGalleryStore] = useState<EndingGalleryStore>(() =>
    loadEndingGallery(),
  );
  const [achievementStore, setAchievementStore] = useState<AchievementStore>(
    () => loadAchievementStore(),
  );
  const [achievementQueue, setAchievementQueue] = useState<AchievementDef[]>(
    [],
  );
  const [isNewlyUnlockedEnding, setIsNewlyUnlockedEnding] = useState(false);
  const [newlyUnlockedCount, setNewlyUnlockedCount] = useState(0);
  const lastRecordedEndingSigRef = useRef<string | null>(null);
  const [techTreeOpen, setTechTreeOpen] = useState(false);
  const [ackedYearEndTurn, setAckedYearEndTurn] = useState<number | null>(null);
  const [audioPrefs, setAudioPrefs] = useState<AudioPrefs>(() =>
    audioEngine.getPrefs(),
  );
  const [currentMood, setCurrentMood] = useState<BgmMood>(() =>
    audioEngine.getCurrentMood(),
  );

  useEffect(() => {
    saveGameState(state);
  }, [state]);

  // 开启新局回到第 1 回合时重置年终预警已读标记，确保第二局第 12/24 月仍正常弹出提醒
  useEffect(() => {
    if (state.turn === 1) {
      setAckedYearEndTurn(null);
    }
  }, [state.turn]);

  // 结局真正揭晓时自动永久收录至本地【结局图鉴收集册】
  const isEndingRevealed =
    Boolean(state.ending) &&
    !(
      state.endingDeferredUntilReportAck &&
      state.phase === 'SETTLEMENT' &&
      Boolean(state.pendingReport)
    );

  useEffect(() => {
    if (!isEndingRevealed || !state.ending) {
      if (!state.ending) {
        lastRecordedEndingSigRef.current = null;
        setIsNewlyUnlockedEnding(false);
        setNewlyUnlockedCount(0);
      }
      return;
    }
    const sig = `${state.ending}_${state.turn}_${state.stats.completedProjects}_${state.metrics.cash}`;
    if (lastRecordedEndingSigRef.current === sig) return;
    lastRecordedEndingSigRef.current = sig;
    const { store, isNewlyUnlocked, newlyUnlockedTypes } =
      recordUnlockedEnding(state);
    setGalleryStore(store);
    setIsNewlyUnlockedEnding(isNewlyUnlocked);
    setNewlyUnlockedCount(newlyUnlockedTypes.length);
  }, [
    isEndingRevealed,
    state.ending,
    state.turn,
    state.stats.completedProjects,
    state.metrics.cash,
    state,
  ]);

  const unlockedEndingCount = countUnlockedEndings(galleryStore);
  const totalEndingCount = ALL_ENDING_GALLERY_ENTRIES.length;
  const unlockedAchievementCount = countUnlockedAchievements(achievementStore);
  const totalAchievementCount = ALL_ACHIEVEMENTS.length;

  // 实时监测全部 29 项成就触发条件（严格去重：已收录或已在待确认队列中的绝不重复弹出）
  useEffect(() => {
    if (showTitle) return;
    const queuedIds = new Set<AchievementId>(
      achievementQueue.map((a) => a.id),
    );
    const newlyEarned = findNewlyEarnedAchievements(
      state,
      achievementStore,
      queuedIds,
      isEndingRevealed,
    );
    if (newlyEarned.length > 0) {
      setAchievementQueue((prev) => {
        const existing = new Set<AchievementId>(prev.map((a) => a.id));
        const uniqueAdditions = newlyEarned.filter(
          (a) => !existing.has(a.id) && !achievementStore[a.id],
        );
        return uniqueAdditions.length > 0 ? [...prev, ...uniqueAdditions] : prev;
      });
    }
  }, [state, achievementStore, achievementQueue, isEndingRevealed, showTitle]);

  const handleConfirmAchievement = (achievementId: AchievementId) => {
    setAchievementStore((prev) =>
      unlockAchievementRecord(prev, achievementId, state),
    );
    setAchievementQueue((prev) => prev.filter((a) => a.id !== achievementId));
  };

  // 订阅音频设置与情景变化
  useEffect(() => {
    return audioEngine.subscribe(() => {
      setAudioPrefs(audioEngine.getPrefs());
      setCurrentMood(audioEngine.getCurrentMood());
    });
  }, []);

  // 根据当前经营状态自动切换 6 首 BGM 情景
  useEffect(() => {
    const mood = showTitle ? 'ELEGANT_1' : selectMoodForState(state);
    audioEngine.setMood(mood);
  }, [
    showTitle,
    state.metrics.cash,
    state.metrics.compliance,
    state.metrics.kpi,
    state.metrics.morale,
    state.negativeCashStreak,
    state.auditRisks.length,
    state.companyScaleTier,
    state.ending,
    state.turn,
  ]);

  // 首次点击任意处解锁 Web Audio 上下文
  useEffect(() => {
    const unlock = () => {
      audioEngine.unlockAndStart();
      window.removeEventListener('pointerdown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  const hasSavedProgress =
    state.turn > 1 ||
    state.phase !== 'SETTLEMENT' ||
    state.stats.completedProjects > 0 ||
    state.stats.hiredCount > 0;

  const handleToggleBgm = () => {
    audioEngine.unlockAndStart();
    audioEngine.setBgmEnabled(!audioPrefs.bgmEnabled);
  };

  const handleToggleSfx = () => {
    audioEngine.unlockAndStart();
    audioEngine.setSfxEnabled(!audioPrefs.sfxEnabled);
  };

  const showYearEndWarning =
    !showTitle &&
    !state.ending &&
    (state.turn === 12 || state.turn === 24) &&
    ackedYearEndTurn !== state.turn;

  if (showTitle) {
    return (
      <>
        <TitleScreen
          savedState={state}
          hasProgress={hasSavedProgress}
          onContinue={(companyName) => {
            audioEngine.unlockAndStart();
            audioEngine.playSfx('click');
            if (companyName !== state.companyName) {
              dispatch({ type: 'SET_COMPANY_NAME', companyName });
            }
            setShowTitle(false);
          }}
          onStartNew={(companyName, gameMode, selectedTechBranch) => {
            audioEngine.unlockAndStart();
            audioEngine.playSfx('flip');
            dispatch({
              type: 'RESET_GAME',
              companyName,
              gameMode,
              selectedTechBranch,
            });
            setShowTitle(false);
          }}
          onOpenGuide={() => {
            audioEngine.unlockAndStart();
            audioEngine.playSfx('tab');
            setGuideOpen(true);
          }}
          onOpenGallery={() => {
            audioEngine.unlockAndStart();
            audioEngine.playSfx('tab');
            setGalleryOpen(true);
          }}
          onOpenLeaderboard={() => {
            audioEngine.unlockAndStart();
            audioEngine.playSfx('tab');
            setLeaderboardMode('NORMAL');
            setLeaderboardHighlightId(null);
            setLeaderboardOpen(true);
          }}
          autoOpenModeSelect={openModeSelectOnTitle}
          onModeSelectConsumed={() => setOpenModeSelectOnTitle(false)}
          unlockedEndingCount={unlockedEndingCount}
          totalEndingCount={totalEndingCount}
          unlockedAchievementCount={unlockedAchievementCount}
          totalAchievementCount={totalAchievementCount}
          audioPrefs={audioPrefs}
          onToggleBgm={handleToggleBgm}
          onToggleSfx={handleToggleSfx}
        />
        <GameGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
        <EndingGalleryModal
          open={galleryOpen}
          onClose={() => setGalleryOpen(false)}
          galleryStore={galleryStore}
          onResetGallery={() => setGalleryStore(clearEndingGallery())}
          achievementStore={achievementStore}
          onResetAchievements={() => {
            setAchievementQueue([]);
            setAchievementStore(clearAchievementStore());
          }}
        />
        <LeaderboardModal
          open={leaderboardOpen}
          onClose={() => setLeaderboardOpen(false)}
          initialMode={leaderboardMode}
          highlightEntryId={leaderboardHighlightId}
        />
      </>
    );
  }

  return (
    <div className="victorian-watermark min-h-screen pb-14 text-[#322318]">
      <TopHud
        state={state}
        dispatch={dispatch}
        onBackToTitle={() => {
          audioEngine.playSfx('click');
          setShowTitle(true);
        }}
        onOpenGuide={() => {
          audioEngine.playSfx('tab');
          setGuideOpen(true);
        }}
        onOpenTechTree={() => {
          audioEngine.playSfx('tab');
          setTechTreeOpen(true);
        }}
        audioPrefs={audioPrefs}
        currentMood={currentMood}
        onToggleBgm={handleToggleBgm}
        onToggleSfx={handleToggleSfx}
      />

      <main className="mx-auto max-w-7xl px-3 pt-5 sm:px-5">
        {state.phase === 'SETTLEMENT' && (
          <SettlementPhase state={state} dispatch={dispatch} />
        )}
        {state.phase === 'TALENT' && state.gameMode === 'TALENT' && (
          <TechTreeModal
            open
            inlinePhase
            onClose={() => {}}
            onConfirmPhase={() => dispatch({ type: 'FINISH_TALENT_PHASE' })}
            state={state}
            dispatch={dispatch}
          />
        )}
        {state.phase === 'HR' && <HrPhase state={state} dispatch={dispatch} />}
        {state.phase === 'PROJECTS' && (
          <ProjectPhase state={state} dispatch={dispatch} />
        )}
        {state.phase === 'EVENT' && (
          <EventPhase state={state} dispatch={dispatch} />
        )}
        {state.phase === 'EXEC_ACTION' && (
          <ExecActionPhase state={state} dispatch={dispatch} />
        )}
      </main>

      <GameGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
      {state.gameMode === 'TALENT' && (
        <TechTreeModal
          open={techTreeOpen}
          onClose={() => setTechTreeOpen(false)}
          state={state}
          dispatch={dispatch}
        />
      )}
      <EndingModal
        state={state}
        dispatch={dispatch}
        isNewlyUnlocked={isNewlyUnlockedEnding}
        newlyUnlockedCount={newlyUnlockedCount}
        unlockedEndingCount={unlockedEndingCount}
        totalEndingCount={totalEndingCount}
        onOpenGallery={() => setGalleryOpen(true)}
        onOpenLeaderboard={(mode, highlightId) => {
          setLeaderboardMode(mode);
          setLeaderboardHighlightId(highlightId ?? null);
          setLeaderboardOpen(true);
        }}
        onRequestNewGame={() => {
          setOpenModeSelectOnTitle(true);
          setShowTitle(true);
        }}
      />
      <EndingGalleryModal
        open={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        galleryStore={galleryStore}
        onResetGallery={() => setGalleryStore(clearEndingGallery())}
        achievementStore={achievementStore}
        onResetAchievements={() => {
          setAchievementQueue([]);
          setAchievementStore(clearAchievementStore());
        }}
      />
      <LeaderboardModal
        open={leaderboardOpen}
        onClose={() => setLeaderboardOpen(false)}
        initialMode={leaderboardMode}
        highlightEntryId={leaderboardHighlightId}
      />
      <AchievementPopupModal
        achievement={achievementQueue[0] ?? null}
        remainingInQueue={Math.max(0, achievementQueue.length - 1)}
        unlockedCountAfter={Math.min(
          totalAchievementCount,
          unlockedAchievementCount + 1,
        )}
        totalCount={totalAchievementCount}
        onConfirm={handleConfirmAchievement}
      />

      {/* 第 12 个月 / 第 24 个月来临时：年终考核提醒弹窗事件 */}
      {showYearEndWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A110A]/78 p-4 backdrop-blur-xs">
          <div className="storybook-panel animate-pop-in w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between border-b-2 border-[#322318] bg-[#8C1D18] px-5 py-3.5 text-[#FAF3E0]">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-amber-300" />
                <h2 className="font-storybook text-base font-black sm:text-lg">
                  📢 第 {state.turn} 个月来临 · 年终考核终极预警！
                </h2>
              </div>
              <span className="rounded-full border border-amber-300 bg-[#322318] px-2.5 py-0.5 text-[10px] font-black text-amber-200">
                FY{Math.ceil(state.turn / 12)} 岁末大考
              </span>
            </div>
            <div className="space-y-4 bg-[#FAF3E0] p-5">
              <p className="text-sm font-bold leading-relaxed text-[#322318]">
                本月（第 <strong className="text-[#9B2C2C]">{state.turn}</strong> 月）结束后，集团董事会将立刻开展{' '}
                <strong>第 {Math.ceil(state.turn / 12)} 财年年终考核清算</strong>！届时公司内部考核分必须达到{' '}
                <strong className="text-[#9B2C2C]">60 分以上</strong>，否则将被认定考核不达标、当场就地免职！
              </p>

              <div className="flex items-center justify-between rounded-2xl border-2 border-[#322318] bg-[#F5EAD2] px-4 py-3">
                <div>
                  <div className="text-xs font-bold text-[#664F3B]">当前内部考核分</div>
                  <div
                    className={`mt-0.5 text-2xl font-black tabular-nums ${
                      state.metrics.kpi >= 60 ? 'text-[#1F5447]' : 'text-[#9B2C2C]'
                    }`}
                  >
                    {state.metrics.kpi} / 100
                  </div>
                </div>
                <div className="text-right text-xs font-black">
                  {state.metrics.kpi >= 60 ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F4EE] px-3 py-1 text-[#1F5447]">
                      ✓ 暂处及格线以上（仍谨防扣分）
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF2EE] px-3 py-1 text-[#9B2C2C]">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      尚差 {60 - state.metrics.kpi} 分！务必抢救考核分！
                    </span>
                  )}
                </div>
              </div>

              {state.turn === 24 && (
                <div className="rounded-xl border-2 border-[#C59449] bg-[#FEF5E2] p-3 text-xs font-bold leading-relaxed text-[#6B3E12]">
                  📦 <strong>第 24 月终局未完工项目结算提示：</strong>本月末进入最终 24 月大结算时，尚未验收的在建项目若进度<strong>严格超过 80%（&gt;80%）</strong>，系统将按当前进度比例结算项目利润计入期末现金；进度 <strong>≤ 80%</strong> 的项目不予结算！请合理调配人手冲刺关键节点。
                </div>
              )}

              <div className="rounded-xl border border-[#322318]/25 bg-white/90 p-3 text-xs font-bold text-[#5C4532]">
                💡 冲刺贴士：优先交付【内部考核单】、善用【书记的规劝】豁免合规考核扣减、避免精力跌破 0 送医（扣 10 考核）及审计爆雷扣分！
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('stamp');
                    setAckedYearEndTurn(state.turn);
                  }}
                  className="victorian-primary-btn px-7 py-2.5 text-sm"
                >
                  收到预警，全力迎战年终考核！
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
