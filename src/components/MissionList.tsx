import type { Mission, PlayerId, PlayerProfile } from "../types";
import { MissionCard } from "./MissionCard";

interface MissionListProps {
  missions: Mission[];
  players: Record<PlayerId, PlayerProfile>;
  currentPlayer: PlayerId;
  onSelect: (id: number) => void;
  emptyText?: string;
}

export function MissionList({
  missions,
  players,
  currentPlayer,
  onSelect,
  emptyText = "Nenhuma missão por enquanto.",
}: MissionListProps) {
  if (missions.length === 0) {
    return (
      <p className="rounded-xl bg-painel/85 p-4 text-sm text-white">
        {emptyText}
      </p>
    );
  }

  return (
    <ul className="space-y-2.5">
      {missions.map((mission) => (
        <MissionCard
          key={mission.id}
          mission={mission}
          players={players}
          currentPlayer={currentPlayer}
          onSelect={onSelect}
        />
      ))}
    </ul>
  );
}
