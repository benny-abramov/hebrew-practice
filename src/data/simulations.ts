import type {SimulationDef} from '../types/quiz';

function makeIds(prefix: string, count: number): string[] {
  return Array.from({length: count}, (_, i) => `${prefix}-${i + 1}`);
}

const MINI_SIMULATIONS: SimulationDef[] = [1, 2, 3, 4, 5].map((num) => ({
  id: `mini-${num}`,
  kind: 'mini',
  title: `מיני-סימולציה ${num}`,
  subtitle: '15 שאלות מילוליות · 3 פרקים קצרים',
  totalMinutes: 12,
  chapters: [
    {
      id: `mini-${num}-odd`,
      title: 'פרק א׳: יוֹצֵא דֹּפֶן',
      topic: 'odd-one-out',
      recommendedMinutes: 4,
      questionIds: makeIds(`odd-m${num}`, 5),
    },
    {
      id: `mini-${num}-sc`,
      title: 'פרק ב׳: הַשְׁלָמַת מִשְׁפָּטִים',
      topic: 'sentence-completion',
      recommendedMinutes: 4,
      questionIds: makeIds(`sc-m${num}`, 5),
    },
    {
      id: `mini-${num}-wr`,
      title: 'פרק ג׳: יַחֲסֵי מִלִּים',
      topic: 'word-relationships',
      recommendedMinutes: 4,
      questionIds: makeIds(`wr-m${num}`, 5),
    },
  ],
}));

const FULL_SIMULATIONS: SimulationDef[] = [1, 2, 3].map((num) => ({
  id: `full-${num}`,
  kind: 'full',
  title: `סימולציה מלאה ${num}`,
  subtitle: '27 שאלות מילוליות · 2 פרקים במתכונת המבחן',
  totalMinutes: 18,
  chapters: [
    {
      id: `full-${num}-sc`,
      title: 'פרק א׳: הַשְׁלָמַת מִשְׁפָּטִים',
      topic: 'sentence-completion',
      recommendedMinutes: 10,
      questionIds: makeIds(`sc-f${num}`, 15),
    },
    {
      id: `full-${num}-wr`,
      title: 'פרק ב׳: יַחֲסֵי מִלִּים',
      topic: 'word-relationships',
      recommendedMinutes: 8,
      questionIds: makeIds(`wr-f${num}`, 12),
    },
  ],
}));

export const SIMULATIONS: SimulationDef[] = [
  ...MINI_SIMULATIONS,
  ...FULL_SIMULATIONS,
];

export function getSimulationById(id: string): SimulationDef | undefined {
  return SIMULATIONS.find((sim) => sim.id === id);
}
