import { useCallback, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { getPlayersForProfile } from "../data/players";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useMissions } from "../hooks/useMissions";
import { useRewards } from "../hooks/useRewards";
import type { AppSettings, MissionHearts, PlayerId, PlayerColor, Profile } from "../types";
import { AppContext } from "./AppContext";

const PROFILE_STORAGE_KEY = "duo-quest:profile";
const PAIR_STORAGE_KEY = "duo-quest:is-paired";
const SETTINGS_STORAGE_KEY = "duo-quest:settings";
const DEMO_DATA_CLEARED_KEY = "duo-quest:demo-data-cleared";

const DEFAULT_SETTINGS: AppSettings = {
  vibrationOnComplete: true,
  soundsEnabled: false,
  missionNotifications: false,
  defaultMissionHearts: 2,
};

function isPlayerColor(value: unknown): value is PlayerColor {
  return value === "rosa" || value === "azul";
}

function isProfile(value: unknown): value is Profile {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.name === "string" &&
    candidate.name.trim().length > 0 &&
    candidate.name.trim().length <= 20 &&
    isPlayerColor(candidate.color)
  );
}

function isMissionHearts(value: unknown): value is MissionHearts {
  return value === 1 || value === 2 || value === 3;
}

function isAppSettings(value: unknown): value is AppSettings {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.vibrationOnComplete === "boolean" &&
    typeof candidate.soundsEnabled === "boolean" &&
    typeof candidate.missionNotifications === "boolean" &&
    isMissionHearts(candidate.defaultMissionHearts)
  );
}

interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const [profile, setProfile] = useLocalStorage<Profile | null>(
    PROFILE_STORAGE_KEY,
    null,
    (value): value is Profile | null => value === null || isProfile(value),
  );
  const [isPaired, setIsPaired] = useLocalStorage<boolean>(
    PAIR_STORAGE_KEY,
    false,
    (value): value is boolean => typeof value === "boolean",
  );
  const [settings, setSettings, resetSettings] = useLocalStorage<AppSettings>(
    SETTINGS_STORAGE_KEY,
    DEFAULT_SETTINGS,
    isAppSettings,
  );
  // Impede que os mocks do casal anterior reapareçam após trocar de parceiro.
  const [demoDataCleared, setDemoDataCleared] = useLocalStorage<boolean>(
    DEMO_DATA_CLEARED_KEY,
    false,
    (value): value is boolean => typeof value === "boolean",
  );
  const [currentPlayer, setCurrentPlayer] = useState<PlayerId>("a");
  const missionsApi = useMissions(!demoDataCleared);
  const rewardsApi = useRewards(missionsApi.heartsOf, !demoDataCleared);

  const players = useMemo(() => getPlayersForProfile(profile), [profile]);

  const saveProfile = useCallback((nextProfile: Profile) => {
    const normalizedProfile: Profile = {
      name: nextProfile.name.trim().slice(0, 20),
      color: nextProfile.color,
    };
    setProfile(normalizedProfile);
    setCurrentPlayer("a");
  }, [setProfile]);

  const completePairing = useCallback(() => {
    setIsPaired(true);
    setCurrentPlayer("a");
  }, [setIsPaired]);

  /**
   * A saída local apenas desfaz o pareamento de demonstração.
   * O histórico fica no estado compartilhado; a separação entre aparelhos
   * será garantida pelo banco e pela RPC leave_couple na E5/E6.
   */
  const leaveCouple = useCallback(() => {
    setIsPaired(false);
    setCurrentPlayer("a");
  }, [setIsPaired]);

  /**
   * No protótipo de um único aparelho, os registros pertencem ao casal simulado.
   * Ao trocar de parceiro, limpamos esses dados para não misturá-los ao novo vínculo.
   * No backend, os registros antigos continuarão associados ao casal anterior.
   */
  const changePartner = useCallback(() => {
    setIsPaired(false);
    setCurrentPlayer("a");
    setDemoDataCleared(true);
    missionsApi.clearMissions();
    rewardsApi.clearRewards();
  }, [missionsApi, rewardsApi, setDemoDataCleared, setIsPaired]);

  /** Limpa perfil, preferências e os registros em memória deste protótipo. */
  const deleteMyData = useCallback(() => {
    setProfile(null);
    setIsPaired(false);
    setCurrentPlayer("a");
    setDemoDataCleared(true);
    missionsApi.clearMissions();
    rewardsApi.clearRewards();
    resetSettings();
  }, [missionsApi, rewardsApi, resetSettings, setDemoDataCleared, setIsPaired, setProfile]);

  const playMissionCompletionFeedback = useCallback(() => {
    if (settings.vibrationOnComplete && typeof navigator !== "undefined") {
      navigator.vibrate?.(70);
    }

    if (!settings.soundsEnabled || typeof window === "undefined") return;
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) return;

    try {
      const audioContext = new AudioContextConstructor();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const now = audioContext.currentTime;

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(660, now);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.14);
      oscillator.onended = () => {
        void audioContext.close();
      };
    } catch {
      // Áudio é um aprimoramento opcional; falhas não bloqueiam a missão.
    }
  }, [settings.soundsEnabled, settings.vibrationOnComplete]);

  const notifyNewMission = useCallback((title: string, senderName: string) => {
    if (!settings.missionNotifications || typeof window === "undefined") return;
    if (!("Notification" in window) || Notification.permission !== "granted") return;

    try {
      new Notification("Nova missão no Duo Quest", {
        body: `${senderName} enviou: ${title}`,
        icon: "/favicon.svg",
      });
    } catch {
      // O navegador pode bloquear notificações mesmo após conceder permissão.
    }
  }, [settings.missionNotifications]);

  const contextValue = useMemo(
    () => ({
      ...missionsApi,
      ...rewardsApi,
      profile,
      players,
      currentPlayer,
      setCurrentPlayer,
      saveProfile,
      isPaired,
      completePairing,
      leaveCouple,
      changePartner,
      deleteMyData,
      settings,
      setSettings,
      resetSettings,
      playMissionCompletionFeedback,
      notifyNewMission,
    }),
    [
      missionsApi,
      rewardsApi,
      profile,
      players,
      currentPlayer,
      saveProfile,
      isPaired,
      completePairing,
      leaveCouple,
      changePartner,
      deleteMyData,
      settings,
      setSettings,
      resetSettings,
      playMissionCompletionFeedback,
      notifyNewMission,
    ],
  );

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
}
