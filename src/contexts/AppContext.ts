import { createContext } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { AppSettings, PlayerId, PlayerProfile, Profile } from "../types";
import type { useMissions } from "../hooks/useMissions";
import type { useRewards } from "../hooks/useRewards";

export interface AppContextValue
  extends ReturnType<typeof useMissions>, ReturnType<typeof useRewards> {
  profile: Profile | null;
  players: Record<PlayerId, PlayerProfile>;
  currentPlayer: PlayerId;
  setCurrentPlayer: (player: PlayerId) => void;
  saveProfile: (profile: Profile) => void;
  isPaired: boolean;
  completePairing: () => void;
  leaveCouple: () => void;
  changePartner: () => void;
  deleteMyData: () => void;
  settings: AppSettings;
  setSettings: Dispatch<SetStateAction<AppSettings>>;
  resetSettings: () => void;
  playMissionCompletionFeedback: () => void;
  notifyNewMission: (title: string, senderName: string) => void;
}

export const AppContext = createContext<AppContextValue | null>(null);
