import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ConfirmationDialog } from "../components/ConfirmationDialog";
import { PlayerSwitch } from "../components/PlayerSwitch";
import { ProfileEditModal } from "../components/ProfileEditModal";
import { PLAYER_STYLE, otherPlayer } from "../data/players";
import { useApp } from "../hooks/useApp";
import ScreenBackground from "../components/ScreenBackground";
import PageHeader from "../components/PageHeader";

interface LevelDefinition {
  name: string;
  minimum: number;
  next: number | null;
}

const LEVELS: LevelDefinition[] = [
  { name: "Novato", minimum: 0, next: 10 },
  { name: "Parceiro confiável", minimum: 10, next: 25 },
  { name: "Cúmplice", minimum: 25, next: 50 },
  { name: "Lenda do romantismo", minimum: 50, next: null },
];

function getLevel(completedMissions: number) {
  const index = LEVELS.findIndex(
    (level) => level.next === null || completedMissions < level.next,
  );
  const safeIndex = index < 0 ? LEVELS.length - 1 : index;
  const level = LEVELS[safeIndex];
  const progress = level.next === null
    ? 100
    : Math.min(
        100,
        ((completedMissions - level.minimum) / (level.next - level.minimum)) * 100,
      );

  return { ...level, progress, nextName: LEVELS[safeIndex + 1]?.name ?? null };
}

type ConfirmationAction = "leave" | "changePartner" | "delete" | null;

