import { Outlet } from "react-router";
import { BottomNav } from "./BottomNav";

/** Mantém apenas a estrutura visual; o estado global fica no AppProvider. */
export function AppLayout() {
  return (
    <div className="flex min-h-full flex-col">
      <div className="flex flex-1 flex-col">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
}
