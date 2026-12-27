import type { Mission, PlayerId, PlayerProfile } from "../types";
import { PLAYER_STYLE } from "../data/players";
import { Star } from "lucide-react";
import * as m from "motion/react-m";
import { reveal, tapCard } from "../lib/motion";
import { HeartIcon } from "./HeartIcon";

interface MissionCardProps {
  mission: Mission;
  players: Record<PlayerId, PlayerProfile>;
  currentPlayer: PlayerId;
  onSelect: (id: number) => void;
  index?: number;
}

export function MissionCard({ mission, players, currentPlayer, onSelect, index }: MissionCardProps) {
  const sender = players[mission.from];
  const style = PLAYER_STYLE[sender.color];
  const isFavorite = mission.favoriteBy.includes(currentPlayer);

  return (
    <m.li {...reveal(index)}>
      <m.button
        {...tapCard}
        type="button"
        onClick={() => onSelect(mission.id)}
        aria-haspopup="dialog"
        className={`flex w-full items-start gap-3 rounded-md border-l-4 bg-painel py-3.5 pr-4 pl-3.5 text-left text-white ${style.border}`}
      >
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-[11px] font-semibold tracking-[0.14em] uppercase ${style.text}`}>
            De {sender.name}
          </span>
          <span className="mt-1 block font-titulo text-[17px] leading-snug font-semibold break-words uppercase">
            {mission.title}
          </span>
          <span className="mt-1 block text-[13px] leading-relaxed break-words text-texto-apagado">
            {mission.hint}
          </span>
        </span>

        <span className="flex shrink-0 flex-col items-end gap-2">
          <span className="font-titulo text-2xl leading-none font-semibold tabular-nums">
            +{mission.hearts}
            <span className={`ml-1 text-base ${style.text}`}>
              <HeartIcon />
            </span>
          </span>
          {isFavorite && <Star size={16} fill="currentColor" className="text-rosa-suave" role="img" aria-label="Favorita" />}
        </span>
      </m.button>
    </m.li>
  );
}
