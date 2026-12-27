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

export interface AppSettings {
  vibrationOnComplete: boolean;
  soundsEnabled: boolean;
  missionNotifications: boolean;
  defaultMissionHearts: MissionHearts;
}

export interface Mission {
  id: number;
  title: string;
  hint: string;
  hearts: MissionHearts;
  status: MissionStatus;
  from: PlayerId;
  createdAt: string;
  completedAt: string | null;
  approvedAt: string | null;
  favoriteBy: PlayerId[];
}

export type NewMission = Pick<Mission, "title" | "hint" | "hearts">;


/** Ícones disponíveis para um prêmio (ver lib/rewardIcons.ts). */
export type RewardIconId =
  | "presente"
  | "cinema"
  | "serie"
  | "cafe"
  | "pizza"
  | "refeicao"
  | "massagem"
  | "descanso"
  | "limpeza";

/** Prêmio oferecido por um dos participantes do casal. */
export interface Reward {
  id: number;
  title: string;
  cost: number;
  /** Vazio = ícone deduzido pelo título. */
  icon?: RewardIconId;
  offeredBy: PlayerId;
  active: boolean;
  createdAt: string;
}

export interface NewReward {
  title: string;
  cost: number;
  icon?: RewardIconId;
}

export type RedemptionStatus = "pendente" | "entregue";

/** O custo pago fica congelado no resgate, mesmo que o prêmio mude depois. */
export interface Redemption {
  id: number;
  rewardId: number;
  redeemedBy: PlayerId;
  costPaid: number;
  status: RedemptionStatus;
  createdAt: string;
  deliveredAt: string | null;
}
