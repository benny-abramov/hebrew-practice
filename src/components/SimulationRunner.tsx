import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  Lock,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { Question, SimulationAttempt, TopicId } from '../types/quiz';
import { getSimulationById } from '../data/simulations';
import { QUESTION_BY_ID } from '../data/questions';
import { TOPIC_META, formatTimer } from '../utils/hebrew';
import { QuestionCard } from './QuestionCard';

interface SimulationRunnerProps {
  simulationId: string;
  timed: boolean;
  showNikud: boolean;
  largeText: boolean;
  onRecordAnswer: (questionId: string, isCorrect: boolean) => void;
  onRecordAttempt: (attempt: SimulationAttempt) => void;
  onExit: () => void;
  onActiveStateChange?: (isActive: boolean) => void;
}

type RunnerPhase = 'intro' | 'chapter-intro' | 'active' | 'finished';

export function SimulationRunner({
  simulationId,
  timed,
  showNikud,
  largeText,
  onRecordAnswer,
  onRecordAttempt,
  onExit,
  onActiveStateChange,
}: SimulationRunnerProps) {
  const simulation = getSimulationById(simulationId);

  const [phase, setPhase] = useState<RunnerPhase>('intro');
  const [chapterIndex, setChapterIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [chapterSecondsLeft, setChapterSecondsLeft] = useState(0);
  const [totalElapsedSeconds, setTotalElapsedSeconds] = useState(0);
  const [unansweredWarning, setUnansweredWarning] = useState(false);
  const [timeoutNotice, setTimeoutNotice] = useState<string | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'mistakes'>('all');

  const recordedAttemptRef = useRef(false);

  const chapterQuestionsByIdx: Question[][] = useMemo(() => {
    if (!simulation) return [];
    return simulation.chapters.map((chapter) =>
      chapter.questionIds
        .map((id) => QUESTION_BY_ID[id])
        .filter((q): q is Question => Boolean(q)),
    );
  }, [simulation]);

  const allQuestions: Question[] = useMemo(
    () => chapterQuestionsByIdx.flat(),
    [chapterQuestionsByIdx],
  );

  // Notify parent App when simulation is actively running (so TopBar can guard navigation)
  useEffect(() => {
    const isActive = phase === 'active' || phase === 'chapter-intro';
    onActiveStateChange?.(isActive);
    return () => {
      onActiveStateChange?.(false);
    };
  }, [phase, onActiveStateChange]);

  // Countdown / elapsed timer while in 'active' phase
  useEffect(() => {
    if (phase !== 'active') return;
    const interval = window.setInterval(() => {
      setTotalElapsedSeconds((prev) => prev + 1);
      if (timed) {
        setChapterSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase, timed]);

  // Handle chapter timeout when timed mode reaches 0
  useEffect(() => {
    if (!simulation || phase !== 'active' || !timed) return;
    if (chapterSecondsLeft > 0) return;

    const isLastChapter = chapterIndex >= simulation.chapters.length - 1;
    setUnansweredWarning(false);

    if (isLastChapter) {
      setTimeoutNotice('הזמן לסימולציה הסתיים — הנה סיכום התוצאות שלכם.');
      setPhase('finished');
    } else {
      setTimeoutNotice('הזמן לפרק הסתיים — עוברים לפרק הבא.');
      setChapterIndex((prev) => prev + 1);
      setQuestionIndex(0);
      setPhase('chapter-intro');
    }
  }, [chapterSecondsLeft, phase, timed, chapterIndex, simulation]);

  // Record results once upon entering 'finished' phase
  useEffect(() => {
    if (phase !== 'finished' || !simulation || recordedAttemptRef.current) {
      return;
    }
    recordedAttemptRef.current = true;

    let score = 0;
    const byTopic: Partial<Record<TopicId, { correct: number; total: number }>> =
      {};

    allQuestions.forEach((q) => {
      const selected = answers[q.id];
      const isCorrect = selected === q.correctIndex;
      if (isCorrect) score += 1;

      const bucket = byTopic[q.topic] ?? { correct: 0, total: 0 };
      bucket.total += 1;
      if (isCorrect) bucket.correct += 1;
      byTopic[q.topic] = bucket;

      onRecordAnswer(q.id, isCorrect);
    });

    onRecordAttempt({
      id: `sim-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      simulationId: simulation.id,
      completedAt: Date.now(),
      score,
      total: allQuestions.length,
      durationSeconds: totalElapsedSeconds,
      byTopic,
    });
  }, [
    phase,
    simulation,
    allQuestions,
    answers,
    totalElapsedSeconds,
    onRecordAnswer,
    onRecordAttempt,
  ]);

  if (!simulation) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-base font-semibold text-slate-900">
          הסימולציה המבוקשת לא נמצאה.
        </p>
        <button
          type="button"
          onClick={onExit}
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
        >
          חזרה לסימולציות
        </button>
      </div>
    );
  }

  const currentChapter = simulation.chapters[chapterIndex];
  const currentChapterQuestions = chapterQuestionsByIdx[chapterIndex] ?? [];
  const currentQuestion = currentChapterQuestions[questionIndex];
  const isLastChapter = chapterIndex === simulation.chapters.length - 1;
  const isLastQuestionInChapter =
    questionIndex === currentChapterQuestions.length - 1;

  const startChapter = (idx: number) => {
    const ch = simulation.chapters[idx];
    setChapterIndex(idx);
    setQuestionIndex(0);
    setUnansweredWarning(false);
    setChapterSecondsLeft(ch.recommendedMinutes * 60);
    setPhase('active');
  };

  const handleRestart = () => {
    recordedAttemptRef.current = false;
    setAnswers({});
    setFlaggedIds({});
    setTotalElapsedSeconds(0);
    setTimeoutNotice(null);
    setUnansweredWarning(false);
    setReviewFilter('all');
    setChapterIndex(0);
    setQuestionIndex(0);
    setPhase('intro');
  };

  const handleSelectOption = (optionIndex: 0 | 1 | 2 | 3) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
    setUnansweredWarning(false);
  };

  const toggleFlag = () => {
    if (!currentQuestion) return;
    setFlaggedIds((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }));
  };

  const unansweredInChapter = currentChapterQuestions.filter(
    (q) => answers[q.id] === undefined,
  ).length;

  const advanceChapterOrFinish = (force = false) => {
    if (!force && unansweredInChapter > 0) {
      setUnansweredWarning(true);
      return;
    }
    setUnansweredWarning(false);
    setTimeoutNotice(null);
    if (isLastChapter) {
      setPhase('finished');
    } else {
      setChapterIndex((prev) => prev + 1);
      setQuestionIndex(0);
      setPhase('chapter-intro');
    }
  };

  // --- PHASE 1: INTRO ---
  if (phase === 'intro') {
    const totalCount = allQuestions.length;
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <p className="text-sm font-semibold text-blue-700">
            {simulation.kind === 'full'
              ? 'סימולציה מלאה · שני פרקים נפרדים'
              : 'מיני-סימולציה מילולית'}
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            {simulation.title}
          </h1>
          <p className="mt-2 text-base text-slate-600">{simulation.subtitle}</p>

          <div className="mt-6 divide-y divide-slate-100 rounded-xl border border-slate-200">
            {simulation.chapters.map((ch, idx) => (
              <div
                key={ch.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
              >
                <span className="font-semibold text-slate-900">
                  {simulation.chapters.length > 1 ? `${idx + 1}. ` : ''}
                  {ch.title}
                </span>
                <span className="tabular-nums text-slate-600">
                  {ch.questionIds.length} שאלות · {ch.recommendedMinutes} דק׳
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
            <p className="font-semibold">לפני שמתחילים — שני כללי זהב:</p>
            <ul className="list-disc space-y-1 pr-5">
              <li>
                לעולם לא משאירים שאלה ריקה — גם אם לא בטוחים, סמנו את התשובה
                ההגיונית ביותר וסמנו אותה לחזרה.
              </li>
              {simulation.kind === 'full' ? (
                <li>
                  בדיוק כמו במבחן האמת, לאחר שמסיימים פרק אי אפשר לחזור אליו —
                  בדקו שעניתם על כל השאלות לפני המעבר.
                </li>
              ) : (
                <li>
                  ניתן לדלג בין השאלות ולתקן תשובות בחופשיות עד להגשת
                  הסימולציה.
                </li>
              )}
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              סה״כ <strong className="tabular-nums">{totalCount}</strong> שאלות
              {' · '}
              {timed
                ? `מצב עם טיימר (${simulation.totalMinutes} דק׳)`
                : 'מצב רגוע ללא הגבלת זמן'}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onExit}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                חזרה
              </button>
              <button
                type="button"
                onClick={() => startChapter(0)}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-blue-800"
              >
                <span>
                  {simulation.chapters.length > 1
                    ? 'התחל פרק א׳'
                    : 'התחל סימולציה'}
                </span>
                <ArrowLeft className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- PHASE 2: INTER-CHAPTER INTRO ---
  if (phase === 'chapter-intro' && currentChapter) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        {timeoutNotice ? (
          <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-950">
            <Clock className="h-4 w-4 shrink-0 text-amber-700" />
            <span>{timeoutNotice}</span>
          </div>
        ) : null}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
            <Lock className="h-4 w-4 text-slate-500" />
            <span>הפרק הקודם הוגש וננעל</span>
          </div>

          <h2 className="mt-3 text-2xl font-bold text-slate-900">
            עוברים אל {currentChapter.title}
          </h2>
          <p className="mt-2 text-base text-slate-600">
            בפרק זה{' '}
            <strong className="tabular-nums">
              {currentChapter.questionIds.length}
            </strong>{' '}
            שאלות בנושא{' '}
            <strong>{TOPIC_META[currentChapter.topic].titlePlain}</strong>.
            {timed
              ? ` משך הזמן המומלץ לפרק: ${currentChapter.recommendedMinutes} דקות.`
              : ' פתרו בנחת ללא הגבלת זמן.'}
          </p>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={() => startChapter(chapterIndex)}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-blue-800"
            >
              <span>התחל את הפרק</span>
              <ArrowLeft className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- PHASE 4: FINISHED SUMMARY & REVIEW ---
  if (phase === 'finished') {
    const correctTotal = allQuestions.filter(
      (q) => answers[q.id] === q.correctIndex,
    ).length;
    const totalCount = allQuestions.length;
    const percent =
      totalCount > 0 ? Math.round((correctTotal / totalCount) * 100) : 0;

    const topicBreakdown: {
      topic: TopicId;
      correct: number;
      total: number;
    }[] = (
      ['odd-one-out', 'sentence-completion', 'word-relationships'] as TopicId[]
    )
      .map((topic) => {
        const qs = allQuestions.filter((q) => q.topic === topic);
        const right = qs.filter((q) => answers[q.id] === q.correctIndex).length;
        return { topic, correct: right, total: qs.length };
      })
      .filter((entry) => entry.total > 0);

    const mistakesList = allQuestions.filter(
      (q) => answers[q.id] !== q.correctIndex,
    );
    const reviewQuestions =
      reviewFilter === 'mistakes' ? mistakesList : allQuestions;

    return (
      <div className="space-y-6">
        {timeoutNotice ? (
          <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-950">
            <Clock className="h-4 w-4 shrink-0 text-amber-700" />
            <span>{timeoutNotice}</span>
          </div>
        ) : null}

        {/* Score Summary Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-blue-700">
                סיכום {simulation.title}
              </p>
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                {percent >= 85
                  ? 'כל הכבוד! תוצאה מצוינת'
                  : percent >= 65
                    ? 'עבודה יפה מאוד!'
                    : 'התחלה טובה — כדאי לעבור על ההסברים'}
              </h1>
              <p className="text-sm text-slate-600">
                <span className="tabular-nums font-semibold text-slate-900">
                  {correctTotal} תשובות נכונות מתוך {totalCount} ({percent}%)
                </span>
                {' · '}
                <span className="tabular-nums">
                  זמן כולל: {formatTimer(totalElapsedSeconds)}
                </span>
                {mistakesList.length > 0
                  ? ` · ${mistakesList.length} שאלות נוספו לבנק הטעויות`
                  : ' · ללא טעויות'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" />
                <span>פתור שוב</span>
              </button>
              <button
                type="button"
                onClick={onExit}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                <span>חזרה לסימולציות</span>
              </button>
            </div>
          </div>

          {/* Topic Breakdown */}
          <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-6 sm:grid-cols-3">
            {topicBreakdown.map(({ topic, correct, total }) => {
              const pct = Math.round((correct / total) * 100);
              const meta = TOPIC_META[topic];
              return (
                <div
                  key={topic}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <p className="text-sm font-bold text-slate-900">
                    {showNikud ? meta.titleNikud : meta.titlePlain}
                  </p>
                  <p className="mt-1 tabular-nums text-lg font-bold text-slate-900">
                    {correct} / {total}{' '}
                    <span className="text-sm font-medium text-slate-600">
                      ({pct}%)
                    </span>
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full ${meta.progressFill}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Question-by-Question Review */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900">
              סקירת השאלות והסברים
            </h2>

            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
              <button
                type="button"
                onClick={() => setReviewFilter('all')}
                className={`min-h-10 rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors ${
                  reviewFilter === 'all'
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                כל השאלות ({totalCount})
              </button>
              <button
                type="button"
                onClick={() => setReviewFilter('mistakes')}
                className={`min-h-10 rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors ${
                  reviewFilter === 'mistakes'
                    ? 'bg-rose-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                טעויות בלבד ({mistakesList.length})
              </button>
            </div>
          </div>

          {reviewQuestions.length === 0 ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center text-emerald-900">
              <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-700" />
              <p className="mt-2 text-base font-bold">
                אין טעויות בסימולציה זו — עניתם נכון על כל השאלות!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviewQuestions.map((q) => {
                const overallIdx = allQuestions.findIndex((x) => x.id === q.id);
                const selected = answers[q.id] ?? null;
                const isRight = selected === q.correctIndex;
                return (
                  <div key={q.id} className="space-y-2">
                    <div className="flex items-center justify-between px-1 text-xs font-semibold">
                      <span className="text-slate-500">
                        שאלה {overallIdx + 1} מתוך {totalCount}
                      </span>
                      {selected === null ? (
                        <span className="inline-flex items-center gap-1 text-rose-700">
                          <XCircle className="h-4 w-4" />
                          <span>לא סומנה תשובה</span>
                        </span>
                      ) : isRight ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>תשובה נכונה</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-700">
                          <XCircle className="h-4 w-4" />
                          <span>תשובה שגויה</span>
                        </span>
                      )}
                    </div>

                    <QuestionCard
                      question={q}
                      selectedIndex={selected}
                      revealed={true}
                      showNikud={showNikud}
                      largeText={largeText}
                      questionLabel={`שאלה ${overallIdx + 1}`}
                      disabled={true}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    );
  }

  // --- PHASE 3: ACTIVE EXAM ---
  if (!currentChapter || !currentQuestion) return null;

  const isLowTime = timed && chapterSecondsLeft <= 60;
  const isFlagged = Boolean(flaggedIds[currentQuestion.id]);
  const answeredInChapter = currentChapterQuestions.length - unansweredInChapter;
  const flaggedCount = currentChapterQuestions.filter(
    (q) => flaggedIds[q.id],
  ).length;

  return (
    <div className="space-y-5">
      {/* Exam Top Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-blue-700">
            {simulation.title}
            {simulation.chapters.length > 1
              ? ` · פרק ${chapterIndex + 1} מתוך ${simulation.chapters.length}`
              : ''}
          </p>
          <p className="text-sm font-bold text-slate-900">
            {currentChapter.title} ·{' '}
            <span className="tabular-nums font-medium text-slate-600">
              שאלה {questionIndex + 1} מתוך {currentChapterQuestions.length}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={toggleFlag}
            aria-pressed={isFlagged}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors ${
              isFlagged
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Flag className="h-4 w-4" />
            <span>{isFlagged ? 'מסומן לחזרה' : 'סמן לחזרה'}</span>
          </button>

          <div
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-bold tabular-nums ${
              isLowTime
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-slate-50 text-slate-800'
            }`}
            aria-live="off"
          >
            <Clock className="h-4 w-4" />
            <span>
              {timed
                ? formatTimer(chapterSecondsLeft)
                : formatTimer(totalElapsedSeconds)}
            </span>
          </div>
        </div>
      </div>

      {/* Golden Rule #5 Unanswered Warning */}
      {unansweredWarning ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-sm text-amber-950">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <p className="font-bold">
                נותרו {unansweredInChapter} שאלות ללא מענה בפרק זה.
              </p>
              <p className="mt-0.5">
                כלל זהב: לעולם אל תשאירו שאלה ריקה! מומלץ לסמן תשובה לפני{' '}
                {isLastChapter ? 'הגשת הסימולציה' : 'המעבר לפרק הבא (לא ניתן לחזור)'}.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const firstUnansweredIdx = currentChapterQuestions.findIndex(
                  (q) => answers[q.id] === undefined,
                );
                if (firstUnansweredIdx >= 0) {
                  setQuestionIndex(firstUnansweredIdx);
                }
                setUnansweredWarning(false);
              }}
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
            >
              עבור לשאלה הריקה
            </button>
            <button
              type="button"
              onClick={() => advanceChapterOrFinish(true)}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-amber-300 bg-white px-4 py-2 text-sm font-semibold text-amber-950 hover:bg-amber-100"
            >
              {isLastChapter ? 'הגש בכל זאת' : 'עבור פרק בכל זאת'}
            </button>
          </div>
        </div>
      ) : null}

      {/* Two-Zone Exam Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        {/* Primary Question Column */}
        <div className="space-y-4">
          <QuestionCard
            question={currentQuestion}
            selectedIndex={answers[currentQuestion.id] ?? null}
            onSelect={handleSelectOption}
            revealed={false}
            showNikud={showNikud}
            largeText={largeText}
            questionLabel={`שאלה ${questionIndex + 1} מתוך ${currentChapterQuestions.length}`}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setQuestionIndex((prev) => Math.max(0, prev - 1))}
              disabled={questionIndex === 0}
              className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                questionIndex === 0
                  ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              <ArrowRight className="h-4 w-4" />
              <span>לשאלה הקודמת</span>
            </button>

            {!isLastQuestionInChapter ? (
              <button
                type="button"
                onClick={() =>
                  setQuestionIndex((prev) =>
                    Math.min(currentChapterQuestions.length - 1, prev + 1),
                  )
                }
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
              >
                <span>לשאלה הבאה</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => advanceChapterOrFinish(false)}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
              >
                <span>
                  {isLastChapter ? 'הגשת סימולציה' : 'סיום פרק ומעבר לפרק הבא'}
                </span>
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Chapter Navigator Sidebar */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-bold text-slate-900">ניווט בפרק</h2>
            <p className="mt-1 text-xs text-slate-600">
              <span className="tabular-nums">
                נענו {answeredInChapter} מתוך {currentChapterQuestions.length}
              </span>
              {flaggedCount > 0 ? (
                <>
                  {' · '}
                  <span className="tabular-nums font-medium text-amber-800">
                    מסומנות לחזרה: {flaggedCount}
                  </span>
                </>
              ) : null}
            </p>

            <div className="mt-4 grid grid-cols-5 gap-2">
              {currentChapterQuestions.map((q, idx) => {
                const isCurrent = idx === questionIndex;
                const isAnswered = answers[q.id] !== undefined;
                const flagged = Boolean(flaggedIds[q.id]);

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setQuestionIndex(idx)}
                    aria-label={`מעבר לשאלה ${idx + 1}${isAnswered ? ' (נענתה)' : ''}${flagged ? ' (מסומנת לחזרה)' : ''}`}
                    className={`relative flex h-11 items-center justify-center rounded-xl border text-sm font-bold tabular-nums transition-colors ${
                      isCurrent
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : flagged
                          ? 'border-amber-400 bg-amber-50 text-amber-900'
                          : isAnswered
                            ? 'border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {idx + 1}
                    {flagged ? (
                      <span
                        className="absolute top-1 left-1 h-2 w-2 rounded-full bg-amber-500"
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => advanceChapterOrFinish(false)}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:border-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <span>{isLastChapter ? 'סיום והגשת סימולציה' : 'סיום פרק'}</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
