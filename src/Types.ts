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

export interface Mission {
  id: number;
  title: string;
  hint: string;
  reward: number;
  status: MissionStatus;
  from: PlayerId;
}

export type NewMission = Pick<Mission, "title" | "hint" | "reward">;
