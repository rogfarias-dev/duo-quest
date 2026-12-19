import type { Mission } from "../types";
import { PLAYERS, PLAYER_STYLE } from "../data/players";

interface MissionCardProps {
  mission: Mission;
  onSelect: (id: number) => void;
}

export function MissionCard({ mission, onSelect }: MissionCardProps) {
  const sender = PLAYERS[mission.from].name;
  // const receiver = PLAYERS[otherPlayer(mission.from)].name

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(mission.id)}
        aria-haspopup="dialog"
        className="flex flex-col w-full gap-3 border-t-[3px] border-rosa bg-painel p-3 text-left text-white active:scale-[0.99]"
      >
        <span className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className={`font-titulo grid w-8 h-8 shrink-0 place-items-center text-xl font-bold text-painel ${PLAYER_STYLE[mission.from].bg}`}
          >
            {sender[0]}
          </span>

          <span className="font-titulo block text-md leading-tight font-bold uppercase">
            {mission.title}
          </span>
        </span>

        <span className="min-w-0 space-y-1 flex-1">
          <span className="block text-xs">
            <span className="text-rosa">+♥</span>{" "}
            <span className="text-texto-suave">
              A {sender} vai gostar disso
            </span>
          </span>
          <span className="block text-xs text-texto-suave">{mission.hint}</span>
        </span>
      </button>
    </li>
  );
}
