import { Outlet, useLocation } from "react-router";
import * as m from "motion/react-m";
import { BottomNav } from "./BottomNav";

/** Mantém apenas a estrutura visual; o estado global fica no AppProvider. */
export function AppLayout() {
  const { pathname } = useLocation();

  return (
    <div className="flex h-full flex-col">
      {/* Só opacidade: um transform aqui prenderia os modais acima da navegação. */}
      <m.div
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.15 }}
        className="min-h-0 flex-1"
      >
        <Outlet />
      </m.div>
      <BottomNav />
    </div>
  );
}
