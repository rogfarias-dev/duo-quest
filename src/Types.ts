export type PlayerId = "a" | "b";

export type PlayerColor = "rosa" | "azul";

export interface Profile {
  name: string;
  color: PlayerColor;
}

/** Dados de exibição de cada lado do casal na versão local do app. */
export interface PlayerProfile extends Profile {
  id: PlayerId;
}

export type MissionStatus = "aberta" | "em_revisao" | "aprovada";

/** Valor permitido para uma missão: 1, 2 ou 3 corações. */
export type MissionHearts = 1 | 2 | 3;

export interface Mission {
  id: number;
  title: string;
  hint: string;
  hearts: MissionHearts;
  status: MissionStatus;
  from: PlayerId;
}

export type NewMission = Pick<Mission, "title" | "hint" | "hearts">;
