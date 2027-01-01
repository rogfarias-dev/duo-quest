import { useCallback, useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { ConfirmationDialog } from "../components/ConfirmationDialog";
import { PlayerSwitch } from "../components/PlayerSwitch";
import { ProfileEditModal } from "../components/ProfileEditModal";
import { PLAYER_STYLE, otherPlayer } from "../data/players";
import { useApp } from "../hooks/useApp";
import ScreenBackground from "../components/ScreenBackground";
import PageHeader from "../components/PageHeader";
import { ChevronRight, Star } from "lucide-react";
import * as m from "motion/react-m";
import { MotionLink } from "../components/MotionLink";
import { reveal, tapCard } from "../lib/motion";
import { HeartIcon } from "../components/HeartIcon";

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

type ConfirmationAction = "leave" | "delete" | null;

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
    deleteMyData,
  } = useApp();
  const [editOpen, setEditOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<ConfirmationAction>(null);
  const navigate = useNavigate();
  const [actionError, setActionError] = useState("");

  async function runAccountAction(action: () => Promise<void>, nextRoute?: string) {
    setActionError("");
    try {
      await action();
      if (nextRoute) navigate(nextRoute);
    } catch (error) {
      console.error(error);
      setActionError("Não deu certo. Verifique sua conexão e tente de novo.");
    }
  }
  const closeEdit = useCallback(() => setEditOpen(false), []);
  const closeConfirmation = useCallback(() => setConfirmation(null), []);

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
          {actionError && <p role="alert" className="text-sm text-rosa-suave">{actionError}</p>}

          <m.section {...reveal(0)} className={`flex items-center gap-4 rounded-xl border-t-[3px] bg-painel p-4 ${style.border}`}>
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
          </m.section>

          <m.section {...reveal(1)} className={`rounded-xl border-t-[3px] bg-painel p-4 ${style.border}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold tracking-widest text-texto-apagado uppercase">
                  Seu nível
                </p>
                <h2 className="font-titulo mt-1 text-2xl font-bold text-white uppercase">
                  {level.name}
                </h2>
              </div>
              <span className={`grid h-10 w-10 place-items-center rounded-lg text-painel ${style.bg}`} aria-hidden="true">
                <Star size={20} fill="currentColor" />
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
          </m.section>

          <m.section {...reveal(2)} aria-label="Estatísticas" className="grid grid-cols-3 gap-2">
            <StatCard label="Missões feitas" value={completedMissions} />
            <StatCard label={<><HeartIcon /> ganhos</>} value={earnedHearts} />
            <StatCard label={<><HeartIcon /> gastos</>} value={spentHearts} />
          </m.section>

          <m.section {...reveal(3)} className="overflow-hidden rounded-xl border border-white/10 bg-painel">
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
            <MotionLink
              {...tapCard}
              to="/ajustes"
              className="flex items-center justify-between border-t border-white/10 px-4 py-4 active:bg-white/5"
            >
              <span>
                <span className="block font-titulo font-bold text-white uppercase">Ajustes</span>
                <span className="block text-xs text-texto-apagado">Preferências deste aparelho</span>
              </span>
              <ChevronRight size={20} className="shrink-0 text-texto-apagado" aria-hidden="true" />
            </MotionLink>
          </m.section>

          <m.section {...reveal(4)} className="pt-2">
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
          </m.section>
        </main>
      </ScreenBackground>

      <ProfileEditModal
        open={editOpen && isOwnPerspective}
        profile={profile}
        onClose={closeEdit}
        onSave={(next) => void runAccountAction(() => saveProfile(next))}
      />

      <ConfirmationDialog
        open={isOwnPerspective && confirmation === "leave"}
        title="Sair do casal?"
        description="O histórico fica guardado. Você pode voltar usando o mesmo código."
        confirmLabel="Sair do casal"
        onClose={closeConfirmation}
        onConfirm={() => {
          setConfirmation(null);
          void runAccountAction(leaveCouple, "/comecar");
        }}
      />

      <ConfirmationDialog
        open={isOwnPerspective && confirmation === "delete"}
        title="Apagar meus dados?"
        description="Seu nome é anonimizado e você sai do casal. O histórico compartilhado continua para a outra pessoa."
        confirmLabel="Apagar dados"
        danger
        onClose={closeConfirmation}
        onConfirm={() => {
          setConfirmation(null);
          void runAccountAction(deleteMyData, "/");
        }}
      />
    </>
  );
};

interface StatCardProps {
  label: ReactNode;
  value: number;
}

function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="flex min-w-0 flex-col justify-between rounded-xl border border-white/10 bg-painel p-3">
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
    <m.button
      {...tapCard}
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-3 border-t border-white/10 px-4 py-4 text-left active:bg-white/5"
    >
      <span>
        <span className={`block font-titulo font-bold uppercase ${danger ? "text-rosa-suave" : "text-white"}`}>{title}</span>
        <span className="block text-xs text-texto-apagado">{description}</span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-texto-apagado" aria-hidden="true" />
    </m.button>
  );
}

export default ProfileView;
