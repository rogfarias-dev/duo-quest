import { useState } from "react";
import { useMissions } from "../hooks/useMissions";
import type { PlayerId } from "../types";
import type { MissionFilter } from "../components/FilterTabs";
import { MissionSheet } from "../components/MissionSheet";
import { MissionList } from "../components/MissionList";
import { HeartCounter } from "../components/HeartCounter";
import { FilterTabs } from "../components/FilterTabs";

export const MissionsView = () => {
  const [selectId, setSelectId] = useState<number | null>(null);

  const currentPlayer: PlayerId = "a";
  const [filter, setFilter] = useState<MissionFilter>("aberta");
  const { missions, changeStatus, removeMission, heartsOf } = useMissions();

  const selectedMission = missions.find((m) => m.id === selectId) ?? null;

  const visibleMissions =
    filter === "aberta"
      ? missions
      : missions.filter((m) => m.status === filter);

  return (
    <main className="flex min-h-full flex-col bg-noite">
      <header className="relative h-32 mb-3 bg-[url(/header-bg.jpeg)] bg-cover bg-center">
        <div
          className="absolute inset-0 bg-linear-to-b from-transparent via-noite/60 to-noite"
          aria-hidden="true"
        />

        <div className="relative z-10 flex h-full items-end justify-between px-5 pb-4">
          <h1 className="font-titulo text-3xl font-bold text-white uppercase">
            Missões
          </h1>
          <div className="flex flex-row gap-3">
            <HeartCounter player="a" hearts={heartsOf("a")} />
            <HeartCounter player="b" hearts={heartsOf("b")} />
          </div>
        </div>
      </header>

      <section className="mx-3">
        <FilterTabs current={filter} onChange={setFilter} />

        <MissionList missions={visibleMissions} onSelect={setSelectId} />
      </section>

      <MissionSheet
        mission={selectedMission}
        currentPlayer={currentPlayer}
        onClose={() => setSelectId(null)}
        onSubmit={(id) => changeStatus(id, "em_revisao")}
        onApprove={(id) => changeStatus(id, "aprovada")}
        onRedo={(id) => changeStatus(id, "aberta")}
        onRemove={removeMission}
      />
    </main>
  );
};
