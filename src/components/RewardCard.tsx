import type { PlayerProfile, Reward } from "../types";
import { PLAYER_STYLE } from "../data/players";

interface RewardCardProps {
  reward: Reward;
  offerer: PlayerProfile;
  balance: number;
  onSelect: (reward: Reward) => void;
}

function GiftIcon() {
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 12v9H4v-9M2 7h20v5H2zM12 7v14" />
      <path d="M12 7H7.5a2.5 2.5 0 110-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 100-5C13 2 12 7 12 7z" />
    </svg>
  );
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
    <li>
      <button
        type="button"
        disabled={unavailable}
        onClick={() => onSelect(reward)}
        aria-label={
          unavailable
            ? `${reward.title}, oferecido por ${offerer.name}. Faltam ${missing} corações.`
            : `Resgatar ${reward.title} por ${reward.cost} corações`
        }
        className={`flex w-full items-center gap-3 rounded-xl border-t-[3px] bg-painel/85 p-3 text-left text-white transition-opacity active:scale-[0.99] ${style.border} ${unavailable ? "cursor-not-allowed opacity-50" : ""}`}
      >
        <span
          aria-hidden="true"
          className={`grid h-12 w-12 shrink-0 place-items-center rounded-lg text-painel ${style.bg}`}
        >
          <GiftIcon />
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
            {unavailable ? `Faltam ${missing} ♥` : "Toque para resgatar"}
          </span>
        </span>

        <span className={`shrink-0 font-titulo text-xl font-bold ${style.text}`}>
          ♥ {reward.cost}
        </span>
      </button>
    </li>
  );
}
