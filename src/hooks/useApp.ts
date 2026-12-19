import { useOutletContext } from "react-router";
import type { PlayerId } from "../types";
import type { useMissions } from "./useMissions";

// lê o tipo que useMissions devolve
export type AppContext = ReturnType<typeof useMissions> & {
  currentPlayer: PlayerId;
  setCurrentPlayer: (player: PlayerId) => void;
};

// diz ao ts qual o formato
export function useApp() {
  return useOutletContext<AppContext>();
}
