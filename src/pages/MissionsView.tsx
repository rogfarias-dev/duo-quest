import { useState } from "react";
import type { MissionFilter } from "../components/FilterTabs";
import { MissionSheet } from "../components/MissionSheet";
import { MissionList } from "../components/MissionList";
import { HeartCounter } from "../components/HeartCounter";
import { FilterTabs } from "../components/FilterTabs";
import ScreenBackground from "../components/ScreenBackground";
import PageHeader from "../components/PageHeader";
import NewMissionButton from "../components/NewMissionButton";
import { NewMissionModal } from "../components/NewMissionModal";
import { MissionOnboarding } from "../components/MissionOnboarding";
import type { MissionOnboardingProgress } from "../components/MissionOnboarding";
import { useApp } from "../hooks/useApp";
import { useLocalStorage } from "../hooks/useLocalStorage";
import type { Mission, PlayerId } from "../types";

const ONBOARDING_KEY = "duo-quest:mission-onboarding";
const INITIAL_ONBOARDING: MissionOnboardingProgress = { step: "welcome", missionId: null };

function isOnboardingProgress(value: unknown): value is MissionOnboardingProgress {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  const validSteps = ["welcome", "create", "mark", "approve", "complete", "dismissed"];
  return validSteps.includes(String(candidate.step)) &&
    (candidate.missionId === null || typeof candidate.missionId === "number");
}

function getWeekStart(timestamp: string): boolean {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return false;
  const now = new Date();
  const weekStart = new Date(now);
  const day = (weekStart.getDay() + 6) % 7;
  weekStart.setDate(weekStart.getDate() - day);
  weekStart.setHours(0, 0, 0, 0);
  return date >= weekStart && date <= now;
}

interface MissionGroupProps {
  title: string;
  missions: Mission[];
  emptyText: string;
  players: ReturnType<typeof useApp>["players"];
  currentPlayer: PlayerId;
  onSelect: (id: number) => void;
}

function MissionGroup({ title, missions, emptyText, players, currentPlayer, onSelect }: MissionGroupProps) {
  return (
    <section className="mb-4">
      <h2 className="mb-2 flex items-center gap-2 font-titulo text-xs font-bold tracking-wider text-texto-apagado uppercase">
        {title}
        <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] text-texto-suave">{missions.length}</span>
      </h2>
      <MissionList
        missions={missions}
        players={players}
        currentPlayer={currentPlayer}
        onSelect={onSelect}
        emptyText={emptyText}
      />
    </section>
  );
}

