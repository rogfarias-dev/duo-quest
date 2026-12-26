import type { Mission } from "../types";

export const MOCK_MISSIONS: Mission[] = [
  {
    id: 1,
    title: "Leve um docinho pra mim",
    hint: "Açaí com nutella, por favor!",
    hearts: 3,
    status: "aberta",
    from: "a",
  },
  {
    id: 2,
    title: "Lave a louça do jantar",
    hint: "Sem deixar de molho até amanhã",
    hearts: 2,
    status: "em_revisao",
    from: "a",
  },
  {
    id: 3,
    title: "Escolha o filme da noite",
    hint: "Nada de terror, combinado?",
    hearts: 1,
    status: "aberta",
    from: "b",
  },
];
