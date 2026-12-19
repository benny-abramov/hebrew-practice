import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import { ProgressState, TopicId } from '../types/quiz';
import { TopicStats } from '../hooks/useProgress';
import { TOPIC_META, formatHebrewText } from '../utils/hebrew';
import { SIMULATIONS } from '../data/simulations';

interface HomeViewProps {
  progress: ProgressState;
  statsByTopic: Record<TopicId, TopicStats>;
  overallStats: {
    total: number;
    answered: number;
    mastered: number;
    percent: number;
    mistakes: number;
  };
  showNikud: boolean;
  onStartTopic: (topic?: TopicId) => void;
  onStartMistakes: () => void;
  onOpenSimulations: () => void;
  onStartSimulation: (simulationId: string, timed: boolean) => void;
  onOpenTips: () => void;
  onResetProgress: () => void;
}

const TOPIC_ORDER: TopicId[] = [
  'odd-one-out',
  'sentence-completion',
  'word-relationships',
];

export function HomeView({
  progress,
  statsByTopic,
  overallStats,
  showNikud,
  onStartTopic,
  onStartMistakes,
  onOpenSimulations,
  onStartSimulation,
  onOpenTips,
  onResetProgress,
}: HomeViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const completedSimIds = new Set(
    progress.simulationHistory.map((item) => item.simulationId),
  );
  const miniSims = SIMULATIONS.filter((s) => s.kind === 'mini');
  const fullSims = SIMULATIONS.filter((s) => s.kind === 'full');
  const nextMini =
    miniSims.find((s) => !completedSimIds.has(s.id)) ?? miniSims[0];
  const nextFull =
    fullSims.find((s) => !completedSimIds.has(s.id)) ?? fullSims[0];

  const handleConfirmReset = () => {
    onResetProgress();
    setConfirmReset(false);
  };

  return (
    <div className="space-y-8">
      {/* Hero / Overall Mastery Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-semibold text-blue-700">
              הכנה למבחן שלב ב׳ למחוננים · כיתה ב׳ · חלק מילולי בעברית
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {formatHebrewText(
                'מִתְכּוֹנְנִים לַחֵלֶק הַמִּלּוּלִי בְּקֶצֶב נָעִים וּבָרוּר',
                showNikud,
              )}
            </h1>
            <p className="text-base leading-relaxed text-slate-600">
              תרגול ממוקד בשלושת הנושאים המרכזיים בעברית: יוצא דופן, השלמת
              משפטים ויחסי מילים — עם הסברים ברורים, ניקוד מלא וסימולציות מבחן.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onStartTopic()}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-blue-800"
            >
              <BookOpen className="h-5 w-5" />
              <span>התחל תרגול</span>
            </button>
            <button
              type="button"
              onClick={onOpenSimulations}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-base font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              <ClipboardCheck className="h-5 w-5 text-slate-600" />
              <span>לסימולציות מבחן</span>
            </button>
          </div>
        </div>

        {/* Mastery Progress Bar + Inline Stats */}
        <div className="mt-6 border-t border-slate-100 pt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
              <span className="font-semibold text-slate-900">
                שליטה במאגר השאלות:
              </span>
              <span className="tabular-nums font-bold text-blue-700">
                {overallStats.mastered} מתוך {overallStats.total}
              </span>
              <span>({overallStats.percent}%)</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
              <span>
                נפתרו היום:{' '}
                <strong className="tabular-nums text-slate-900">
                  {progress.todayCount}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                רצף ימים:{' '}
                <strong className="tabular-nums text-slate-900">
                  {progress.streakDays}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                בנק טעויות:{' '}
                <strong className="tabular-nums text-slate-900">
                  {overallStats.mistakes}
                </strong>
              </span>
            </div>
          </div>

          <div
            className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={overallStats.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="אחוז שליטה במאגר השאלות"
          >
            <div
              className="h-full rounded-full bg-blue-700 transition-all duration-300"
              style={{ width: `${overallStats.percent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Three Verbal Topics */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-900">
            נושאי התרגול בעברית
          </h2>
          <p className="text-sm text-slate-600">
            בחרו נושא לתרגול ממוקד לפי רמה ומקור
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {TOPIC_ORDER.map((topicId) => {
            const meta = TOPIC_META[topicId];
            const stats = statsByTopic[topicId];
            const masteryPct =
              stats.total > 0
                ? Math.round((stats.mastered / stats.total) * 100)
                : 0;

            return (
              <article
                key={topicId}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-bold text-slate-900">
                      {showNikud ? meta.titleNikud : meta.titlePlain}
                    </h3>
                    <span className="tabular-nums text-sm font-semibold text-slate-600">
                      {stats.total} שאלות
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-600">
                    {meta.shortDesc}
                  </p>

                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span className="tabular-nums">
                        נשלטו {stats.mastered} מתוך {stats.total}
                      </span>
                      <span className="tabular-nums font-semibold text-slate-900">
                        {masteryPct}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${meta.progressFill}`}
                        style={{ width: `${masteryPct}%` }}
                      />
                    </div>
                    <p className="pt-1 text-xs text-slate-500">
                      <span className="tabular-nums">
                        נענו: {stats.answered}
                      </span>
                      {' · '}
                      <span className="tabular-nums">
                        דיוק: {stats.answered > 0 ? `${stats.accuracy}%` : '—'}
                      </span>
                      {stats.mistakes > 0 ? (
                        <>
                          {' · '}
                          <span className="tabular-nums font-medium text-rose-700">
                            לחזרה: {stats.mistakes}
                          </span>
                        </>
                      ) : null}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onStartTopic(topicId)}
                  className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:border-blue-700 hover:bg-blue-50 hover:text-blue-800"
                >
                  <span>תרגול נושא</span>
                  <ArrowLeft className="h-4 w-4" />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Mistake Bank + Next Simulations */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Mistake Bank Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                <Target className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  בנק טעויות לחזרה
                </h2>
                <p className="text-xs text-slate-500">
                  {overallStats.mistakes > 0
                    ? `${overallStats.mistakes} שאלות ממתינות לחזרה`
                    : 'אין שאלות פתוחות לחזרה'}
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">
              {overallStats.mistakes > 0
                ? 'כל שאלה שטעיתם בה נשמרת כאן אוטומטית. ברגע שתענו עליה נכון, היא תצא מהרשימה.'
                : 'מצוין! כל השאלות שתטעו בהן בתרגול או בסימולציות ייאספו לכאן כדי שתוכלו לחזק אותן.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onStartMistakes}
            disabled={overallStats.mistakes === 0}
            className={`mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
              overallStats.mistakes > 0
                ? 'bg-rose-600 text-white hover:bg-rose-700'
                : 'cursor-not-allowed border border-slate-200 bg-slate-50 text-slate-400'
            }`}
          >
            {overallStats.mistakes > 0 ? (
              <>
                <span>תרגל טעויות ({overallStats.mistakes})</span>
                <ArrowLeft className="h-4 w-4" />
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>אין טעויות פתוחות</span>
              </>
            )}
          </button>
        </div>

        {/* Next Mini Simulation */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {nextMini.title}
                </h2>
                <p className="text-xs text-slate-500">
                  15 שאלות מילוליות · {nextMini.totalMinutes} דק׳ מומלצות
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">
              סימולציה קצרה המשלבת 5 שאלות יוצא דופן, 5 השלמת משפטים ו-5 יחסי
              מילים — מושלמת לחיזוק ביטחון לפני המבחן המלא.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onStartSimulation(nextMini.id, true)}
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-800 transition-colors hover:bg-blue-100"
          >
            <span>התחל מיני-סימולציה</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </div>

        {/* Next Full Verbal Simulation */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {nextFull.title}
                </h2>
                <p className="text-xs text-slate-500">
                  27 שאלות · 2 פרקים נפרדים · {nextFull.totalMinutes} דק׳
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">
              מדמה את החלק המילולי של מבחן האמת: פרק א׳ השלמת משפטים (10 דק׳)
              ולאחריו פרק ב׳ יחסי מילים (8 דק׳) ללא חזרה לפרק הקודם.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onStartSimulation(nextFull.id, true)}
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-semibold text-teal-800 transition-colors hover:bg-teal-100"
          >
            <span>התחל סימולציה מלאה</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Tips Banner & Reset Progress Footer */}
      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <Lightbulb className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              חמשת כללי הזהב ושיטות פתרון לכל נושא
            </h2>
            <p className="text-sm text-slate-600">
              טיפים חשובים לשאלון רב-ברירה, דוגמאות מוסברות והמלצות לתרגול בבית.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenTips}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
        >
          <span>לכללי הזהב והטיפים</span>
          <ArrowLeft className="h-4 w-4" />
        </button>
      </section>

      {/* Subtle Progress Reset */}
      <footer className="border-t border-slate-200 pt-4">
        {!confirmReset ? (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>ההתקדמות נשמרת באופן אוטומטי בדפדפן במכשיר זה.</span>
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>איפוס התקדמות</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-rose-900">
              האם למחוק את כל ההתקדמות, בנק הטעויות והיסטוריית הסימולציות? לא
              ניתן לבטל פעולה זו.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleConfirmReset}
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
              >
                כן, אפס הכל
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                ביטול
              </button>
            </div>
          </div>
        )}
      </footer>
    </div>
  );
}