export const MissionsView = () => {
  const [selectId, setSelectId] = useState<number | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [filter, setFilter] = useState<MissionFilter>("todas");
  const [onboarding, setOnboarding] = useLocalStorage<MissionOnboardingProgress>(
    ONBOARDING_KEY,
    INITIAL_ONBOARDING,
    isOnboardingProgress,
  );

  const {
    missions,
    addMission,
    markMissionDone,
    approveMission,
    redoMission,
    removeMission,
    toggleFavorite,
    heartsOf,
    players,
    currentPlayer,
    settings,
    playMissionCompletionFeedback,
    notifyNewMission,
  } = useApp();

  const selectedMission = missions.find((mission) => mission.id === selectId) ?? null;
  const otherId: PlayerId = currentPlayer === "a" ? "b" : "a";

  const receivedOpen = missions.filter((mission) => mission.status === "aberta" && mission.from === otherId);
  const sentOpen = missions.filter((mission) => mission.status === "aberta" && mission.from === currentPlayer);
  const toApprove = missions.filter((mission) => mission.status === "em_revisao" && mission.from === currentPlayer);
  const awaitingApproval = missions.filter((mission) => mission.status === "em_revisao" && mission.from === otherId);
  const receivedApproved = missions.filter((mission) => mission.status === "aprovada" && mission.from === otherId);
  const sentApproved = missions.filter((mission) => mission.status === "aprovada" && mission.from === currentPlayer);
  const completedThisWeek = missions.filter((mission) => mission.completedAt !== null && mission.status !== "aberta" && getWeekStart(mission.completedAt));
  const favorites = missions.filter((mission) => mission.favoriteBy.includes(currentPlayer));

  const indicators = {
    aberta: receivedOpen.length > 0,
    em_revisao: toApprove.length > 0,
    aprovada: receivedApproved.length > 0 || sentApproved.length > 0,
  };

  function setOnboardingStep(step: MissionOnboardingProgress["step"], missionId = onboarding.missionId) {
    setOnboarding({ step, missionId });
  }

  function submitNewMission(data: Parameters<typeof addMission>[0]) {
    const missionId = addMission(data, currentPlayer);
    if (missionId !== null && onboarding.step === "create") {
      setOnboardingStep("mark", missionId);
    }
    if (currentPlayer === "b") notifyNewMission(data.title, players[currentPlayer].name);
    setFilter("aberta");
  }

  function submitMissionDone(id: number) {
    const mission = missions.find((item) => item.id === id);
    if (mission && mission.status === "aberta" && mission.from !== currentPlayer) {
      markMissionDone(id, currentPlayer);
      playMissionCompletionFeedback();
      if (onboarding.step === "mark" && onboarding.missionId === id) setOnboardingStep("approve", id);
      setFilter("em_revisao");
    }
  }

  function approveSelectedMission(id: number) {
    const mission = missions.find((item) => item.id === id);
    if (mission && mission.status === "em_revisao" && mission.from === currentPlayer) {
      approveMission(id, currentPlayer);
      if (onboarding.step === "approve" && onboarding.missionId === id) setOnboardingStep("complete", id);
      setFilter("aprovada");
    }
  }

  return (
    <>
      <ScreenBackground>
        <PageHeader title="Missões" subtitle={`Visão de ${players[currentPlayer].name}`}>
          <HeartCounter player={players.a} hearts={heartsOf("a")} />
          <HeartCounter player={players.b} hearts={heartsOf("b")} />
        </PageHeader>

        <FilterTabs current={filter} onChange={setFilter} indicators={indicators} />

        <section className="flex flex-1 flex-col px-4 pt-3 pb-5">
          <MissionOnboarding
            progress={onboarding}
            onStart={() => setOnboardingStep("create", null)}
            onCreate={() => setNewOpen(true)}
            onDismiss={() => setOnboardingStep("dismissed", onboarding.missionId)}
          />

          <div className="flex-1">
            {filter === "todas" ? (
              <>
                <h2 className="mb-2 font-titulo text-sm font-bold tracking-wide text-white uppercase">Missões em aberto</h2>
                <MissionGroup title="Recebidas por você" missions={receivedOpen} emptyText="Nenhuma missão nova para cumprir." players={players} currentPlayer={currentPlayer} onSelect={setSelectId} />
                <MissionGroup title="Enviadas por você" missions={sentOpen} emptyText="Você ainda não enviou missões em aberto." players={players} currentPlayer={currentPlayer} onSelect={setSelectId} />
                <MissionGroup title="Feitas esta semana" missions={completedThisWeek} emptyText="As missões concluídas nesta semana aparecerão aqui." players={players} currentPlayer={currentPlayer} onSelect={setSelectId} />
                <MissionGroup title="Favoritas" missions={favorites} emptyText="Favorite uma missão pela estrela dentro dos detalhes." players={players} currentPlayer={currentPlayer} onSelect={setSelectId} />
              </>
            ) : filter === "aberta" ? (
              <>
                <MissionGroup title="Recebidas por você" missions={receivedOpen} emptyText="Nenhuma missão aberta para cumprir." players={players} currentPlayer={currentPlayer} onSelect={setSelectId} />
                <MissionGroup title="Enviadas por você" missions={sentOpen} emptyText="Nenhuma missão aguardando o parceiro(a)." players={players} currentPlayer={currentPlayer} onSelect={setSelectId} />
              </>
            ) : filter === "em_revisao" ? (
              <>
                <MissionGroup title="Para aprovar" missions={toApprove} emptyText="Nenhuma missão esperando sua aprovação." players={players} currentPlayer={currentPlayer} onSelect={setSelectId} />
                <MissionGroup title="Aguardando aprovação" missions={awaitingApproval} emptyText="Você não tem missões aguardando aprovação." players={players} currentPlayer={currentPlayer} onSelect={setSelectId} />
              </>
            ) : (
              <>
                <MissionGroup title="Você recebeu" missions={receivedApproved} emptyText="Nenhuma missão aprovada recebida ainda." players={players} currentPlayer={currentPlayer} onSelect={setSelectId} />
                <MissionGroup title="Você enviou" missions={sentApproved} emptyText="Nenhuma missão sua foi aprovada ainda." players={players} currentPlayer={currentPlayer} onSelect={setSelectId} />
              </>
            )}
          </div>

          <NewMissionButton onClick={() => setNewOpen(true)} />
        </section>
      </ScreenBackground>

      <MissionSheet
        mission={selectedMission}
        currentPlayer={currentPlayer}
        players={players}
        onClose={() => setSelectId(null)}
        onSubmit={submitMissionDone}
        onApprove={approveSelectedMission}
        onRedo={(id) => redoMission(id, currentPlayer)}
        onRemove={(id) => removeMission(id, currentPlayer)}
        onToggleFavorite={(id) => toggleFavorite(id, currentPlayer)}
      />

      <NewMissionModal
        open={newOpen}
        missions={missions}
        currentPlayer={currentPlayer}
        players={players}
        initialHearts={settings.defaultMissionHearts}
        onClose={() => setNewOpen(false)}
        onSubmit={submitNewMission}
        onRemove={(id) => removeMission(id, currentPlayer)}
      />
    </>
  );
};
