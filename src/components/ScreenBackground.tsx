import type { ReactNode } from "react";
import * as m from "motion/react-m";

interface ScreenBackgroundProps {
  children: ReactNode;
}

const ScreenBackground = ({ children }: ScreenBackgroundProps) => {
  return (
    // O fundo fica parado no tamanho da tela; só o conteúdo rola.
    <div className="relative h-full bg-noite bg-[linear-gradient(rgb(11_12_36/0.4),rgb(11_12_36/0.86)_15rem,rgb(11_12_36/0.97)),url('/login-bg.webp')] bg-cover bg-top bg-no-repeat">
      {/* layoutScroll: o motion considera a rolagem ao mover os indicadores. */}
      <m.div
        layoutScroll
        className="absolute inset-0 overflow-y-auto overscroll-contain"
      >
        <div className="flex min-h-full flex-col">{children}</div>
      </m.div>
    </div>
  );
};

export default ScreenBackground;
