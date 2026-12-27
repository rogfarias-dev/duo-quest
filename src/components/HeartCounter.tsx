import type { PlayerProfile } from "../types";
import { PLAYER_STYLE } from "../data/players";

interface HeartCounterProps {
  player: PlayerProfile;
  hearts: number;
}

export function HeartCounter({ player, hearts }: HeartCounterProps) {
  const style = PLAYER_STYLE[player.color];

  return (
    <div
      className={`min-w-[4rem] rounded-xl border-t-[3px] bg-painel/85 px-2.5 py-1.5 text-center text-white ${style.border}`}
    >
      <p className="font-titulo text-xl leading-none font-bold">
        <span className={style.text} aria-hidden="true">
          ♥{" "}
        </span>
        {hearts}
      </p>
      <p className="text-xs text-texto-suave">{player.name}</p>
    </div>
  );
}
