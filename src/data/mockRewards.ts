import type { Reward } from "../types";

/** Prêmios de demonstração para os dois lados, sem depender do perfil. */
export const MOCK_REWARDS: Reward[] = [
  {
    id: "1",
    title: "Noite de cinema",
    cost: 30,
    offeredBy: "b",
    active: true,
    createdAt: "2026-12-01T12:00:00.000Z",
  },
  {
    id: "2",
    title: "Café especial",
    cost: 15,
    offeredBy: "b",
    active: true,
    createdAt: "2026-12-02T12:00:00.000Z",
  },
  {
    id: "3",
    title: "Massagem nos pés",
    cost: 40,
    offeredBy: "b",
    active: true,
    createdAt: "2026-12-03T12:00:00.000Z",
  },
  {
    id: "4",
    title: "Escolher o jantar",
    cost: 25,
    offeredBy: "b",
    active: true,
    createdAt: "2026-12-04T12:00:00.000Z",
  },
  {
    id: "5",
    title: "Dia sem louça",
    cost: 60,
    offeredBy: "b",
    active: true,
    createdAt: "2026-12-05T12:00:00.000Z",
  },
  {
    id: "6",
    title: "Escolher a série da noite",
    cost: 20,
    offeredBy: "a",
    active: true,
    createdAt: "2026-12-06T12:00:00.000Z",
  },
  {
    id: "7",
    title: "Pizza por minha conta",
    cost: 35,
    offeredBy: "a",
    active: true,
    createdAt: "2026-12-07T12:00:00.000Z",
  },
];

export interface RewardSuggestion {
  id: string;
  title: string;
  cost: number;
}

/** Sugestões alinhadas ao protótipo da aba Recompensas. */
export const REWARD_SUGGESTIONS: RewardSuggestion[] = [
  { id: "jantar-romantico", title: "Jantar romântico", cost: 50 },
  { id: "dia-spa", title: "Dia de spa em casa", cost: 70 },
  { id: "cafe-manha", title: "Café da manhã na cama", cost: 45 },
];
