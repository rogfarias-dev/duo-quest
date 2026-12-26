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
import { useApp } from "../hooks/useApp";

const EMPTY_TEXT: Record<MissionFilter, string> = {
  aberta: "Nenhuma missão aberta.",
  em_revisao: "Nenhuma missão em revisão.",
  aprovada: "Nenhuma missão aprovada ainda.",
};

export const MissionsView = () => {
  const [selectId, setSelectId] = useState<number | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [filter, setFilter] = useState<MissionFilter>("aberta");

  const {
    missions,
    addMission,
    markMissionDone,
    approveMission,
    redoMission,
    removeMission,
    heartsOf,
    players,
    currentPlayer,
    settings,
    playMissionCompletionFeedback,
    notifyNewMission,
  } = useApp();

  const selectedMission = missions.find((mission) => mission.id === selectId) ?? null;

  const visibleMissions = missions.filter(
    (mission) => mission.status === filter,
  );

  return (
    <>
      <ScreenBackground>
        <PageHeader
          title="Missões"
          subtitle={`Visão de ${players[currentPlayer].name}`}
        >
          <HeartCounter player={players.a} hearts={heartsOf("a")} />
          <HeartCounter player={players.b} hearts={heartsOf("b")} />
        </PageHeader>

        <FilterTabs current={filter} onChange={setFilter} />

        <section className="flex flex-1 flex-col px-6 pt-4 pb-6">
          <MissionList
            missions={visibleMissions}
            players={players}
            onSelect={setSelectId}
            emptyText={EMPTY_TEXT[filter]}
          />

          <NewMissionButton onClick={() => setNewOpen(true)} />
        </section>
      </ScreenBackground>

      <MissionSheet
        mission={selectedMission}
        currentPlayer={currentPlayer}
        players={players}
        onClose={() => setSelectId(null)}
        onSubmit={(id) => {
          markMissionDone(id, currentPlayer);
          playMissionCompletionFeedback();
        }}
        onApprove={(id) => approveMission(id, currentPlayer)}
        onRedo={(id) => redoMission(id, currentPlayer)}
        onRemove={(id) => removeMission(id, currentPlayer)}
      />

      <NewMissionModal
        open={newOpen}
        missions={missions}
        currentPlayer={currentPlayer}
        players={players}
        initialHearts={settings.defaultMissionHearts}
        onClose={() => setNewOpen(false)}
        onSubmit={(data) => {
          addMission(data, currentPlayer);
          // No protótipo local, o lado B representa a missão recebida pelo perfil A.
          if (currentPlayer === "b") {
            notifyNewMission(data.title, players[currentPlayer].name);
          }
          setFilter("aberta");
        }}
        onRemove={(id) => removeMission(id, currentPlayer)}
      />
    </>
  );
};
