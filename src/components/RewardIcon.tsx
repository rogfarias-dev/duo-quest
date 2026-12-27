import { createElement } from "react";
import {
  BedDouble,
  Clapperboard,
  Coffee,
  Gift,
  HandHeart,
  Pizza,
  Sparkles,
  Tv,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";

/** A primeira regra que casar com o título vence. Os termos vão sem acento. */
const RULES: [RegExp, LucideIcon][] = [
  [/cinema|filme/, Clapperboard],
  [/serie|episodio/, Tv],
  [/cafe/, Coffee],
  [/pizza/, Pizza],
  [/jantar|almoco|comida|cozinha/, UtensilsCrossed],
  [/massagem|\bspa\b/, HandHeart],
  [/descanso|soneca|dormir|folga/, BedDouble],
  [/louca|limp|faxina|lavar|arrumar/, Sparkles],
];

interface RewardIconProps {
  title: string;
  size: number;
}

export function RewardIcon({ title, size }: RewardIconProps) {
  const normalized = title.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const icon = RULES.find(([pattern]) => pattern.test(normalized))?.[1] ?? Gift;
  return createElement(icon, { size, "aria-hidden": true });
}
