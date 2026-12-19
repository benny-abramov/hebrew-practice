import { SourceId, TopicId } from '../types/quiz';

export const HEBREW_LETTERS: readonly ['א', 'ב', 'ג', 'ד'] = ['א', 'ב', 'ג', 'ד'];

/**
 * Strips Hebrew Niqqud (cantillation + vowel diacritics, U+0591..U+05C7)
 * when the pupil toggles off Nikud for unpointed reading practice.
 */
export function formatHebrewText(text: string, showNikud: boolean): string {
  if (showNikud) return text;
  return text.replace(/[\u0591-\u05C7]/g, '');
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface TopicMeta {
  id: TopicId;
  titleNikud: string;
  titlePlain: string;
  shortDesc: string;
  strategyOneLiner: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  progressFill: string;
}

export const TOPIC_META: Record<TopicId, TopicMeta> = {
  'odd-one-out': {
    id: 'odd-one-out',
    titleNikud: 'יוֹצֵא דֹּפֶן',
    titlePlain: 'יוצא דופן',
    shortDesc: 'מוצאים את המילה היחידה שלא שייכת לקבוצה של שלוש המילים האחרות.',
    strategyOneLiner: 'חפשו מה משותף לשלוש מילים יחד — המילה הרביעית היא יוצאת הדופן.',
    accentBg: 'bg-amber-50/70',
    accentBorder: 'border-amber-200',
    accentText: 'text-amber-800',
    progressFill: 'bg-amber-600',
  },
  'sentence-completion': {
    id: 'sentence-completion',
    titleNikud: 'הַשְׁלָמַת מִשְׁפָּטִים',
    titlePlain: 'השלמת משפטים',
    shortDesc: 'בוחרים את המילה או זוג המילים שמשלימים את המשפט בצורה הכי הגיונית.',
    strategyOneLiner: 'שימו לב למילות קישור כמו "למרות", "אבל" ו"לכן", והציבו כל אפשרות במשפט.',
    accentBg: 'bg-blue-50/70',
    accentBorder: 'border-blue-200',
    accentText: 'text-blue-800',
    progressFill: 'bg-blue-700',
  },
  'word-relationships': {
    id: 'word-relationships',
    titleNikud: 'יַחֲסֵי מִלִּים',
    titlePlain: 'יחסי מילים',
    shortDesc: 'מגלים את הקשר בין שתי מילים ומוצאים מילה או זוג עם אותו קשר בדיוק.',
    strategyOneLiner: 'בנו משפט קצר שמחבר בין שתי המילים הנתונות, ובדקו איזו תשובה מתאימה לאותו משפט.',
    accentBg: 'bg-emerald-50/70',
    accentBorder: 'border-emerald-200',
    accentText: 'text-emerald-800',
    progressFill: 'bg-emerald-600',
  },
};

export const SOURCE_LABELS: Record<SourceId, string> = {
  tirgul: 'חוברת תרגול',
  'mini-1': 'מיני-סימולציה 1',
  'mini-2': 'מיני-סימולציה 2',
  'mini-3': 'מיני-סימולציה 3',
  'mini-4': 'מיני-סימולציה 4',
  'mini-5': 'מיני-סימולציה 5',
  'full-1': 'סימולציה מלאה 1',
  'full-2': 'סימולציה מלאה 2',
  'full-3': 'סימולציה מלאה 3',
};

/**
 * Splits a sentence with ______ placeholders into text segments,
 * and splits a multi-blank option ("מילה א, מילה ב") into filling parts.
 */
export function getOptionFillParts(option: string, blankCount: number): string[] {
  if (blankCount <= 1) return [option];
  const parts = option.split(',').map((p) => p.trim());
  if (parts.length === blankCount) return parts;
  return [option];
}
