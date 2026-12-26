import { createContext } from "react";
import type { PlayerId, PlayerProfile, Profile } from "../types";
import type { useMissions } from "../hooks/useMissions";
import type { useRewards } from "../hooks/useRewards";

export interface AppContextValue
  extends ReturnType<typeof useMissions>, ReturnType<typeof useRewards> {
  profile: Profile | null;
  players: Record<PlayerId, PlayerProfile>;
  currentPlayer: PlayerId;
  setCurrentPlayer: (player: PlayerId) => void;
  saveProfile: (profile: Profile) => void;
}

export const AppContext = createContext<AppContextValue | null>(null);
