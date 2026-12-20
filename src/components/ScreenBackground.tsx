import type { ReactNode } from "react";

interface ScreenBackgroundProps {
  children: ReactNode;
}

const ScreenBackground = ({ children }: ScreenBackgroundProps) => {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-[linear-gradient(rgb(12_12_35/0.75),rgb(12_12_35/0.75)),url('/login-bg.png')] bg-cover bg-top bg-no-repeat">
      {children}
    </div>
  );
};

export default ScreenBackground;
