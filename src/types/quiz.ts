export type TopicId = 'odd-one-out' | 'sentence-completion' | 'word-relationships';

export type SourceId =
  | 'tirgul'
  | 'mini-1'
  | 'mini-2'
  | 'mini-3'
  | 'mini-4'
  | 'mini-5'
  | 'full-1'
  | 'full-2'
  | 'full-3';

export type AnalogyFormat = 'complete-pair' | 'match-pair';

export interface AnalogyData {
  format: AnalogyFormat;
  pairA: [string, string];
  pairBFirst?: string;
}

export interface Question {
  id: string;
  topic: TopicId;
  source: SourceId;
  sourceNumber: number;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  hint: string;
  analogy?: AnalogyData;
  /** If this exact question also appears in another PDF set, link to canonical ID to avoid duplicates in Topic Practice */
  duplicateOf?: string;
}

export interface SimulationChapter {
  id: string;
  title: string;
  topic: TopicId;
  recommendedMinutes: number;
  questionIds: string[];
}

export interface SimulationDef {
  id: string;
  kind: 'mini' | 'full';
  title: string;
  subtitle: string;
  totalMinutes: number;
  chapters: SimulationChapter[];
}

export interface QuestionRecord {
  attempts: number;
  correctCount: number;
  lastCorrect: boolean;
  lastAnsweredAt: number;
}

export interface SimulationAttempt {
  id: string;
  simulationId: string;
  completedAt: number;
  score: number;
  total: number;
  durationSeconds: number;
  byTopic: Partial<Record<TopicId, { correct: number; total: number }>>;
}

export interface ProgressState {
  records: Record<string, QuestionRecord>;
  mistakeIds: string[];
  simulationHistory: SimulationAttempt[];
  streakDays: number;
  lastPracticeDate: string | null;
  todayCount: number;
  preferences: {
    showNikud: boolean;
    largeText: boolean;
  };
}

export type AppView =
  | { name: 'home' }
  | { name: 'practice-setup'; initialTopic?: TopicId; onlyMistakes?: boolean }
  | {
      name: 'practice-run';
      title: string;
      questions: Question[];
      isMistakeMode?: boolean;
    }
  | { name: 'simulations' }
  | { name: 'simulation-run'; simulationId: string; timed: boolean }
  | { name: 'tips' };
