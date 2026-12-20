import { useState } from "react";
import type { AppContext } from "../hooks/useApp";
import { useMissions } from "../hooks/useMissions";
import { BottomNav } from "./BottomNav";
import type { PlayerId } from "../types";
import { Outlet } from "react-router";

// AppLayout mantem os dados enquanto o usuario navega entre as telas

export function AppLayout() {
  const missionsApi = useMissions();
  const [currentPlayer, setCurrentPlayer] = useState<PlayerId>("a");

  const context: AppContext = {
    ...missionsApi,
    currentPlayer,
    setCurrentPlayer,
  };

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex-1 flex flex-col">
        <Outlet context={context} />
      </div>
      <BottomNav />
    </div>
  );
}
