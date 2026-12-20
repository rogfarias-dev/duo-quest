import type { ReactNode } from "react";

interface MobileFrameProps {
  children: ReactNode;
}

export function MobileFrame({ children }: MobileFrameProps) {
  return (
    <div className="flex min-h-full justify-center bg-[#0c0c23] md:p-6">
      <div className="relative h-dvh w-full max-w-md overflow-hidden md:h-[min(52rem,calc(100dvh-3rem))] md:rounded-[2.5rem] md:border md:border-white/10 md:shadow-[0_0_60px_rgba(0,0,0,0.6)]">
        <div className="h-full overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
