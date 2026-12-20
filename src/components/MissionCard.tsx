import type { Mission } from "../types";
import { PLAYERS, PLAYER_STYLE } from "../data/players";

interface MissionCardProps {
  mission: Mission;
  onSelect: (id: number) => void;
}

export function MissionCard({ mission, onSelect }: MissionCardProps) {
  const sender = PLAYERS[mission.from].name;

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(mission.id)}
        aria-haspopup="dialog"
        className={`block w-full rounded-xl border-t-[3px] bg-painel/85  p-3 text-left text-white active:scale-[0.99] ${PLAYER_STYLE[mission.from].border}`}
      >
        <span className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className={`font-titulo grid w-10 h-10 shrink-0 place-items-center text-xl font-bold text-painel ${PLAYER_STYLE[mission.from].bg}`}
          >
            {sender[0]}
          </span>

          <span className="font-titulo block text-lg leading-tight font-bold uppercase">
            {mission.title}
          </span>
        </span>
        <span className="block mt-2 text-sm">
          <span className="text-rosa">+♥</span>{" "}
          <span className="text-texto-suave">{sender} vai gostar disso</span>
        </span>
        <span className="block text-sm text-texto-suave">{mission.hint}</span>
      </button>
    </li>
  );
}
