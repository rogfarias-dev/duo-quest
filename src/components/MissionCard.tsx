import type { Mission, PlayerId, PlayerProfile } from "../types";
import { PLAYER_STYLE } from "../data/players";

interface MissionCardProps {
  mission: Mission;
  players: Record<PlayerId, PlayerProfile>;
  onSelect: (id: number) => void;
}

export function MissionCard({ mission, players, onSelect }: MissionCardProps) {
  const sender = players[mission.from];
  const style = PLAYER_STYLE[sender.color];

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(mission.id)}
        aria-haspopup="dialog"
        className={`block w-full rounded-xl border-t-[3px] bg-painel/85 p-3 text-left text-white active:scale-[0.99] ${style.border}`}
      >
        <span className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className={`font-titulo grid h-10 w-10 shrink-0 place-items-center text-xl font-bold text-painel ${style.bg}`}
          >
            {sender.name[0]?.toLocaleUpperCase("pt-BR") ?? "?"}
          </span>

          <span className="font-titulo block text-lg leading-tight font-bold uppercase">
            {mission.title}
          </span>
        </span>
        <span className="mt-2 block text-sm">
          <span className={style.text}>+{mission.hearts} ♥</span>{" "}
          <span className="text-texto-suave">A {sender.name} vai gostar disso</span>
        </span>
        <span className="block text-sm text-texto-suave">{mission.hint}</span>
      </button>
    </li>
  );
}
