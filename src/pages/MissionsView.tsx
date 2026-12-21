import { useState } from "react";
import { useMissions } from "../hooks/useMissions";
import type { PlayerId } from "../types";
import type { MissionFilter } from "../components/FilterTabs";
import { MissionSheet } from "../components/MissionSheet";
import { MissionList } from "../components/MissionList";
import { HeartCounter } from "../components/HeartCounter";
import { FilterTabs } from "../components/FilterTabs";
import ScreenBackground from "../components/ScreenBackground";
import PageHeader from "../components/PageHeader";
import { PLAYERS } from "../data/players";
import NewMissionButton from "../components/NewMissionButton";
import { NewMissionModal } from "../components/NewMissionModal";

const EMPTY_TEXT: Record<MissionFilter, string> = {
  aberta: "Nenhuma missão aberta.",
  em_revisao: "Nenhuma missão em revisão.",
  aprovada: "Nenhuma missão aprovada ainda.",
};

export const MissionsView = () => {
  const [selectId, setSelectId] = useState<number | null>(null);
  const [newOpen, setNewOpen] = useState(false);

  const currentPlayer: PlayerId = "a";
  const [filter, setFilter] = useState<MissionFilter>("aberta");
  const { missions, addMission, changeStatus, removeMission, heartsOf } =
    useMissions();

  const selectedMission = missions.find((m) => m.id === selectId) ?? null;

  const visibleMissions =
    filter === "aberta"
      ? missions
      : missions.filter((m) => m.status === filter);

  return (
    <>
      <ScreenBackground>
        <PageHeader
          title="Missões"
          subtitle={`Visão de ${PLAYERS[currentPlayer].name}`}
        >
          <HeartCounter player="a" hearts={heartsOf("a")} />
          <HeartCounter player="b" hearts={heartsOf("b")} />
        </PageHeader>

        <FilterTabs current={filter} onChange={setFilter} />

        <section className="flex flex-1 flex-col px-6 pt-4 pb-6">
          <MissionList
            missions={visibleMissions}
            onSelect={setSelectId}
            emptyText={EMPTY_TEXT[filter]}
          />

          <NewMissionButton
            onClick={() => {
              setNewOpen(true);
            }}
          />
        </section>
      </ScreenBackground>

      <MissionSheet
        mission={selectedMission}
        currentPlayer={currentPlayer}
        onClose={() => setSelectId(null)}
        onSubmit={(id) => changeStatus(id, "em_revisao")}
        onApprove={(id) => changeStatus(id, "aprovada")}
        onRedo={(id) => changeStatus(id, "aberta")}
        onRemove={removeMission}
      />

      <NewMissionModal
        open={newOpen}
        missions={missions}
        currentPlayer={currentPlayer}
        onClose={() => setNewOpen(false)}
        onSubmit={(data) => {
          addMission(data, currentPlayer);
          setFilter("aberta");
        }}
        onRemove={removeMission}
      />
    </>
  );
};
