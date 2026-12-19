import { useMemo, useState } from 'react';
import { ArrowLeft, Shuffle, RotateCcw } from 'lucide-react';
import { PRACTICE_QUESTIONS } from '../data/questions';
import type { TopicStats } from '../hooks/useProgress';
import type { ProgressState, Question, TopicId } from '../types/quiz';
import { TOPIC_META } from '../utils/hebrew';

type TopicFilter = 'all' | TopicId;
type SourceFilter = 'all' | 'tirgul' | 'mini' | 'full';
type StatusFilter = 'all' | 'unanswered' | 'mistakes';
type CountOption = 5 | 10 | 15 | 30 | 'all';

interface PracticeSetupProps {
  initialTopic?: TopicId;
  onlyMistakes?: boolean;
  progress: ProgressState;
  statsByTopic: Record<TopicId, TopicStats>;
  showNikud: boolean;
  onStart: (
    title: string,
    questions: Question[],
    isMistakeMode: boolean,
  ) => void;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function PracticeSetup({
  initialTopic,
  onlyMistakes = false,
  progress,
  statsByTopic,
  showNikud,
  onStart,
}: PracticeSetupProps) {
  const [topicFilter, setTopicFilter] = useState<TopicFilter>(
    initialTopic ?? 'all',
  );
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    onlyMistakes ? 'mistakes' : 'all',
  );
  const [countOption, setCountOption] = useState<CountOption>(
    onlyMistakes ? 'all' : 10,
  );
  const [shuffle, setShuffle] = useState<boolean>(true);

  const mistakeSet = useMemo(
    () => new Set(progress.mistakeIds),
    [progress.mistakeIds],
  );

  const matchingQuestions = useMemo(() => {
    return PRACTICE_QUESTIONS.filter((q) => {
      if (topicFilter !== 'all' && q.topic !== topicFilter) return false;
      if (sourceFilter === 'tirgul' && q.source !== 'tirgul') return false;
      if (sourceFilter === 'mini' && !q.source.startsWith('mini-')) return false;
      if (sourceFilter === 'full' && !q.source.startsWith('full-')) return false;
      if (statusFilter === 'unanswered' && progress.records[q.id]) return false;
      if (statusFilter === 'mistakes' && !mistakeSet.has(q.id)) return false;
      return true;
    });
  }, [topicFilter, sourceFilter, statusFilter, progress.records, mistakeSet]);

  const effectiveCount =
    countOption === 'all'
      ? matchingQuestions.length
      : Math.min(countOption, matchingQuestions.length);

  const handleStart = () => {
    if (matchingQuestions.length === 0) return;
    const ordered = shuffle
      ? shuffleArray(matchingQuestions)
      : [...matchingQuestions];
    const selected =
      countOption === 'all' ? ordered : ordered.slice(0, countOption);

    const topicTitle =
      topicFilter === 'all'
        ? 'כל הנושאים'
        : showNikud
          ? TOPIC_META[topicFilter].titleNikud
          : TOPIC_META[topicFilter].titlePlain;

    const sessionTitle =
      statusFilter === 'mistakes'
        ? `בנק טעויות · ${topicTitle}`
        : `תרגול · ${topicTitle}`;

    onStart(sessionTitle, selected, statusFilter === 'mistakes');
  };

  const resetToAll = () => {
    setTopicFilter('all');
    setSourceFilter('all');
    setStatusFilter('all');
    setCountOption(10);
  };

  const topicChoices: { id: TopicFilter; label: string; count: number }[] = [
    { id: 'all', label: 'כל הנושאים', count: PRACTICE_QUESTIONS.length },
    {
      id: 'odd-one-out',
      label: showNikud
        ? TOPIC_META['odd-one-out'].titleNikud
        : TOPIC_META['odd-one-out'].titlePlain,
      count: statsByTopic['odd-one-out'].total,
    },
    {
      id: 'sentence-completion',
      label: showNikud
        ? TOPIC_META['sentence-completion'].titleNikud
        : TOPIC_META['sentence-completion'].titlePlain,
      count: statsByTopic['sentence-completion'].total,
    },
    {
      id: 'word-relationships',
      label: showNikud
        ? TOPIC_META['word-relationships'].titleNikud
        : TOPIC_META['word-relationships'].titlePlain,
      count: statsByTopic['word-relationships'].total,
    },
  ];

