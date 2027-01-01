import { createContext } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { AppSettings, PlayerId, PlayerProfile, Profile } from "../types";
import type { useMissions } from "../hooks/useMissions";
import type { useRewards } from "../hooks/useRewards";

/**
 * Contrato único do estado compartilhado.
 * Os tipos dos hooks são combinados explicitamente para que toda propriedade
 * retornada por useMissions e useRewards também exista no contexto.
 */
export type AppContextValue =
  ReturnType<typeof useMissions> &
  ReturnType<typeof useRewards> & {
    profile: Profile | null;
    players: Record<PlayerId, PlayerProfile>;
    currentPlayer: PlayerId;
    setCurrentPlayer: (player: PlayerId) => void;
    loading: boolean;
    loadFailed: boolean;
    refreshAccount: () => Promise<void>;
    saveProfile: (profile: Profile) => Promise<void>;
    createCouple: () => Promise<string>;
    joinCouple: (code: string) => Promise<void>;
    isPaired: boolean;
    leaveCouple: () => Promise<void>;
    deleteMyData: () => Promise<void>;
    settings: AppSettings;
    setSettings: Dispatch<SetStateAction<AppSettings>>;
    resetSettings: () => void;
    playMissionCompletionFeedback: () => void;
    notifyNewMission: (title: string, senderName: string) => void;
  };

export const AppContext = createContext<AppContextValue | null>(null);
