import type { Mission } from "../types";
import { MissionCard } from "./MissionCard";

interface MissionListProps {
  missions: Mission[];
  onSelect: (id: number) => void;
  emptyText?: string;
}

export function MissionList({
  missions,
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
    <ul className="space-y-3">
      {missions.map((m) => (
        <MissionCard key={m.id} mission={m} onSelect={onSelect} />
      ))}
    </ul>
  );
}
