import { useApp } from "../hooks/useApp";
import { PLAYERS } from "../data/players";

const ShopView = () => {
  const { currentPlayer, heartsOf } = useApp();

  return (
    <main className="px-5 pt-10 text-white">
      <h1 className="font-titulo text-3xl font-bold uppercase">Loja</h1>
      <p className="mt-2 text-texto-suave">
        Corações de {PLAYERS[currentPlayer].name}:{" "}
        <strong className="text-rosa">{heartsOf(currentPlayer)} ♥</strong>
      </p>
      <p className="mt-6 text-sm text-texto-apagado">Em construção</p>
    </main>
  );
};

export default ShopView;
