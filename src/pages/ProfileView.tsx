import { PlayerSwitch } from "../components/PlayerSwitch";
import { PLAYER_STYLE } from "../data/players";
import { useApp } from "../hooks/useApp";

const ProfileView = () => {
  const { profile, players, currentPlayer, setCurrentPlayer } = useApp();

  if (!profile) {
    return (
      <main className="px-5 pt-10 text-white">
        <h1 className="font-titulo text-3xl font-bold uppercase">Perfil</h1>
        <p className="mt-2 text-sm text-texto-suave">
          Crie seu perfil para visualizar suas informações aqui.
        </p>
      </main>
    );
  }

  const style = PLAYER_STYLE[profile.color];

  return (
    <main className="px-5 pt-10 text-white">
      <h1 className="font-titulo text-3xl font-bold uppercase">Perfil</h1>

      <section className={`mt-6 flex items-center gap-4 rounded-xl border-t-[3px] bg-painel/85 p-4 ${style.border}`}>
        <span
          aria-hidden="true"
          className={`font-titulo grid h-14 w-14 shrink-0 place-items-center rounded-xl text-2xl font-bold text-painel ${style.bg}`}
        >
          {profile.name[0]?.toLocaleUpperCase("pt-BR") ?? "?"}
        </span>
        <div className="min-w-0">
          <h2 className="font-titulo truncate text-xl font-bold uppercase">
            {profile.name}
          </h2>
          <p className={`text-sm ${style.text}`}>
            Cor escolhida: {profile.color === "rosa" ? "Rosa" : "Azul"}
          </p>
        </div>
      </section>

      <section className="mt-7">
        <h2 className="font-titulo mb-2 text-sm font-bold tracking-wide text-texto-apagado uppercase">
          Alternar perspectiva de teste
        </h2>
        <p className="mb-3 text-xs text-texto-suave">
          Nesta versão local, você pode alternar entre os dois lados para testar
          as missões. O parceiro real será carregado no pareamento.
        </p>
        <PlayerSwitch
          current={currentPlayer}
          players={players}
          onChange={setCurrentPlayer}
        />
      </section>
    </main>
  );
};

export default ProfileView;
