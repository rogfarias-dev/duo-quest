import { useCallback, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { getPlayersForProfile } from "../data/players";
import { useAccount } from "../hooks/useAccount";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useMissions } from "../hooks/useMissions";
import { useRewards } from "../hooks/useRewards";
import type { AppSettings, MissionHearts, PlayerId } from "../types";
import { AppContext } from "./AppContext";
import type { AppContextValue } from "./AppContext";

const SETTINGS_STORAGE_KEY = "duo-quest:settings";
const DEMO_DATA_CLEARED_KEY = "duo-quest:demo-data-cleared";

const DEFAULT_SETTINGS: AppSettings = {
  vibrationOnComplete: true,
  soundsEnabled: false,
  missionNotifications: false,
  defaultMissionHearts: 2,
};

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
  const {
    loading, loadFailed, profile, partnerName, isPaired, refresh: refreshAccount,
    saveProfile, createCouple, joinCouple, leaveCouple, deleteAccount,
  } = useAccount();
  const [settings, setSettings, resetSettings] = useLocalStorage<AppSettings>(
    SETTINGS_STORAGE_KEY,
    DEFAULT_SETTINGS,
    isAppSettings,
  );
  // Impede que os mocks reapareçam depois de apagar os dados locais.
  const [demoDataCleared, setDemoDataCleared] = useLocalStorage<boolean>(
    DEMO_DATA_CLEARED_KEY,
    false,
    (value): value is boolean => typeof value === "boolean",
  );
  const [currentPlayer, setCurrentPlayer] = useState<PlayerId>("a");
  const missionsApi = useMissions(!demoDataCleared);
  const rewardsApi = useRewards(missionsApi.heartsOf, !demoDataCleared);

  const players = useMemo(
    () => getPlayersForProfile(profile, partnerName),
    [profile, partnerName],
  );

  /** Apaga os dados no banco e depois limpa o que ficou neste aparelho. */
  const deleteMyData = useCallback(async () => {
    await deleteAccount();
    setCurrentPlayer("a");
    setDemoDataCleared(true);
    missionsApi.clearMissions();
    rewardsApi.clearRewards();
    resetSettings();
    try {
      window.localStorage.removeItem("duo-quest:mission-onboarding");
    } catch {
      // A exclusão da conta continua funcionando mesmo sem localStorage.
    }
  }, [deleteAccount, missionsApi, rewardsApi, resetSettings, setDemoDataCleared]);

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

  const contextValue: AppContextValue = useMemo(
    () => ({
      ...missionsApi,
      ...rewardsApi,
      profile,
      players,
      currentPlayer,
      setCurrentPlayer,
      loading,
      loadFailed,
      refreshAccount,
      saveProfile,
      createCouple,
      joinCouple,
      isPaired,
      leaveCouple,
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
      loading,
      loadFailed,
      refreshAccount,
      saveProfile,
      createCouple,
      joinCouple,
      isPaired,
      leaveCouple,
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
