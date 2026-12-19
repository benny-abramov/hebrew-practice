import { ArrowLeft, BookOpenCheck, CheckCircle2, Users } from 'lucide-react';
import { TopicId } from '../types/quiz';
import { GOLDEN_RULES, TOPIC_GUIDES } from '../data/questions';
import { HEBREW_LETTERS, TOPIC_META, formatHebrewText } from '../utils/hebrew';

interface TipsViewProps {
  showNikud: boolean;
  largeText: boolean;
  onStartPractice: (topic?: TopicId) => void;
}

const PARENT_TIPS = [
  'מומלץ להתחיל להתכונן מראש ובקצב רגוע, ולא לחכות לקבלת מכתב הזימון למבחן.',
  'בתחילת כל נושא, פתרו יחד את השאלה הראשונה או השנייה כדי לוודא שהילד או הילדה מבינים את אופן החשיבה — ולאחר מכן אפשרו להם לתרגל באופן עצמאי.',
  'בזמן סימולציה, השתדלו שלא לעזור בתוכן השאלות; הזכירו להם להשתמש בכללי הזהב (קריאת כל התשובות, ניחוש מושכל ובדיקה שלא דולגו שאלות).',
  'החלק המילולי עשיר במילים נרדפות, פתגמים וביטויים חדשים — כדאי לחזור על בנק הטעויות ולשוחח על מילים שלא היו מוכרות.',
  'מומלץ לעבור בהדרגה: קודם תרגול לפי נושאים, אחר כך מיני-סימולציות קצרות, ורק לאחר מכן סימולציות מלאות.',
];

export function TipsView({
  showNikud,
  largeText,
  onStartPractice,
}: TipsViewProps) {
  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-sm font-semibold text-blue-700">
          אסטרטגיות למבחן שלב ב׳
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
          כללי הזהב ושיטות פתרון בעברית
        </h1>
        <p className="mt-2 max-w-3xl text-base leading-relaxed text-slate-600">
          היכרות עם מבנה השאלות וכללי העבודה במבחן אמריקאי עוזרת לשמור על רוגע,
          להימנע מטעויות חוסר תשומת לב ולהוציא את המיטב ממה שיודעים.
        </p>
      </section>

      {/* 5 Golden Rules */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">
          חמשת כללי הזהב לשאלון רב-ברירה
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {GOLDEN_RULES.map((rule) => (
            <article
              key={rule.number}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-base font-bold text-blue-700 tabular-nums">
                  {rule.number}
                </span>
                <h3 className="text-base font-bold text-slate-900">
                  {rule.title}
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {rule.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Topic Strategy Guides with Worked Examples */}
      <section className="space-y-5">
        <div className="flex items-center gap-2">
          <BookOpenCheck className="h-5 w-5 text-blue-700" />
          <h2 className="text-xl font-bold text-slate-900">
            איך פותרים כל נושא? שלבים ודוגמה מוסברת
          </h2>
        </div>

        <div className="space-y-5">
          {TOPIC_GUIDES.map((guide) => {
            const meta = TOPIC_META[guide.topic];
            return (
              <article
                key={guide.topic}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {showNikud ? meta.titleNikud : meta.titlePlain}
                    </h3>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {meta.shortDesc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartPractice(guide.topic)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition-colors hover:border-blue-700 hover:bg-blue-50 hover:text-blue-800"
                  >
                    <span>לתרגול הנושא</span>
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {/* Steps */}
                  <div className="space-y-2.5">
                    <p className="text-sm font-bold text-slate-900">
                      צעדים לפתרון:
                    </p>
                    <ol className="space-y-2 text-sm leading-relaxed text-slate-700">
                      {guide.steps.map((step, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700 tabular-nums">
                            {i + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Worked Example */}
                  <div className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-4 sm:p-5">
                    <p className="text-xs font-semibold text-slate-500">
                      דוגמה פתורה
                    </p>
                    <p
                      className={`mt-2 font-bold text-slate-900 ${
                        showNikud ? 'nikud-text' : 'leading-relaxed'
                      } ${largeText ? 'text-lg' : 'text-base'}`}
                    >
                      {formatHebrewText(guide.examplePrompt, showNikud)}
                    </p>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {guide.exampleOptions.map((opt, idx) => {
                        const isAnswer = opt === guide.exampleAnswer;
                        return (
                          <div
                            key={idx}
                            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                              isAnswer
                                ? 'border-emerald-300 bg-emerald-50 font-bold text-emerald-900'
                                : 'border-slate-200 bg-white text-slate-700'
                            }`}
                          >
                            <span className="font-bold">
                              {HEBREW_LETTERS[idx]}.
                            </span>
                            <span className={showNikud ? 'nikud-option' : ''}>
                              {formatHebrewText(opt, showNikud)}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-3 flex items-start gap-2 border-t border-slate-200 pt-3 text-sm text-emerald-900">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                      <p className="leading-relaxed">
                        <strong>התשובה הנכונה: </strong>
                        {formatHebrewText(guide.exampleAnswer, showNikud)} —{' '}
                        {guide.exampleExplanation}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Parent Guidance */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              המלצות לתרגול בבית (להורים)
            </h2>
            <p className="text-xs text-slate-500">
              מתוך הנחיות ההכנה למבחן שלב ב׳ לכיתה ב׳
            </p>
          </div>
        </div>

        <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-700">
          {PARENT_TIPS.map((tip, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-700"
                aria-hidden="true"
              />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
