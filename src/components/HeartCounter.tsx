import type { PlayerId } from "../types";
import { PLAYERS, PLAYER_STYLE } from "../data/players";

interface HeartCounterProps {
  player: PlayerId;
  hearts: number;
}

export function HeartCounter({ player, hearts }: HeartCounterProps) {
  return (
    <div
      className={`min-w-[4.5rem] rounded-xl bg-painel/85 border-t-[3px] ${PLAYER_STYLE[player].border} px-3 py-2 text-center text-white`}
    >
      <p className="font-titulo text-2xl leading-rosa font-bold">
        <span className={PLAYER_STYLE[player].text} aria-hidden="true">
          ♥{" "}
        </span>
        {hearts}
      </p>
      <p className="text-xs text-texto-suave">{PLAYERS[player].name}</p>
    </div>
  );
}
