import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { getPlayersForProfile } from "../data/players";
import { useMissions } from "../hooks/useMissions";
import { useRewards } from "../hooks/useRewards";
import type { PlayerId, PlayerColor, Profile } from "../types";
import { AppContext } from "./AppContext";

const PROFILE_STORAGE_KEY = "duo-quest:profile";

function isPlayerColor(value: unknown): value is PlayerColor {
  return value === "rosa" || value === "azul";
}

function readStoredProfile(): Profile | null {
  try {
    const stored = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!stored) return null;

    const parsed: unknown = JSON.parse(stored);
    if (typeof parsed !== "object" || parsed === null) return null;

    const candidate = parsed as Record<string, unknown>;
    if (
      typeof candidate.name !== "string" ||
      candidate.name.trim().length === 0 ||
      candidate.name.trim().length > 20 ||
      !isPlayerColor(candidate.color)
    ) {
      return null;
    }

    return {
      name: candidate.name.trim(),
      color: candidate.color,
    };
  } catch {
    // O app continua utilizável mesmo se o navegador bloquear o localStorage.
    return null;
  }
}

interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const [profile, setProfile] = useState<Profile | null>(readStoredProfile);
  const [currentPlayer, setCurrentPlayer] = useState<PlayerId>("a");
  const missionsApi = useMissions();
  const rewardsApi = useRewards(missionsApi.heartsOf);

  const players = useMemo(() => getPlayersForProfile(profile), [profile]);

  const saveProfile = useCallback((nextProfile: Profile) => {
    const normalizedProfile: Profile = {
      name: nextProfile.name.trim().slice(0, 20),
      color: nextProfile.color,
    };

    setProfile(normalizedProfile);
    setCurrentPlayer("a");
  }, []);

  useEffect(() => {
    try {
      if (profile) {
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
      } else {
        localStorage.removeItem(PROFILE_STORAGE_KEY);
      }
    } catch {
      // A sessão segue em memória quando o armazenamento local não está disponível.
    }
  }, [profile]);

  const contextValue = useMemo(
    () => ({
      ...missionsApi,
      ...rewardsApi,
      profile,
      players,
      currentPlayer,
      setCurrentPlayer,
      saveProfile,
    }),
    [missionsApi, rewardsApi, profile, players, currentPlayer, saveProfile],
  );

  return (
    <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>
  );
}