const ProfileView = () => {
  const {
    profile,
    players,
    currentPlayer,
    setCurrentPlayer,
    missions,
    heartsOf,
    spentOf,
    isPaired,
    saveProfile,
    leaveCouple,
    changePartner,
    deleteMyData,
  } = useApp();
  const [editOpen, setEditOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<ConfirmationAction>(null);
  const navigate = useNavigate();

  // A perspectiva de teste deve alterar todo o perfil exibido, não só as missões.
  const isOwnPerspective = currentPlayer === "a";
  const activeProfile = players[currentPlayer];
  const partner = players[otherPlayer(currentPlayer)];
  const style = PLAYER_STYLE[activeProfile.color];

  const completedMissions = useMemo(
    () => missions.filter(
      (mission) =>
        mission.status === "aprovada" &&
        otherPlayer(mission.from) === currentPlayer,
    ).length,
    [missions, currentPlayer],
  );
  const level = getLevel(completedMissions);
  const earnedHearts = heartsOf(currentPlayer);
  const spentHearts = spentOf(currentPlayer);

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

  return (
    <>
      <ScreenBackground>
        <PageHeader
          title="Perfil"
          subtitle={isPaired ? `Casal com ${partner.name}` : "Sem casal"}
        />

        <main className="flex flex-1 flex-col gap-4 px-5 pb-7 text-white">
          <section className={`flex items-center gap-4 rounded-xl border-t-[3px] bg-painel/85 p-4 ${style.border}`}>
            <span
              aria-hidden="true"
              className={`font-titulo grid h-16 w-16 shrink-0 place-items-center rounded-xl text-2xl font-bold text-painel ${style.bg}`}
            >
              {activeProfile.name[0]?.toLocaleUpperCase("pt-BR") ?? "?"}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-titulo truncate text-xl font-bold uppercase">
                {activeProfile.name}
              </h2>
              <p className={`text-sm ${style.text}`}>
                {activeProfile.color === "rosa" ? "Rosa" : "Azul"}
              </p>
              <p className="mt-1 text-xs text-texto-apagado">
                {isPaired ? `Casal com ${partner.name}` : "Você não está em um casal"}
              </p>
              {!isOwnPerspective && (
                <p className="mt-1 text-[10px] font-bold tracking-wide text-texto-apagado uppercase">
                  Perfil de demonstração · somente leitura
                </p>
              )}
            </div>
          </section>

          <section className={`rounded-xl border-t-[3px] bg-painel/85 p-4 ${style.border}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold tracking-widest text-texto-apagado uppercase">
                  Seu nível
                </p>
                <h2 className="font-titulo mt-1 text-2xl font-bold text-white uppercase">
                  {level.name}
                </h2>
              </div>
              <span className={`grid h-10 w-10 place-items-center rounded-lg text-xl text-painel ${style.bg}`} aria-hidden="true">
                ★
              </span>
            </div>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-painel-input" aria-label={`Progresso do nível: ${Math.round(level.progress)}%`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level.progress)}>
              <div
                className={`h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none ${style.bg}`}
                style={{ width: `${level.progress}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 text-xs text-texto-suave">
              <span>{completedMissions} {completedMissions === 1 ? "missão concluída" : "missões concluídas"}</span>
              {level.next !== null ? (
                <span>Próximo: {level.nextName} · faltam {level.next - completedMissions}</span>
              ) : (
                <span>Nível máximo alcançado</span>
              )}
            </div>
          </section>

          <section aria-label="Estatísticas" className="grid grid-cols-3 gap-2">
            <StatCard label="Missões feitas" value={completedMissions} />
            <StatCard label="♥ ganhos" value={earnedHearts} />
            <StatCard label="♥ gastos" value={spentHearts} />
          </section>

          <section className="overflow-hidden rounded-xl border border-white/10 bg-painel/85">
            {isOwnPerspective ? (
              <>
                <ProfileAction onClick={() => setEditOpen(true)} title="Editar nome e cor" description="Atualize sua identificação no casal" />
                <div className="flex items-center justify-between border-t border-white/10 px-4 py-4 opacity-60">
                  <span>
                    <span className="block font-titulo font-bold text-white uppercase">Guardar minha conta</span>
                    <span className="block text-xs text-texto-apagado">Proteção de conta em desenvolvimento</span>
                  </span>
                  <span className="rounded-md bg-painel-input px-2 py-1 text-[10px] font-bold text-texto-apagado uppercase">Em breve</span>
                </div>
                {isPaired && (
                  <ProfileAction
                    title="Alterar parceiro(a)"
                    description="Encerrar este vínculo e conectar outra pessoa"
                    onClick={() => setConfirmation("changePartner")}
                  />
                )}
                <ProfileAction
                  title="Sair do casal"
                  description="Desfazer o pareamento sem apagar o histórico"
                  onClick={() => setConfirmation("leave")}
                />
                <ProfileAction
                  title="Apagar meus dados"
                  description="Remover perfil e dados locais deste protótipo"
                  onClick={() => setConfirmation("delete")}
                  danger
                />
              </>
            ) : (
              <div className="border-t border-white/10 px-4 py-4">
                <p className="font-titulo font-bold text-white uppercase">Perfil do parceiro(a)</p>
                <p className="mt-1 text-xs leading-relaxed text-texto-apagado">
                  Esta é uma visualização de demonstração para testar o outro lado do casal. A edição de perfil e as ações de conta ficam disponíveis somente no perfil cadastrado neste aparelho.
                </p>
              </div>
            )}
            <Link
              to="/ajustes"
              className="flex items-center justify-between border-t border-white/10 px-4 py-4 active:bg-white/5"
            >
              <span>
                <span className="block font-titulo font-bold text-white uppercase">Ajustes</span>
                <span className="block text-xs text-texto-apagado">Preferências deste aparelho</span>
              </span>
              <span className="text-xl text-texto-apagado" aria-hidden="true">›</span>
            </Link>
          </section>

          <section className="pt-2">
            <h2 className="font-titulo mb-2 text-sm font-bold tracking-wide text-texto-apagado uppercase">
              Alternar perspectiva de teste
            </h2>
            <p className="mb-3 text-xs text-texto-suave">
              Use para simular as ações do parceiro(a) neste aparelho. No pareamento real, cada pessoa terá sua própria sessão.
            </p>
            <PlayerSwitch
              current={currentPlayer}
              players={players}
              onChange={setCurrentPlayer}
            />
          </section>
        </main>
      </ScreenBackground>

      <ProfileEditModal
        open={editOpen && isOwnPerspective}
        profile={profile}
        onClose={() => setEditOpen(false)}
        onSave={saveProfile}
      />

      <ConfirmationDialog
        open={isOwnPerspective && confirmation === "leave"}
        title="Sair do casal?"
        description="Seu perfil continuará salvo e os dados em memória desta sessão não serão apagados. Como ainda não há backend, o histórico não é sincronizado nem transferido para outro aparelho; isso será garantido pelo Supabase no pareamento real."
        confirmLabel="Sair do casal"
        onClose={() => setConfirmation(null)}
        onConfirm={() => {
          leaveCouple();
          setConfirmation(null);
          navigate("/comecar");
        }}
      />

      <ConfirmationDialog
        open={isOwnPerspective && confirmation === "changePartner"}
        title="Alterar parceiro(a)?"
        description="Seu perfil e suas preferências continuarão salvos. Para este protótipo local, as missões, recompensas e resgates do casal atual serão limpos antes de iniciar um novo pareamento, evitando que dados de uma relação sejam exibidos para outra. Na versão Supabase, o histórico continuará vinculado ao casal anterior e o novo vínculo terá seus próprios dados."
        confirmLabel="Conectar outra pessoa"
        danger
        onClose={() => setConfirmation(null)}
        onConfirm={() => {
          changePartner();
          setConfirmation(null);
          navigate("/comecar");
        }}
      />

      <ConfirmationDialog
        open={isOwnPerspective && confirmation === "delete"}
        title="Apagar meus dados?"
        description="Esta ação remove seu perfil e os registros em memória deste protótipo neste aparelho, além de restaurar as preferências locais ao padrão. Como os exemplos atuais não são persistidos no banco, os dados de demonstração iniciais poderão reaparecer ao recarregar o app."
        confirmLabel="Apagar dados"
        danger
        onClose={() => setConfirmation(null)}
        onConfirm={() => {
          deleteMyData();
          setConfirmation(null);
          navigate("/");
        }}
      />
    </>
  );
};

interface StatCardProps {
  label: string;
  value: number;
}

function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="flex min-w-0 flex-col justify-between rounded-xl border border-white/10 bg-painel/85 p-3">
      <p className="font-titulo text-[11px] leading-tight font-bold text-texto-apagado uppercase">{label}</p>
      <p className="font-titulo mt-2 text-2xl font-bold text-white tabular-nums">{value}</p>
    </div>
  );
}

interface ProfileActionProps {
  title: string;
  description: string;
  onClick: () => void;
  danger?: boolean;
}

function ProfileAction({ title, description, onClick, danger = false }: ProfileActionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-3 border-t border-white/10 px-4 py-4 text-left active:bg-white/5"
    >
      <span>
        <span className={`block font-titulo font-bold uppercase ${danger ? "text-rosa-suave" : "text-white"}`}>{title}</span>
        <span className="block text-xs text-texto-apagado">{description}</span>
      </span>
      <span className="text-xl text-texto-apagado" aria-hidden="true">›</span>
    </button>
  );
}

export default ProfileView;
