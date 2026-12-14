import { useEffect, useReducer, useState } from 'react';
import { EndingModal } from './components/EndingModal';
import { EventPhase } from './components/EventPhase';
import { ExecActionPhase } from './components/ExecActionPhase';
import { GameGuideModal } from './components/GameGuideModal';
import { HrPhase } from './components/HrPhase';
import { ProjectPhase } from './components/ProjectPhase';
import { SettlementPhase } from './components/SettlementPhase';
import { TitleScreen } from './components/TitleScreen';
import { TopHud } from './components/TopHud';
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

function initGameState() {
  return loadGameState() ?? createInitialGameState();
}

export function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, initGameState);
  const [showTitle, setShowTitle] = useState(true);
  const [guideOpen, setGuideOpen] = useState(false);
  const [audioPrefs, setAudioPrefs] = useState<AudioPrefs>(() =>
    audioEngine.getPrefs(),
  );
  const [currentMood, setCurrentMood] = useState<BgmMood>(() =>
    audioEngine.getCurrentMood(),
  );

  useEffect(() => {
    saveGameState(state);
  }, [state]);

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

  if (showTitle) {
    return (
      <>
        <TitleScreen
          savedState={state}
          hasProgress={hasSavedProgress}
          onContinue={() => {
            audioEngine.unlockAndStart();
            audioEngine.playSfx('click');
            setShowTitle(false);
          }}
          onStartNew={() => {
            audioEngine.unlockAndStart();
            audioEngine.playSfx('flip');
            dispatch({ type: 'RESET_GAME' });
            setShowTitle(false);
          }}
          onOpenGuide={() => {
            audioEngine.unlockAndStart();
            audioEngine.playSfx('tab');
            setGuideOpen(true);
          }}
          audioPrefs={audioPrefs}
          onToggleBgm={handleToggleBgm}
          onToggleSfx={handleToggleSfx}
        />
        <GameGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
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
        audioPrefs={audioPrefs}
        currentMood={currentMood}
        onToggleBgm={handleToggleBgm}
        onToggleSfx={handleToggleSfx}
      />

      <main className="mx-auto max-w-7xl px-3 pt-5 sm:px-5">
        {state.phase === 'SETTLEMENT' && (
          <SettlementPhase state={state} dispatch={dispatch} />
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
      <EndingModal state={state} dispatch={dispatch} />
    </div>
  );
}

export default App;