  const sourceChoices: { id: SourceFilter; label: string }[] = [
    { id: 'all', label: 'כל החוברות' },
    { id: 'tirgul', label: 'תרגול מקדים' },
    { id: 'mini', label: 'מיני-סימולציות' },
    { id: 'full', label: 'סימולציות מלאות' },
  ];

  const statusChoices: { id: StatusFilter; label: string }[] = [
    { id: 'all', label: 'כל השאלות' },
    { id: 'unanswered', label: 'שאלות חדשות שעוד לא נפתרו' },
    {
      id: 'mistakes',
      label: `בנק טעויות (${progress.mistakeIds.length})`,
    },
  ];

  const countChoices: { id: CountOption; label: string }[] = [
    { id: 5, label: '5' },
    { id: 10, label: '10' },
    { id: 15, label: '15' },
    { id: 30, label: '30' },
    { id: 'all', label: 'הכל' },
  ];

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          תרגול לפי נושא
        </h1>
        <p className="text-base text-slate-600">
          בחרו נושא, סינון ומספר שאלות. בכל שאלה תקבלו משוב מיידי והסבר מלא.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 space-y-6">
        <div className="space-y-2.5">
          <h2 className="text-sm font-semibold text-slate-700">1. בחרו נושא</h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {topicChoices.map((choice) => {
              const active = topicFilter === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => setTopicFilter(choice.id)}
                  className={`flex min-h-[52px] items-center justify-between rounded-xl border px-4 py-3 text-right transition-colors ${
                    active
                      ? 'border-blue-700 bg-blue-50 text-blue-950 font-semibold'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span>{choice.label}</span>
                  <span className="tabular-nums text-sm text-slate-500">
                    {choice.count} שאלות
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <div className="space-y-2.5">
            <h2 className="text-sm font-semibold text-slate-700">
              2. מקור השאלות
            </h2>
            <div className="flex flex-wrap gap-2">
              {sourceChoices.map((choice) => {
                const active = sourceFilter === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => setSourceFilter(choice.id)}
                    className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {choice.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-sm font-semibold text-slate-700">
              3. אילו שאלות לכלול
            </h2>
            <div className="flex flex-wrap gap-2">
              {statusChoices.map((choice) => {
                const active = statusFilter === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => setStatusFilter(choice.id)}
                    className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {choice.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <div className="space-y-2.5">
            <h2 className="text-sm font-semibold text-slate-700">
              4. כמה שאלות לתרגל
            </h2>
            <div className="flex flex-wrap gap-2">
              {countChoices.map((choice) => {
                const active = countOption === choice.id;
                return (
                  <button
                    key={String(choice.id)}
                    type="button"
                    onClick={() => setCountOption(choice.id)}
                    className={`min-h-[44px] min-w-[52px] rounded-lg border px-3.5 py-2 text-sm font-semibold tabular-nums transition-colors ${
                      active
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {choice.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-sm font-semibold text-slate-700">
              5. סדר השאלות
            </h2>
            <button
              type="button"
              onClick={() => setShuffle((prev) => !prev)}
              aria-pressed={shuffle}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                shuffle
                  ? 'border-blue-700 bg-blue-50 text-blue-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Shuffle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{shuffle ? 'סדר מעורבב (מומלץ)' : 'סדר החוברת המקורי'}</span>
            </button>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6">
          {matchingQuestions.length > 0 ? (
            <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
              <div className="text-sm text-slate-600">
                נמצאו{' '}
                <span className="tabular-nums font-bold text-slate-900">
                  {matchingQuestions.length}
                </span>{' '}
                שאלות מתאימות · התרגול יכלול{' '}
                <span className="tabular-nums font-bold text-slate-900">
                  {effectiveCount}
                </span>{' '}
                שאלות
              </div>
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
              >
                <span>התחל תרגול</span>
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-[#FAF9F6] p-4 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <p className="font-semibold text-slate-900">
                  {statusFilter === 'mistakes'
                    ? 'אין כרגע טעויות שמורות בסינון שבחרתם — כל הכבוד!'
                    : statusFilter === 'unanswered'
                      ? 'פתרתם את כל השאלות בסינון שבחרתם!'
                      : 'לא נמצאו שאלות התואמות לסינון שבחרתם.'}
                </p>
                <p className="text-sm text-slate-600">
                  אפשר לעבור לתרגול כל השאלות כדי לחזק את המיומנות.
                </p>
              </div>
              <button
                type="button"
                onClick={resetToAll}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>הצג את כל השאלות</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
