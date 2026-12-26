import { createContext } from "react";
import type { PlayerId, PlayerProfile, Profile } from "../types";
import type { useMissions } from "../hooks/useMissions";

export interface AppContextValue extends ReturnType<typeof useMissions> {
  profile: Profile | null;
  players: Record<PlayerId, PlayerProfile>;
  currentPlayer: PlayerId;
  setCurrentPlayer: (player: PlayerId) => void;
  saveProfile: (profile: Profile) => void;
}

export const AppContext = createContext<AppContextValue | null>(null);
