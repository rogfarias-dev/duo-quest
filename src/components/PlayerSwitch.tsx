import type { PlayerId, PlayerProfile } from "../types";
import { PLAYER_STYLE } from "../data/players";
import * as m from "motion/react-m";
import { tap } from "../lib/motion";

interface PlayerSwitchProps {
  current: PlayerId;
  players: Record<PlayerId, PlayerProfile>;
  onChange: (player: PlayerId) => void;
}

const IDS: PlayerId[] = ["a", "b"];

export function PlayerSwitch({ current, players, onChange }: PlayerSwitchProps) {
  return (
    <div
      className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-painel p-1"
      role="group"
      aria-label="Alternar a perspectiva do casal"
    >
      {IDS.map((id) => {
        const player = players[id];
        const style = PLAYER_STYLE[player.color];
        const selected = current === id;

        return (
          <m.button
            {...tap}
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-pressed={selected}
            className={`font-titulo min-h-[44px] rounded-lg py-2 transition-colors font-bold uppercase ${
              selected ? `${style.bg} text-painel` : "text-texto-apagado"
            }`}
          >
            Sou {player.name}
          </m.button>
        );
      })}
    </div>
  );
}
