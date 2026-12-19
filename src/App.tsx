/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { AppView, Question, TopicId } from './types/quiz';
import { useProgress } from './hooks/useProgress';
import { TopBar } from './components/TopBar';
import { HomeView } from './components/HomeView';
import { PracticeSetup } from './components/PracticeSetup';
import { PracticeSession } from './components/PracticeSession';
import { SimulationsHub } from './components/SimulationsHub';
import { SimulationRunner } from './components/SimulationRunner';
import { TipsView } from './components/TipsView';

export default function App() {
  const {
    progress,
    statsByTopic,
    overallStats,
    recordAnswer,
    recordSimulationAttempt,
    toggleNikud,
    toggleLargeText,
    resetProgress,
  } = useProgress();

  const [view, setView] = useState<AppView>({ name: 'home' });
  const [simulationActive, setSimulationActive] = useState(false);
  const [pendingNav, setPendingNav] = useState<AppView | null>(null);

  const commitNavigation = useCallback((nextView: AppView) => {
    setPendingNav(null);
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const requestNavigation = useCallback(
    (nextView: AppView) => {
      if (view.name === 'simulation-run' && simulationActive) {
        setPendingNav(nextView);
        return;
      }
      commitNavigation(nextView);
    },
    [view.name, simulationActive, commitNavigation],
  );

  const handleTopBarNavigate = (
    target: 'home' | 'practice-setup' | 'simulations' | 'tips',
  ) => {
    if (target === 'home') {
      requestNavigation({ name: 'home' });
    } else if (target === 'practice-setup') {
      requestNavigation({ name: 'practice-setup' });
    } else if (target === 'simulations') {
      requestNavigation({ name: 'simulations' });
    } else {
      requestNavigation({ name: 'tips' });
    }
  };

  const handleStartTopic = (topic?: TopicId) => {
    commitNavigation({ name: 'practice-setup', initialTopic: topic });
  };

  const handleStartMistakes = () => {
    commitNavigation({ name: 'practice-setup', onlyMistakes: true });
  };

  const handleStartPracticeSession = (
    title: string,
    questions: Question[],
    isMistakeMode: boolean,
  ) => {
    commitNavigation({
      name: 'practice-run',
      title,
      questions,
      isMistakeMode,
    });
  };

  const handleStartSimulation = (simulationId: string, timed: boolean) => {
    commitNavigation({ name: 'simulation-run', simulationId, timed });
  };

  const { showNikud, largeText } = progress.preferences;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900">
      <TopBar
        currentView={view.name}
        showNikud={showNikud}
        largeText={largeText}
        onNavigate={handleTopBarNavigate}
        onToggleNikud={toggleNikud}
        onToggleLargeText={toggleLargeText}
      />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* In-App Confirmation Banner if leaving an active simulation */}
        {pendingNav ? (
          <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-sm text-amber-950">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <p className="font-semibold">
                הסימולציה עדיין בעיצומה — האם לצאת מבלי לשמור את התוצאה?
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setPendingNav(null)}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                הישאר בסימולציה
              </button>
              <button
                type="button"
                onClick={() => {
                  setSimulationActive(false);
                  commitNavigation(pendingNav);
                }}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-amber-300 bg-white px-4 py-2 text-sm font-semibold text-amber-950 hover:bg-amber-100"
              >
                צא מהסימולציה
              </button>
            </div>
          </div>
        ) : null}

        {view.name === 'home' ? (
          <HomeView
            progress={progress}
            statsByTopic={statsByTopic}
            overallStats={overallStats}
            showNikud={showNikud}
            onStartTopic={handleStartTopic}
            onStartMistakes={handleStartMistakes}
            onOpenSimulations={() => commitNavigation({ name: 'simulations' })}
            onStartSimulation={handleStartSimulation}
            onOpenTips={() => commitNavigation({ name: 'tips' })}
            onResetProgress={resetProgress}
          />
        ) : null}

        {view.name === 'practice-setup' ? (
          <PracticeSetup
            initialTopic={view.initialTopic}
            onlyMistakes={view.onlyMistakes}
            progress={progress}
            statsByTopic={statsByTopic}
            showNikud={showNikud}
            onStart={handleStartPracticeSession}
          />
        ) : null}

        {view.name === 'practice-run' ? (
          <PracticeSession
            title={view.title}
            questions={view.questions}
            isMistakeMode={Boolean(view.isMistakeMode)}
            showNikud={showNikud}
            largeText={largeText}
            onAnswer={recordAnswer}
            onExit={() => commitNavigation({ name: 'practice-setup' })}
            onStartMistakes={(mistakeQuestions) =>
              handleStartPracticeSession(
                'חזרה על טעויות מהתרגול',
                mistakeQuestions,
                true,
              )
            }
          />
        ) : null}

        {view.name === 'simulations' ? (
          <SimulationsHub
            progress={progress}
            onStartSimulation={handleStartSimulation}
          />
        ) : null}

        {view.name === 'simulation-run' ? (
          <SimulationRunner
            simulationId={view.simulationId}
            timed={view.timed}
            showNikud={showNikud}
            largeText={largeText}
            onRecordAnswer={recordAnswer}
            onRecordAttempt={recordSimulationAttempt}
            onExit={() => {
              setSimulationActive(false);
              commitNavigation({ name: 'simulations' });
            }}
            onActiveStateChange={setSimulationActive}
          />
        ) : null}

        {view.name === 'tips' ? (
          <TipsView
            showNikud={showNikud}
            largeText={largeText}
            onStartPractice={handleStartTopic}
          />
        ) : null}
      </main>
    </div>
  );
}
