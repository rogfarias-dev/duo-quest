import { createElement } from "react";
import { REWARD_ICONS, resolveRewardIcon } from "../lib/rewardIcons";
import type { RewardIconId } from "../types";

interface RewardIconProps {
  title: string;
  icon?: RewardIconId;
  size: number;
}

export function RewardIcon({ title, icon, size }: RewardIconProps) {
  const { Icon } = REWARD_ICONS[resolveRewardIcon(title, icon)];
  return createElement(Icon, { size, "aria-hidden": true });
}
