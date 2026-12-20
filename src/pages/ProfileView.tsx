import { PlayerSwitch } from "../components/PlayerSwitch";
import { useApp } from "../hooks/useApp";

const ProfileView = () => {
  const { currentPlayer, setCurrentPlayer } = useApp();

  return (
    <main className="px-5 pt-10 text-white">
      <h1 className="font-titulo text-3xl font-bold uppercase">Perfil</h1>
      <p className="mt-2 mb-6 text-sm text-texto-suave">
        Teste de demonstração: troque quem está usando o app.
      </p>
      <PlayerSwitch current={currentPlayer} onChange={setCurrentPlayer} />
      <p className="mt-6 text-sm text-texto-apagado">Em construção</p>
    </main>
  );
};

export default ProfileView;
