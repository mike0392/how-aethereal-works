import { useEffect, useReducer, useState } from 'react';
import { EndingModal } from './components/EndingModal';
import { EventPhase } from './components/EventPhase';
import { ExecActionPhase } from './components/ExecActionPhase';
import { HrPhase } from './components/HrPhase';
import { ProjectPhase } from './components/ProjectPhase';
import { SettlementPhase } from './components/SettlementPhase';
import { TitleScreen } from './components/TitleScreen';
import { TopHud } from './components/TopHud';
import {
  clearGameState,
  createInitialGameState,
  gameReducer,
  loadGameState,
  saveGameState,
} from './engine/gameReducer';

function initState() {
  return loadGameState() ?? createInitialGameState();
}

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, initState);
  const [screen, setScreen] = useState<'TITLE' | 'GAME'>('TITLE');
  const [endingModalOpen, setEndingModalOpen] = useState(false);

  // 判断是否存在已推进的进度（供开始菜单区分「继续征程」与「踏上征程」）
  const hasProgress =
    state.turn > 1 || state.phase !== 'SETTLEMENT' || state.ending !== null;

  // 自动存档至 localStorage
  useEffect(() => {
    saveGameState(state);
  }, [state]);

  // 若在非月结阶段直接触发结局，立刻弹出报纸结算页
  useEffect(() => {
    if (state.ending && state.phase !== 'SETTLEMENT') {
      setEndingModalOpen(true);
    } else if (!state.ending) {
      setEndingModalOpen(false);
    }
  }, [state.ending, state.phase]);

  const handleRestart = () => {
    clearGameState();
    setEndingModalOpen(false);
    dispatch({ type: 'RESET_GAME' });
    setScreen('GAME');
  };

  if (screen === 'TITLE') {
    return (
      <TitleScreen
        savedState={state}
        hasProgress={hasProgress}
        onContinue={() => setScreen('GAME')}
        onStartNew={handleRestart}
      />
    );
  }

  return (
    <div className="min-h-screen pb-12">
      <TopHud
        state={state}
        dispatch={dispatch}
        onBackToTitle={() => setScreen('TITLE')}
      />

      <main className="mx-auto max-w-7xl px-3 pt-5 sm:px-5">
        {state.phase === 'SETTLEMENT' && (
          <SettlementPhase
            state={state}
            dispatch={dispatch}
            onConfirm={() => dispatch({ type: 'CONFIRM_SETTLEMENT' })}
            onOpenEnding={() => setEndingModalOpen(true)}
          />
        )}

        {state.phase === 'HR' && <HrPhase state={state} dispatch={dispatch} />}

        {state.phase === 'PROJECTS' && (
          <ProjectPhase state={state} dispatch={dispatch} />
        )}

        {state.phase === 'EVENT' && <EventPhase state={state} dispatch={dispatch} />}

        {state.phase === 'EXEC_ACTION' && (
          <ExecActionPhase state={state} dispatch={dispatch} />
        )}
      </main>

      {endingModalOpen && state.ending && (
        <EndingModal state={state} onRestart={handleRestart} />
      )}
    </div>
  );
}
