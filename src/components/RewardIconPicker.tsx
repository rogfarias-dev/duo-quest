import * as m from "motion/react-m";
import { tap } from "../lib/motion";
import { REWARD_ICONS, resolveRewardIcon } from "../lib/rewardIcons";
import type { RewardIconId } from "../types";

interface RewardIconPickerProps {
  title: string;
  value: RewardIconId | undefined;
  onChange: (icon: RewardIconId | undefined) => void;
}

/** "Auto" deixa o campo vazio e acompanha o título digitado. */
export function RewardIconPicker({ title, value, onChange }: RewardIconPickerProps) {
  const options = [undefined, ...(Object.keys(REWARD_ICONS) as RewardIconId[])];

  return (
    <div role="radiogroup" aria-label="Ícone do prêmio" className="mt-2 grid grid-cols-5 gap-2">
      {options.map((option) => {
        const selected = value === option;
        const { label, Icon } = REWARD_ICONS[resolveRewardIcon(title, option)];
        return (
          <m.button
            {...tap}
            key={option ?? "auto"}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={option ? label : `Automático: ${label}`}
            onClick={() => onChange(option)}
            className={`flex h-14 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl border-2 transition-colors ${selected ? "border-rosa bg-rosa text-painel" : "border-white/15 text-texto-suave"}`}
          >
            <Icon size={20} aria-hidden="true" />
            {!option && <span className="text-[10px] leading-none font-bold uppercase">Auto</span>}
          </m.button>
        );
      })}
    </div>
  );
}
