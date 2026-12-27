import type { PlayerColor, PlayerId, PlayerProfile, Profile } from "../types";

/** Classes completas para que o Tailwind v4 consiga identificá-las no build. */
export const PLAYER_STYLE: Record<
  PlayerColor,
  { text: string; bg: string; border: string }
> = {
  rosa: {
    text: "text-jogador-a",
    bg: "bg-jogador-a",
    border: "border-jogador-a",
  },
  azul: {
    text: "text-jogador-b",
    bg: "bg-jogador-b",
    border: "border-jogador-b",
  },
};

export function otherPlayer(id: PlayerId): PlayerId {
  return id === "a" ? "b" : "a";
}

/** Artigo usado na frase do card, conforme o gênero associado à cor escolhida. */
export function playerArticle(color: PlayerColor): "A" | "O" {
  return color === "rosa" ? "A" : "O";
}

/**
 * Monta a visão local dos dois lados. O ID "a" continua sendo o usuário
 * durante toda a versão local; assim, trocar a cor não troca o dono das missões.
 * O nome do parceiro é provisório até o pareamento real da E6.
 */
export function getPlayersForProfile(
  profile: Profile | null,
): Record<PlayerId, PlayerProfile> {
  const selfColor: PlayerColor = profile?.color ?? "rosa";
  const partnerColor: PlayerColor = selfColor === "rosa" ? "azul" : "rosa";

  return {
    a: {
      id: "a",
      name: profile?.name ?? "Você",
      color: selfColor,
    },
    b: {
      id: "b",
      name: "Parceiro(a)",
      color: partnerColor,
    },
  };
}
