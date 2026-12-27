/**
 * Presets de animação. Só usamos transform e opacity, que rodam na GPU e não
 * forçam recálculo de layout no celular.
 */
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Feedback tátil para botões. */
export const tap = {
  whileTap: { scale: 0.95, transition: { duration: 0.08 } },
};

/** Versão mais discreta, para cartões e linhas largas. */
export const tapCard = {
  whileTap: { scale: 0.98, transition: { duration: 0.08 } },
};

/** Scroll reveal: aparece uma única vez, quando entra na tela. */
export function reveal(index = 0) {
  return {
    initial: { opacity: 0, y: 12 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    // O atraso é limitado para listas longas não parecerem lentas.
    transition: { duration: 0.18, delay: Math.min(index, 4) * 0.035, ease: EASE_OUT },
  };
}

/** Entrada de conteúdo que troca no mesmo lugar (abas, etapas). */
export const slideIn = {
  initial: { opacity: 0, x: 10 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 0.15, ease: EASE_OUT },
};

/** Entrada de diálogos e avisos. */
export const popIn = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.15, ease: EASE_OUT },
};

/** Indicador que desliza entre abas. */
export const indicatorTransition = { type: "spring", stiffness: 500, damping: 40 } as const;
