import { CheckCircle2, XCircle } from 'lucide-react';
import type { Question } from '../types/quiz';
import {
  HEBREW_LETTERS,
  SOURCE_LABELS,
  TOPIC_META,
  formatHebrewText,
  getOptionFillParts,
} from '../utils/hebrew';

interface QuestionCardProps {
  question: Question;
  selectedIndex: number | null;
  onSelect?: (index: 0 | 1 | 2 | 3) => void;
  revealed: boolean;
  showNikud: boolean;
  largeText: boolean;
  questionLabel?: string;
  disabled?: boolean;
}

export function QuestionCard({
  question,
  selectedIndex,
  onSelect,
  revealed,
  showNikud,
  largeText,
  questionLabel,
  disabled = false,
}: QuestionCardProps) {
  const topicMeta = TOPIC_META[question.topic];
  const isCorrect =
    selectedIndex !== null && selectedIndex === question.correctIndex;

  const promptSizeClass = largeText
    ? 'text-2xl sm:text-[1.7rem]'
    : 'text-xl sm:text-2xl';
  const optionSizeClass = largeText
    ? 'text-xl sm:text-[1.35rem]'
    : 'text-lg sm:text-xl';

  const renderSentencePrompt = () => {
    const formattedPrompt = formatHebrewText(question.prompt, showNikud);
    const segments = formattedPrompt.split(/_{2,}/g);
    const blankCount = segments.length - 1;

    if (blankCount <= 0) {
      return (
        <p
          className={`nikud-text font-medium text-slate-900 ${promptSizeClass}`}
        >
          {formattedPrompt}
        </p>
      );
    }

    const activeOptionIndex =
      selectedIndex !== null
        ? selectedIndex
        : revealed
          ? question.correctIndex
          : null;

    const fillParts =
      activeOptionIndex !== null
        ? getOptionFillParts(
            formatHebrewText(question.options[activeOptionIndex], showNikud),
            blankCount,
          )
        : [];

    const blankToneClass =
      activeOptionIndex === null
        ? 'border-slate-400 text-slate-400'
        : revealed
          ? selectedIndex === question.correctIndex
            ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
            : selectedIndex === null
              ? 'border-blue-600 bg-blue-50 text-blue-900'
              : 'border-rose-600 bg-rose-50 text-rose-900'
          : 'border-blue-600 bg-blue-50 text-blue-900';

    return (
      <p className={`nikud-text font-medium text-slate-900 ${promptSizeClass}`}>
        {segments.map((segment, idx) => (
          <span key={idx}>
            {segment}
            {idx < blankCount && (
              <span
                className={`mx-1 inline-block min-w-[4.5rem] border-b-2 px-2 py-0.5 text-center font-bold rounded-t-md transition-colors ${blankToneClass}`}
              >
                {fillParts[idx] ? fillParts[idx] : '\u00A0\u00A0\u00A0\u00A0'}
              </span>
            )}
          </span>
        ))}
      </p>
    );
  };

  const renderAnalogyPrompt = () => {
    const analogy = question.analogy;
    if (!analogy) {
      return (
        <p
          className={`nikud-text font-medium text-slate-900 ${promptSizeClass}`}
        >
          {formatHebrewText(question.prompt, showNikud)}
        </p>
      );
    }

    const pairA0 = formatHebrewText(analogy.pairA[0], showNikud);
    const pairA1 = formatHebrewText(analogy.pairA[1], showNikud);

    if (analogy.format === 'complete-pair' && analogy.pairBFirst) {
      const pairB0 = formatHebrewText(analogy.pairBFirst, showNikud);
      const activeText =
        selectedIndex !== null
          ? formatHebrewText(question.options[selectedIndex], showNikud)
          : revealed
            ? formatHebrewText(
                question.options[question.correctIndex],
                showNikud,
              )
            : '?';

      const slotClass =
        selectedIndex === null && !revealed
          ? 'border-dashed border-blue-400 bg-blue-50/50 text-blue-700'
          : revealed
            ? selectedIndex === question.correctIndex
              ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
              : selectedIndex === null
                ? 'border-blue-600 bg-blue-50 text-blue-900'
                : 'border-rose-600 bg-rose-50 text-rose-900'
            : 'border-blue-600 bg-blue-50 text-blue-900';

      return (
        <div className="space-y-4">
          <p className="text-sm font-medium text-slate-600">
            מצאו את הקשר בין המילים בזוג הראשון והשלימו את המילה החסרה בזוג
            השני:
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 rounded-xl border border-slate-200 bg-[#FAF9F6] px-4 py-6 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <span
                className={`nikud-option rounded-lg border border-slate-200 bg-white px-4 py-2 font-bold text-slate-900 ${promptSizeClass}`}
              >
                {pairA0}
              </span>
              <span className="text-xl font-bold text-slate-400">:</span>
              <span
                className={`nikud-option rounded-lg border border-slate-200 bg-white px-4 py-2 font-bold text-slate-900 ${promptSizeClass}`}
              >
                {pairA1}
              </span>
            </div>

            <span
              className="px-1 text-2xl font-bold text-blue-700"
              aria-label="כמו"
            >
              =
            </span>

            <div className="flex items-center gap-2 sm:gap-3">
              <span
                className={`nikud-option rounded-lg border border-slate-200 bg-white px-4 py-2 font-bold text-slate-900 ${promptSizeClass}`}
              >
                {pairB0}
              </span>
              <span className="text-xl font-bold text-slate-400">:</span>
              <span
                className={`nikud-option min-w-[4.5rem] rounded-lg border-2 px-4 py-2 text-center font-bold transition-colors ${slotClass} ${promptSizeClass}`}
              >
                {activeText}
              </span>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <p className="text-sm font-medium text-slate-600">
          מצאו את הזוג המקיים את אותו הקשר כמו הזוג הנתון:
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-xl border border-slate-200 bg-[#FAF9F6] px-5 py-6">
          <span
            className={`nikud-option rounded-lg border border-slate-200 bg-white px-5 py-2.5 font-bold text-slate-900 ${promptSizeClass}`}
          >
            {pairA0}
          </span>
          <span className="text-2xl font-bold text-blue-700">:</span>
          <span
            className={`nikud-option rounded-lg border border-slate-200 bg-white px-5 py-2.5 font-bold text-slate-900 ${promptSizeClass}`}
          >
            {pairA1}
          </span>
        </div>
      </div>
    );
  };

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5 text-sm text-slate-500">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-semibold text-slate-800">
            {showNikud ? topicMeta.titleNikud : topicMeta.titlePlain}
          </span>
          <span aria-hidden="true">·</span>
          <span>{SOURCE_LABELS[question.source]}</span>
          {questionLabel && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-medium text-slate-700">
                {questionLabel}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="mb-6">
        {question.topic === 'sentence-completion' ? (
          renderSentencePrompt()
        ) : question.topic === 'word-relationships' ? (
          renderAnalogyPrompt()
        ) : (
          <p
            className={`nikud-text font-semibold text-slate-900 ${promptSizeClass}`}
          >
            {formatHebrewText(question.prompt, showNikud)}
          </p>
        )}
      </div>

      <div
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        role="radiogroup"
        aria-label="אפשרויות תשובה"
      >
        {question.options.map((option, idx) => {
          const optionIndex = idx as 0 | 1 | 2 | 3;
          const isSelected = selectedIndex === optionIndex;
          const isCorrectOption = question.correctIndex === optionIndex;

          let buttonStyle =
            'border-slate-200 bg-white text-slate-900 hover:border-blue-400 hover:bg-blue-50/40';
          let badgeStyle = 'border-slate-200 bg-slate-50 text-slate-700';

          if (revealed) {
            if (isCorrectOption) {
              buttonStyle =
                'border-emerald-600 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-600';
              badgeStyle = 'border-emerald-600 bg-emerald-600 text-white';
            } else if (isSelected && !isCorrectOption) {
              buttonStyle =
                'border-rose-600 bg-rose-50 text-rose-950 ring-1 ring-rose-600';
              badgeStyle = 'border-rose-600 bg-rose-600 text-white';
            } else {
              buttonStyle =
                'border-slate-200 bg-slate-50/60 text-slate-500';
              badgeStyle = 'border-slate-200 bg-white text-slate-400';
            }
          } else if (isSelected) {
            buttonStyle =
              'border-blue-700 bg-blue-50 text-blue-950 ring-1 ring-blue-700';
            badgeStyle = 'border-blue-700 bg-blue-700 text-white';
          }

          const isInteractive = Boolean(onSelect) && !disabled;

          return (
            <button
              key={optionIndex}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={!isInteractive}
              onClick={() => onSelect?.(optionIndex)}
              className={`flex min-h-[60px] w-full items-center gap-3.5 rounded-xl border px-4 py-3 text-right transition-colors ${buttonStyle} ${
                isInteractive
                  ? 'cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2'
                  : 'cursor-default'
              }`}
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-base font-bold transition-colors ${badgeStyle}`}
              >
                {HEBREW_LETTERS[optionIndex]}׳
              </span>
              <span
                className={`nikud-option flex-1 font-medium ${optionSizeClass}`}
              >
                {formatHebrewText(option, showNikud)}
              </span>
              {revealed && isCorrectOption && (
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-emerald-700"
                  aria-label="תשובה נכונה"
                />
              )}
              {revealed && isSelected && !isCorrectOption && (
                <XCircle
                  className="h-5 w-5 shrink-0 text-rose-700"
                  aria-label="תשובה שגויה"
                />
              )}
            </button>
          );
        })}
      </div>

      {revealed && (
        <div
          className={`mt-6 rounded-xl border p-4 sm:p-5 ${
            selectedIndex === null
              ? 'border-slate-200 bg-slate-50 text-slate-900'
              : isCorrect
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                : 'border-rose-200 bg-rose-50/70 text-rose-950'
          }`}
        >
          <div className="mb-2 flex items-center gap-2 font-bold">
            {selectedIndex === null ? (
              <span className="text-slate-800">
                לא סומנה תשובה — התשובה הנכונה היא{' '}
                {HEBREW_LETTERS[question.correctIndex]}׳ (
                {formatHebrewText(
                  question.options[question.correctIndex],
                  showNikud,
                )}
                )
              </span>
            ) : isCorrect ? (
              <>
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <span className="text-emerald-900">✓ תשובה נכונה</span>
              </>
            ) : (
              <>
                <XCircle
                  className="h-5 w-5 shrink-0 text-rose-700"
                  aria-hidden="true"
                />
                <span className="text-rose-900">
                  ✗ לא בדיוק — התשובה הנכונה היא{' '}
                  {HEBREW_LETTERS[question.correctIndex]}׳ (
                  {formatHebrewText(
                    question.options[question.correctIndex],
                    showNikud,
                  )}
                  )
                </span>
              </>
            )}
          </div>
          <p
            className={`nikud-text text-slate-800 ${
              largeText ? 'text-lg' : 'text-base'
            }`}
          >
            {formatHebrewText(question.explanation, showNikud)}
          </p>
        </div>
      )}
    </article>
  );
}
