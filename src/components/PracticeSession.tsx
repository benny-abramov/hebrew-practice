import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  RotateCcw,
} from 'lucide-react';
import type { Question, TopicId } from '../types/quiz';
import { TOPIC_META, formatHebrewText } from '../utils/hebrew';
import { QuestionCard } from './QuestionCard';

interface PracticeSessionProps {
  title: string;
  questions: Question[];
  isMistakeMode: boolean;
  showNikud: boolean;
  largeText: boolean;
  onAnswer: (questionId: string, isCorrect: boolean) => void;
  onExit: () => void;
  onStartMistakes: (questions: Question[]) => void;
}

export function PracticeSession({
  title,
  questions,
  isMistakeMode,
  showNikud,
  largeText,
  onAnswer,
  onExit,
  onStartMistakes,
}: PracticeSessionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, 0 | 1 | 2 | 3>>({});
  const [hintOpen, setHintOpen] = useState(false);
  const [finished, setFinished] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'mistakes' | 'all'>(
    'mistakes',
  );

  const currentQuestion = questions[currentIndex];
  const currentSelected = currentQuestion
    ? (answers[currentQuestion.id] ?? null)
    : null;
  const isCurrentAnswered = currentSelected !== null;

  const handleSelectOption = useCallback(
    (optionIndex: 0 | 1 | 2 | 3) => {
      if (!currentQuestion) return;
      if (answers[currentQuestion.id] !== undefined) return;
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
      onAnswer(currentQuestion.id, optionIndex === currentQuestion.correctIndex);
    },
    [answers, currentQuestion, onAnswer],
  );

  const goToIndex = useCallback(
    (nextIdx: number) => {
      if (nextIdx < 0 || nextIdx >= questions.length) return;
      setCurrentIndex(nextIdx);
      setHintOpen(false);
    },
    [questions.length],
  );

  const handleNextOrFinish = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      goToIndex(currentIndex + 1);
    } else {
      setFinished(true);
    }
  }, [currentIndex, goToIndex, questions.length]);

  useEffect(() => {
    if (finished || !currentQuestion) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (!isCurrentAnswered) {
        if (event.key === '1') handleSelectOption(0);
        else if (event.key === '2') handleSelectOption(1);
        else if (event.key === '3') handleSelectOption(2);
        else if (event.key === '4') handleSelectOption(3);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        handleNextOrFinish();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentQuestion,
    finished,
    handleNextOrFinish,
    handleSelectOption,
    isCurrentAnswered,
  ]);

  const summary = useMemo(() => {
    let correct = 0;
    let answeredCount = 0;
    const mistakeList: Question[] = [];
    const byTopic: Partial<Record<TopicId, { correct: number; total: number }>> =
      {};

    for (const q of questions) {
      const sel = answers[q.id];
      if (!byTopic[q.topic]) {
        byTopic[q.topic] = { correct: 0, total: 0 };
      }
      byTopic[q.topic]!.total += 1;

      if (sel !== undefined) {
        answeredCount += 1;
        if (sel === q.correctIndex) {
          correct += 1;
          byTopic[q.topic]!.correct += 1;
        } else {
          mistakeList.push(q);
        }
      } else {
        mistakeList.push(q);
      }
    }

    const percent =
      questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;

    return { correct, answeredCount, mistakeList, byTopic, percent };
  }, [answers, questions]);

  if (!currentQuestion) {
    return null;
  }

  if (finished) {
    const displayedQuestions =
      reviewFilter === 'mistakes' && summary.mistakeList.length > 0
        ? summary.mistakeList
        : questions;

    return (
      <section className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium text-slate-500">{title}</p>
              <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                סיכום התרגול
              </h1>
            </div>
            <div className="text-right sm:text-left">
              <div className="tabular-nums font-display text-4xl font-bold text-blue-700">
                {summary.correct} / {questions.length}
              </div>
              <p className="tabular-nums text-sm font-medium text-slate-600">
                {summary.percent}% תשובות נכונות
              </p>
            </div>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-700 transition-all"
              style={{ width: `${summary.percent}%` }}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {(Object.keys(summary.byTopic) as TopicId[]).map((topicId) => {
              const bucket = summary.byTopic[topicId]!;
              const meta = TOPIC_META[topicId];
              const pct = Math.round((bucket.correct / bucket.total) * 100);
              return (
                <div
                  key={topicId}
                  className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-4"
                >
                  <p className="text-sm font-semibold text-slate-800">
                    {showNikud ? meta.titleNikud : meta.titlePlain}
                  </p>
                  <p className="mt-1 tabular-nums text-lg font-bold text-slate-900">
                    {bucket.correct} / {bucket.total}{' '}
                    <span className="text-sm font-normal text-slate-500">
                      ({pct}%)
                    </span>
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
            {summary.mistakeList.length > 0 && (
              <button
                type="button"
                onClick={() => onStartMistakes(summary.mistakeList)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>תרגול חוזר על הטעויות ({summary.mistakeList.length})</span>
              </button>
            )}
            <button
              type="button"
              onClick={onExit}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              <span>חזרה להגדרות התרגול</span>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-slate-900">
              סקירת שאלות והסברים
            </h2>
            {summary.mistakeList.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReviewFilter('mistakes')}
                  className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    reviewFilter === 'mistakes'
                      ? 'border-blue-700 bg-blue-700 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  טעויות בלבד ({summary.mistakeList.length})
                </button>
                <button
                  type="button"
                  onClick={() => setReviewFilter('all')}
                  className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    reviewFilter === 'all'
                      ? 'border-blue-700 bg-blue-700 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  כל השאלות ({questions.length})
                </button>
              </div>
            )}
          </div>

          <div className="space-y-4">
            {displayedQuestions.map((q) => {
              const originalNumber = questions.findIndex((item) => item.id === q.id) + 1;
              return (
                <QuestionCard
                  key={q.id}
                  question={q}
                  selectedIndex={answers[q.id] ?? null}
                  revealed={true}
                  showNikud={showNikud}
                  largeText={largeText}
                  questionLabel={`שאלה ${originalNumber} מתוך ${questions.length}`}
                  disabled={true}
                />
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const progressPercent = Math.round((answeredCount / questions.length) * 100);
  const topicMeta = TOPIC_META[currentQuestion.topic];

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>יציאה</span>
          </button>
          <span className="font-semibold text-slate-900">{title}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            שאלה {currentIndex + 1} מתוך {questions.length}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            נענו {answeredCount} ({progressPercent}%)
          </span>
        </div>

        <button
          type="button"
          onClick={() => setFinished(true)}
          className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          סיום וסיכום
        </button>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-blue-700 transition-all"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div className="space-y-4">
          {isMistakeMode &&
            isCurrentAnswered &&
            currentSelected === currentQuestion.correctIndex && (
              <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <span>כל הכבוד! השאלה הוסרה מבנק הטעויות.</span>
              </div>
            )}

          <QuestionCard
            question={currentQuestion}
            selectedIndex={currentSelected}
            onSelect={handleSelectOption}
            revealed={isCurrentAnswered}
            showNikud={showNikud}
            largeText={largeText}
            questionLabel={`שאלה ${currentIndex + 1} מתוך ${questions.length}`}
            disabled={isCurrentAnswered}
          />

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => goToIndex(currentIndex - 1)}
              disabled={currentIndex === 0}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              <span>שאלה קודמת</span>
            </button>

            <button
              type="button"
              onClick={handleNextOrFinish}
              className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
                isCurrentAnswered
                  ? 'bg-blue-700 text-white hover:bg-blue-800'
                  : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              <span>
                {currentIndex === questions.length - 1
                  ? 'סיום התרגול'
                  : isCurrentAnswered
                    ? 'לשאלה הבאה'
                    : 'דלג לשאלה הבאה'}
              </span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <button
              type="button"
              onClick={() => setHintOpen((prev) => !prev)}
              aria-expanded={hintOpen}
              className="flex min-h-[44px] w-full items-center justify-between rounded-lg px-1 text-right text-sm font-semibold text-slate-800 hover:text-blue-700"
            >
              <span className="inline-flex items-center gap-2">
                <Lightbulb
                  className="h-4 w-4 text-amber-600"
                  aria-hidden="true"
                />
                <span>רמז ואסטרטגיה</span>
              </span>
              {hintOpen ? (
                <ChevronUp className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              )}
            </button>

            {hintOpen ? (
              <div className="space-y-2.5 border-t border-slate-100 pt-3 text-sm leading-relaxed text-slate-700">
                <p className="nikud-text font-medium text-slate-900">
                  {formatHebrewText(currentQuestion.hint, showNikud)}
                </p>
                <p className="text-xs text-slate-500">
                  שיטת פתרון: {topicMeta.strategyOneLiner}
                </p>
              </div>
            ) : (
              <p className="border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                צריכים כיוון? פתחו רמז קצר לפני שבוחרים תשובה.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <h2 className="font-semibold text-slate-800">מפת השאלות</h2>
              <span className="tabular-nums text-xs text-slate-500">
                {answeredCount}/{questions.length}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const ans = answers[q.id];
                const isCurrent = idx === currentIndex;
                let cellClass =
                  'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';

                if (ans !== undefined) {
                  cellClass =
                    ans === q.correctIndex
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                      : 'border-rose-300 bg-rose-50 text-rose-900';
                }

                if (isCurrent) {
                  cellClass = `${cellClass} ring-2 ring-blue-700 ring-offset-1 font-bold`;
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => goToIndex(idx)}
                    aria-label={`מעבר לשאלה ${idx + 1}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`min-h-[40px] rounded-lg border text-sm tabular-nums transition-colors ${cellClass}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-slate-500">
              מקשי קיצור: 1–4 לבחירת תשובה · Enter להמשך
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
