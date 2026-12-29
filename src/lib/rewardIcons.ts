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
import type { RewardIconId } from "../types";

/** O identificador é o que fica salvo na recompensa; o rótulo vai para o seletor. */
export const REWARD_ICONS: Record<RewardIconId, { label: string; Icon: LucideIcon }> = {
  presente: { label: "Presente", Icon: Gift },
  cinema: { label: "Cinema", Icon: Clapperboard },
  serie: { label: "Série", Icon: Tv },
  cafe: { label: "Café", Icon: Coffee },
  pizza: { label: "Pizza", Icon: Pizza },
  refeicao: { label: "Refeição", Icon: UtensilsCrossed },
  massagem: { label: "Massagem", Icon: HandHeart },
  descanso: { label: "Descanso", Icon: BedDouble },
  limpeza: { label: "Limpeza", Icon: Sparkles },
};

/** A primeira regra que casar com o título vence. Os termos vão sem acento. */
const RULES: [RegExp, RewardIconId][] = [
  [/cinema|filme/, "cinema"],
  [/serie|episodio/, "serie"],
  [/cafe/, "cafe"],
  [/pizza/, "pizza"],
  [/jantar|almoco|comida|cozinha/, "refeicao"],
  [/massagem|\bspa\b/, "massagem"],
  [/descanso|soneca|dormir|folga/, "descanso"],
  [/louca|limp|faxina|lavar|arrumar/, "limpeza"],
];

export function isRewardIconId(value: unknown): value is RewardIconId {
  return typeof value === "string" && Object.hasOwn(REWARD_ICONS, value);
}

/** Ícone escolhido pelo usuário ou, se vazio, o deduzido pelo título. */
export function resolveRewardIcon(title: string, icon?: RewardIconId): RewardIconId {
  if (isRewardIconId(icon)) return icon;
  const normalized = title.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  return RULES.find(([pattern]) => pattern.test(normalized))?.[1] ?? "presente";
}
