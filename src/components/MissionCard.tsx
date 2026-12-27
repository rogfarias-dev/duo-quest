import type { Mission, PlayerId, PlayerProfile } from "../types";
import { PLAYER_STYLE, playerArticle } from "../data/players";

interface MissionCardProps {
  mission: Mission;
  players: Record<PlayerId, PlayerProfile>;
  currentPlayer: PlayerId;
  onSelect: (id: number) => void;
}

export function MissionCard({ mission, players, currentPlayer, onSelect }: MissionCardProps) {
  const sender = players[mission.from];
  const style = PLAYER_STYLE[sender.color];
  const isFavorite = mission.favoriteBy.includes(currentPlayer);

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(mission.id)}
        aria-haspopup="dialog"
        className={`flex w-full items-center gap-2.5 rounded-xl border-t-[3px] bg-painel/85 p-2.5 text-left text-white transition-transform active:scale-[0.99] ${style.border}`}
      >
        <span
          aria-hidden="true"
          className={`font-titulo grid h-10 w-10 shrink-0 place-items-center rounded-lg text-base font-bold text-painel ${style.bg}`}
        >
          {sender.name[0]?.toLocaleUpperCase("pt-BR") ?? "?"}
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate font-titulo text-sm leading-tight font-bold uppercase">
            {mission.title}
          </span>
          <span className="mt-0.5 block text-[11px] leading-tight text-texto-apagado">
            {playerArticle(sender.color)} {sender.name} vai gostar disso
          </span>
          <span className="mt-1 block text-xs leading-snug text-texto-suave">
            {mission.hint}
          </span>
        </span>

        <span className="flex shrink-0 flex-col items-end gap-0.5">
          {isFavorite && <span className="text-[10px] text-rosa" aria-label="Favorita">★</span>}
          <span className={`font-titulo text-base font-bold ${style.text}`}>
            +{mission.hearts} ♥
          </span>
        </span>
      </button>
    </li>
  );
}
