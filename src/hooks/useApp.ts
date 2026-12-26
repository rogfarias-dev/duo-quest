import { useContext } from "react";
import { AppContext } from "../contexts/AppContext";

/** Acessa o estado compartilhado do Duo Quest em qualquer rota. */
export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useApp deve ser utilizado dentro de AppProvider.");
  }

  return context;
}
