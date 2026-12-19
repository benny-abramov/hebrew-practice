import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  History,
  Lock,
  Timer,
  TimerOff,
} from 'lucide-react';
import { ProgressState, SimulationAttempt, SimulationDef } from '../types/quiz';
import { SIMULATIONS, getSimulationById } from '../data/simulations';
import { formatTimer } from '../utils/hebrew';

interface SimulationsHubProps {
  progress: ProgressState;
  onStartSimulation: (simulationId: string, timed: boolean) => void;
}

function getBestAttempt(
  history: SimulationAttempt[],
  simulationId: string,
): SimulationAttempt | null {
  const matches = history.filter((item) => item.simulationId === simulationId);
  if (matches.length === 0) return null;
  return matches.reduce((best, current) => {
    const bestRatio = best.total > 0 ? best.score / best.total : 0;
    const curRatio = current.total > 0 ? current.score / current.total : 0;
    return curRatio >= bestRatio ? current : best;
  });
}

function formatHebrewDate(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat('he-IL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(timestamp));
  } catch {
    return '';
  }
}

export function SimulationsHub({
  progress,
  onStartSimulation,
}: SimulationsHubProps) {
  const [timed, setTimed] = useState(true);

  const miniSims = useMemo(
    () => SIMULATIONS.filter((s) => s.kind === 'mini'),
    [],
  );
  const fullSims = useMemo(
    () => SIMULATIONS.filter((s) => s.kind === 'full'),
    [],
  );

  const renderSimCard = (sim: SimulationDef) => {
    const totalQuestions = sim.chapters.reduce(
      (sum, ch) => sum + ch.questionIds.length,
      0,
    );
    const best = getBestAttempt(progress.simulationHistory, sim.id);
    const bestPct =
      best && best.total > 0 ? Math.round((best.score / best.total) * 100) : null;

    return (
      <article
        key={sim.id}
        className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
      >
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-base font-bold text-slate-900">{sim.title}</h3>
            {best ? (
              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                <span className="tabular-nums">
                  שיא: {best.score}/{best.total} ({bestPct}%)
                </span>
              </span>
            ) : null}
          </div>

          <p className="text-sm leading-relaxed text-slate-600">
            {sim.subtitle}
          </p>

          <p className="text-xs text-slate-500">
            <span className="tabular-nums">{totalQuestions} שאלות</span>
            {' · '}
            <span className="tabular-nums">
              {sim.totalMinutes} דק׳ מומלצות
            </span>
            {sim.kind === 'full' ? ' · 2 פרקים נפרדים' : ' · 3 נושאים מילוליים'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStartSimulation(sim.id, timed)}
          className={`mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
            best
              ? 'border border-slate-300 bg-white text-slate-900 hover:border-blue-700 hover:bg-blue-50 hover:text-blue-800'
              : 'bg-blue-700 text-white hover:bg-blue-800'
          }`}
        >
          <span>{best ? 'פתור שוב' : 'התחל סימולציה'}</span>
          <ArrowLeft className="h-4 w-4" />
        </button>
      </article>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header + Timing Mode Toggle */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-slate-900">
              סימולציות מבחן — חלק מילולי
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              בחרו בין מיני-סימולציות קצרות לחיזוק הקצב לבין סימולציות מלאות
              המדמות את פרקי העברית במבחן שלב ב׳.
            </p>
          </div>

          <div
            className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1"
            role="group"
            aria-label="מצב טיימר לסימולציות"
          >
            <button
              type="button"
              onClick={() => setTimed(true)}
              aria-pressed={timed}
              className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                timed
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Timer className="h-4 w-4" />
              <span>עם טיימר (מומלץ)</span>
            </button>
            <button
              type="button"
              onClick={() => setTimed(false)}
              aria-pressed={!timed}
              className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                !timed
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TimerOff className="h-4 w-4" />
              <span>ללא הגבלת זמן</span>
            </button>
          </div>
        </div>
      </section>

      {/* Mini Simulations */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-bold text-slate-900">
            מיני-סימולציות (5 מבחנים קצרים)
          </h2>
          <p className="flex items-center gap-1.5 text-sm text-slate-600">
            <Clock className="h-4 w-4 text-slate-500" />
            <span>15 שאלות בכל סימולציה · 5 יוצא דופן · 5 השלמת משפטים · 5 יחסי מילים</span>
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {miniSims.map(renderSimCard)}
        </div>
      </section>

      {/* Full Verbal Simulations */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-bold text-slate-900">
            סימולציות מלאות — חלק מילולי (3 מבחנים)
          </h2>
          <p className="flex items-center gap-1.5 text-sm text-slate-600">
            <Lock className="h-4 w-4 text-slate-500" />
            <span>פרק א׳ השלמת משפטים (10 דק׳) ← פרק ב׳ יחסי מילים (8 דק׳) · ללא חזרה לפרק קודם</span>
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {fullSims.map(renderSimCard)}
        </div>
      </section>

      {/* Recent Attempts History */}
      {progress.simulationHistory.length > 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2">
            <History className="h-5 w-5 text-slate-600" />
            <h2 className="text-lg font-bold text-slate-900">
              סימולציות שהושלמו לאחרונה
            </h2>
          </div>

          <div className="divide-y divide-slate-100">
            {progress.simulationHistory.slice(0, 8).map((attempt) => {
              const def = getSimulationById(attempt.simulationId);
              const pct =
                attempt.total > 0
                  ? Math.round((attempt.score / attempt.total) * 100)
                  : 0;
              return (
                <div
                  key={attempt.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {def ? def.title : attempt.simulationId}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatHebrewDate(attempt.completedAt)}
                      {' · '}
                      <span className="tabular-nums">
                        זמן: {formatTimer(attempt.durationSeconds)}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`tabular-nums font-bold ${
                        pct >= 80
                          ? 'text-emerald-700'
                          : pct >= 60
                            ? 'text-blue-700'
                            : 'text-rose-700'
                      }`}
                    >
                      {attempt.score} מתוך {attempt.total} ({pct}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}
