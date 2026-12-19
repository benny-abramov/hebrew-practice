import { BookOpen, ClipboardCheck, Home, Lightbulb, PenTool } from 'lucide-react';
import type { AppView } from '../types/quiz';

interface TopBarProps {
  currentView: AppView['name'];
  showNikud: boolean;
  largeText: boolean;
  onNavigate: (target: 'home' | 'practice-setup' | 'simulations' | 'tips') => void;
  onToggleNikud: () => void;
  onToggleLargeText: () => void;
}

const NAV_ITEMS: {
  id: 'home' | 'practice-setup' | 'simulations' | 'tips';
  label: string;
  matchViews: AppView['name'][];
  icon: typeof Home;
}[] = [
  { id: 'home', label: 'ראשי', matchViews: ['home'], icon: Home },
  {
    id: 'practice-setup',
    label: 'תרגול',
    matchViews: ['practice-setup', 'practice-run'],
    icon: PenTool,
  },
  {
    id: 'simulations',
    label: 'סימולציות',
    matchViews: ['simulations', 'simulation-run'],
    icon: ClipboardCheck,
  },
  { id: 'tips', label: 'טיפים', matchViews: ['tips'], icon: Lightbulb },
];

export function TopBar({
  currentView,
  showNikud,
  largeText,
  onNavigate,
  onToggleNikud,
  onToggleLargeText,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex shrink-0 items-center gap-2.5 text-right focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 rounded-lg"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-lg font-bold text-slate-900 whitespace-nowrap">
              מילון חכם
            </span>
            <span className="hidden text-xs text-slate-500 sm:block whitespace-nowrap">
              הכנה לשלב ב׳ · כיתה ב׳
            </span>
          </span>
        </button>

        <nav
          aria-label="ניווט ראשי"
          className="hidden md:flex items-center gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.matchViews.includes(currentView);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-blue-50 text-blue-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleNikud}
            aria-pressed={showNikud}
            title={showNikud ? 'הסתר ניקוד' : 'הצג ניקוד'}
            className={`min-h-[44px] rounded-lg border px-3 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
              showNikud
                ? 'border-blue-700 bg-blue-700 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            נִיקּוּד
          </button>

          <button
            type="button"
            onClick={onToggleLargeText}
            aria-pressed={largeText}
            title={largeText ? 'גודל גופן רגיל' : 'הגדל גופן לקריאה נוחה'}
            className={`min-h-[44px] rounded-lg border px-3 py-1.5 text-sm font-bold whitespace-nowrap shrink-0 transition-colors ${
              largeText
                ? 'border-blue-700 bg-blue-700 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            א+
          </button>
        </div>
      </div>

      <nav
        aria-label="ניווט נייד"
        className="flex items-center justify-around border-t border-slate-200 bg-white px-2 py-1.5 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.matchViews.includes(currentView);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-blue-50 text-blue-800'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
