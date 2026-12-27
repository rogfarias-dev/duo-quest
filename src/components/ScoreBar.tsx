import type { PlayerId, PlayerProfile } from "../types";
import { PLAYER_STYLE } from "../data/players";
import { HeartIcon } from "./HeartIcon";

interface ScoreBarProps {
  players: Record<PlayerId, PlayerProfile>;
  currentPlayer: PlayerId;
  heartsOf: (player: PlayerId) => number;
}

const IDS: PlayerId[] = ["a", "b"];

/** Placar do casal. A barra colorida marca de quem é a visão atual. */
export function ScoreBar({ players, currentPlayer, heartsOf }: ScoreBarProps) {
  return (
    <ul aria-label="Placar de corações" className="mx-4 mb-2 grid grid-cols-2 divide-x divide-white/10 overflow-hidden rounded-md bg-painel">
      {IDS.map((id) => {
        const player = players[id];
        const style = PLAYER_STYLE[player.color];
        const current = id === currentPlayer;

        return (
          <li
            key={id}
            aria-current={current ? "true" : undefined}
            className={`min-w-0 border-b-[3px] px-4 pt-3 pb-2.5 last:text-right ${current ? style.border : "border-b-transparent"}`}
          >
            <p className={`truncate text-[11px] font-semibold tracking-[0.14em] uppercase ${current ? "text-white" : "text-texto-apagado"}`}>
              {player.name}
            </p>
            <p className="mt-1 font-titulo text-[2.25rem] leading-none font-semibold text-white tabular-nums">
              {heartsOf(id)}
              <span className={`ml-1.5 text-lg ${style.text}`}>
                <HeartIcon />
              </span>
            </p>
          </li>
        );
      })}
    </ul>
  );
}
