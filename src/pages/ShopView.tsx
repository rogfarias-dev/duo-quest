import { PLAYER_STYLE } from "../data/players";
import { useApp } from "../hooks/useApp";
import { HeartIcon } from "../components/HeartIcon";

const ShopView = () => {
  const { currentPlayer, heartsOf, players } = useApp();
  const player = players[currentPlayer];
  const playerStyle = PLAYER_STYLE[player.color];

  return (
    <main className="px-5 pt-10 text-white">
      <h1 className="font-titulo text-3xl font-bold uppercase">Loja</h1>
      <p className="mt-2 text-texto-suave">
        Corações de {player.name}: {" "}
        <strong className={playerStyle.text}>{heartsOf(currentPlayer)} <HeartIcon /></strong>
      </p>
      <p className="mt-6 text-sm text-texto-apagado">Em construção</p>
    </main>
  );
};

export default ShopView;
