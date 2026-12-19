import {useCallback, useEffect, useMemo, useState} from 'react';
import {PRACTICE_QUESTIONS, QUESTION_BY_ID} from '../data/questions';
import type {
  ProgressState,
  SimulationAttempt,
  TopicId,
} from '../types/quiz';

const STORAGE_KEY = 'milon-chacham-progress-v1';

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const DEFAULT_STATE: ProgressState = {
  records: {},
  mistakeIds: [],
  simulationHistory: [],
  streakDays: 0,
  lastPracticeDate: null,
  todayCount: 0,
  preferences: {
    showNikud: true,
    largeText: false,
  },
};

function loadInitialState(): ProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    const today = getTodayKey();
    const yesterday = getYesterdayKey();
    const lastDate = parsed.lastPracticeDate ?? null;

    const validMistakes = Array.isArray(parsed.mistakeIds)
      ? parsed.mistakeIds.filter((id) => Boolean(QUESTION_BY_ID[id]))
      : [];

    const todayCount = lastDate === today ? (parsed.todayCount ?? 0) : 0;
    const streakDays =
      lastDate === today || lastDate === yesterday
        ? (parsed.streakDays ?? 0)
        : 0;

    return {
      records: parsed.records ?? {},
      mistakeIds: validMistakes,
      simulationHistory: Array.isArray(parsed.simulationHistory)
        ? parsed.simulationHistory
        : [],
      streakDays,
      lastPracticeDate: lastDate,
      todayCount,
      preferences: {
        showNikud: parsed.preferences?.showNikud ?? true,
        largeText: parsed.preferences?.largeText ?? false,
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export interface TopicStats {
  total: number;
  answered: number;
  mastered: number;
  mistakes: number;
  accuracy: number;
}

export function useProgress() {
  const [state, setState] = useState<ProgressState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  const recordAnswer = useCallback((questionId: string, isCorrect: boolean) => {
    const canonicalId = QUESTION_BY_ID[questionId]?.duplicateOf ?? questionId;
    const today = getTodayKey();
    const yesterday = getYesterdayKey();

    setState((prev) => {
      const existing = prev.records[canonicalId];
      const nextRecord = {
        attempts: (existing?.attempts ?? 0) + 1,
        correctCount: (existing?.correctCount ?? 0) + (isCorrect ? 1 : 0),
        lastCorrect: isCorrect,
        lastAnsweredAt: Date.now(),
      };

      const nextMistakes = isCorrect
        ? prev.mistakeIds.filter((id) => id !== canonicalId)
        : prev.mistakeIds.includes(canonicalId)
          ? prev.mistakeIds
          : [...prev.mistakeIds, canonicalId];

      let nextStreak = prev.streakDays;
      let nextTodayCount = prev.todayCount;

      if (prev.lastPracticeDate === today) {
        nextTodayCount = prev.todayCount + 1;
      } else if (prev.lastPracticeDate === yesterday) {
        nextStreak = prev.streakDays + 1;
        nextTodayCount = 1;
      } else {
        nextStreak = 1;
        nextTodayCount = 1;
      }

      return {
        ...prev,
        records: {
          ...prev.records,
          [canonicalId]: nextRecord,
        },
        mistakeIds: nextMistakes,
        streakDays: nextStreak,
        lastPracticeDate: today,
        todayCount: nextTodayCount,
      };
    });
  }, []);

  const recordSimulationAttempt = useCallback((attempt: SimulationAttempt) => {
    setState((prev) => ({
      ...prev,
      simulationHistory: [attempt, ...prev.simulationHistory].slice(0, 50),
    }));
  }, []);

  const toggleNikud = useCallback(() => {
    setState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        showNikud: !prev.preferences.showNikud,
      },
    }));
  }, []);

  const toggleLargeText = useCallback(() => {
    setState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        largeText: !prev.preferences.largeText,
      },
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_STATE,
      preferences: prev.preferences,
    }));
  }, []);

  const statsByTopic = useMemo(() => {
    const topics: TopicId[] = [
      'odd-one-out',
      'sentence-completion',
      'word-relationships',
    ];

    const result = {} as Record<TopicId, TopicStats>;

    for (const topic of topics) {
      const qs = PRACTICE_QUESTIONS.filter((q) => q.topic === topic);
      let answered = 0;
      let mastered = 0;
      let totalAttempts = 0;
      let totalCorrect = 0;

      for (const q of qs) {
        const rec = state.records[q.id];
        if (rec) {
          answered += 1;
          if (rec.lastCorrect) mastered += 1;
          totalAttempts += rec.attempts;
          totalCorrect += rec.correctCount;
        }
      }

      const mistakes = state.mistakeIds.filter(
        (id) => QUESTION_BY_ID[id]?.topic === topic,
      ).length;

      result[topic] = {
        total: qs.length,
        answered,
        mastered,
        mistakes,
        accuracy:
          totalAttempts > 0
            ? Math.round((totalCorrect / totalAttempts) * 100)
            : 0,
      };
    }

    return result;
  }, [state.records, state.mistakeIds]);

  const overallStats = useMemo(() => {
    const total = PRACTICE_QUESTIONS.length;
    let answered = 0;
    let mastered = 0;
    for (const q of PRACTICE_QUESTIONS) {
      const rec = state.records[q.id];
      if (rec) {
        answered += 1;
        if (rec.lastCorrect) mastered += 1;
      }
    }
    const percent = total > 0 ? Math.round((mastered / total) * 100) : 0;
    return {
      total,
      answered,
      mastered,
      percent,
      mistakes: state.mistakeIds.length,
    };
  }, [state.records, state.mistakeIds]);

  return {
    progress: state,
    statsByTopic,
    overallStats,
    recordAnswer,
    recordSimulationAttempt,
    toggleNikud,
    toggleLargeText,
    resetProgress,
  };
}
