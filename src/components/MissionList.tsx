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
      <p className="border-t border-white/10 pt-3 text-[13px] leading-relaxed text-texto-apagado">
        {emptyText}
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {missions.map((mission, index) => (
        <MissionCard
          key={mission.id}
          index={index}
          mission={mission}
          players={players}
          currentPlayer={currentPlayer}
          onSelect={onSelect}
        />
      ))}
    </ul>
  );
}
