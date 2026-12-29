import type { PlayerProfile, Reward } from "../types";
import { PLAYER_STYLE } from "../data/players";
import { RewardIcon } from "./RewardIcon";
import * as m from "motion/react-m";
import { reveal, tapCard } from "../lib/motion";
import { HeartIcon } from "./HeartIcon";

interface RewardCardProps {
  reward: Reward;
  offerer: PlayerProfile;
  balance: number;
  onSelect: (reward: Reward) => void;
}

export function RewardCard({
  reward,
  offerer,
  balance,
  onSelect,
}: RewardCardProps) {
  const style = PLAYER_STYLE[offerer.color];
  const missing = Math.max(0, reward.cost - balance);
  const unavailable = missing > 0;

  return (
    <m.li {...reveal()}>
      <m.button
        {...(unavailable ? {} : tapCard)}
        type="button"
        disabled={unavailable}
        onClick={() => onSelect(reward)}
        aria-label={
          unavailable
            ? `${reward.title}, oferecido por ${offerer.name}. Faltam ${missing} corações.`
            : `Resgatar ${reward.title} por ${reward.cost} corações`
        }
        className={`flex w-full items-center gap-3 rounded-md border-l-4 bg-painel p-3.5 text-left text-white ${style.border} ${unavailable ? "cursor-not-allowed opacity-50" : ""}`}
      >
        <span
          aria-hidden="true"
          className={`grid h-12 w-12 shrink-0 place-items-center rounded-lg text-painel ${style.bg}`}
        >
          <RewardIcon title={reward.title} icon={reward.icon} size={24} />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate font-titulo text-base leading-tight font-bold uppercase">
            {reward.title}
          </span>
          <span className="mt-0.5 block text-xs text-texto-apagado">
            Oferecido por {offerer.name}
          </span>
          <span
            className={`mt-1 block text-xs ${unavailable ? style.text : "text-texto-suave"}`}
          >
            {unavailable ? <>Faltam {missing} <HeartIcon /></> : "Toque para resgatar"}
          </span>
        </span>

        <span className={`shrink-0 font-titulo text-xl font-bold ${style.text}`}>
          <HeartIcon decorative /> {reward.cost}
        </span>
      </m.button>
    </m.li>
  );
}
