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
        className={`flex w-full items-center gap-3 rounded-xl border-t-[3px] bg-painel/85 p-3 text-left text-white transition-transform active:scale-[0.99] ${style.border}`}
      >
        <span
          aria-hidden="true"
          className={`font-titulo grid h-12 w-12 shrink-0 place-items-center rounded-lg text-xl font-bold text-painel ${style.bg}`}
        >
          {sender.name[0]?.toLocaleUpperCase("pt-BR") ?? "?"}
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate font-titulo text-base leading-tight font-bold uppercase">
            {mission.title}
          </span>
          <span className="mt-0.5 block text-xs text-texto-apagado">
            A {sender.name} vai gostar disso
          </span>
          <span className="mt-1 block text-sm text-texto-suave">
            {mission.hint}
          </span>
        </span>

        <span className={`shrink-0 font-titulo text-lg font-bold ${style.text}`}>
          +{mission.hearts} ♥
        </span>
      </button>
    </li>
  );
}
