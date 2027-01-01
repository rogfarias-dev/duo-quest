import { useRef, useState } from "react";
import type {
  Mission,
  MissionHearts,
  NewMission,
  PlayerId,
} from "../types/index";
import { MOCK_MISSIONS } from "../data/mockMissions";
import { otherPlayer } from "../data/players";

function isMissionHearts(value: number): value is MissionHearts {
  return value === 1 || value === 2 || value === 3;
}

export function useMissions(includeMockData = true) {
  const initialMissions = includeMockData ? MOCK_MISSIONS : [];
  const [missions, setMissions] = useState<Mission[]>(initialMissions);
  // IDs locais começam depois dos mocks ou em 1 quando o casal inicia vazio.
  const nextId = useRef(
    Math.max(0, ...initialMissions.map((mission) => Number(mission.id))) + 1,
  );

  function addMission(data: NewMission, from: PlayerId) {
    const title = data.title.trim();
    const hint = data.hint.trim() || "Sem dica. Boa sorte!";

    // Revalida os limites mesmo que a função seja chamada fora do formulário.
    if (
      title.length === 0 ||
      title.length > 40 ||
      hint.length > 70 ||
      !isMissionHearts(data.hearts)
    ) {
      return null;
    }

    const mission: Mission = {
      id: String(nextId.current),
      title,
      hint,
      hearts: data.hearts,
      status: "aberta",
      from,
      createdAt: new Date().toISOString(),
      completedAt: null,
      approvedAt: null,
      favoriteBy: [],
    };

    nextId.current += 1;
    setMissions((previous) => [mission, ...previous]);
    return mission.id;
  }

  /** Somente quem recebeu pode marcar uma missão aberta como feita. */
  function markMissionDone(id: string, actor: PlayerId) {
    setMissions((previous) =>
      previous.map((mission) =>
        mission.id === id &&
        mission.status === "aberta" &&
        mission.from !== actor
          ? {
              ...mission,
              status: "em_revisao",
              completedAt: new Date().toISOString(),
              approvedAt: null,
            }
          : mission,
      ),
    );
  }

  /** Somente quem enviou pode aprovar uma missão que está em revisão. */
  function approveMission(id: string, actor: PlayerId) {
    setMissions((previous) =>
      previous.map((mission) =>
        mission.id === id &&
        mission.status === "em_revisao" &&
        mission.from === actor
          ? {
              ...mission,
              status: "aprovada",
              approvedAt: new Date().toISOString(),
            }
          : mission,
      ),
    );
  }

  /** Somente quem enviou pode devolver uma missão em revisão para aberta. */
  function redoMission(id: string, actor: PlayerId) {
    setMissions((previous) =>
      previous.map((mission) =>
        mission.id === id &&
        mission.status === "em_revisao" &&
        mission.from === actor
          ? {
              ...mission,
              status: "aberta",
              completedAt: null,
              approvedAt: null,
            }
          : mission,
      ),
    );
  }

  /** O autor pode remover missões abertas ou em revisão, nunca aprovadas. */
  function removeMission(id: string, actor: PlayerId) {
    setMissions((previous) =>
      previous.filter(
        (mission) =>
          !(
            mission.id === id &&
            mission.from === actor &&
            mission.status !== "aprovada"
          ),
      ),
    );
  }

  /** Cada participante mantém seus próprios favoritos no protótipo local. */
  function toggleFavorite(id: string, actor: PlayerId) {
    setMissions((previous) =>
      previous.map((mission) => {
        if (mission.id !== id) return mission;
        const favorites = mission.favoriteBy ?? [];
        const isFavorite = favorites.includes(actor);
        return {
          ...mission,
          favoriteBy: isFavorite
            ? favorites.filter((player) => player !== actor)
            : [...favorites, actor],
        };
      }),
    );
  }

  /** Limpa os registros locais ao apagar os dados da conta de demonstração. */
  function clearMissions() {
    setMissions([]);
    nextId.current = 1;
  }

  // O saldo é sempre derivado das missões aprovadas recebidas pelo jogador.
  function heartsOf(player: PlayerId): number {
    return missions
      .filter(
        (mission) =>
          mission.status === "aprovada" && otherPlayer(mission.from) === player,
      )
      .reduce((total, mission) => total + mission.hearts, 0);
  }

  return {
    missions,
    addMission,
    markMissionDone,
    approveMission,
    redoMission,
    removeMission,
    toggleFavorite,
    clearMissions,
    heartsOf,
  };
}
