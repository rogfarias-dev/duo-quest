import type { ReactNode } from "react";
import { LucideProvider } from "lucide-react";
import { LazyMotion, MotionConfig, domMax } from "motion/react";

/** Configuração única de animações e ícones do app. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    // domMax inclui as animações de layout usadas nos indicadores das abas.
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <LucideProvider strokeWidth={2}>{children}</LucideProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
