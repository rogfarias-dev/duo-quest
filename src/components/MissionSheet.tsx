import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { Mission, PlayerId, PlayerProfile } from "../types";
import { otherPlayer, PLAYER_STYLE } from "../data/players";
import { Chip } from "./Chip";
import { Button } from "./Button";
import { Star } from "lucide-react";
import * as m from "motion/react-m";
import { tap } from "../lib/motion";
import { HeartIcon } from "./HeartIcon";

function getInfo(
  mission: Mission,
  isSender: boolean,
  players: Record<PlayerId, PlayerProfile>,
): ReactNode {
  const sender = players[mission.from].name;
  const receiver = players[otherPlayer(mission.from)].name;

  if (mission.status === "aprovada") {
    return <>Missão aprovada! +{mission.hearts} <HeartIcon /> adicionados ao saldo de {receiver}.</>;
  }

  if (isSender) {
    return mission.status === "em_revisao"
      ? <>Missão concluída por {receiver}. Confira e aprove para liberar {mission.hearts} <HeartIcon />.</>
      : `Aguardando a conclusão de ${receiver}.`;
  }

  return mission.status === "aberta"
    ? `Ao marcar como feita, a missão volta para ${sender} aprovar.`
    : `Aguardando aprovação de ${sender}.`;
}

interface SheetBodyProps {
  mission: Mission;
  currentPlayer: PlayerId;
  players: Record<PlayerId, PlayerProfile>;
  onClose: () => void;
  onSubmit: (id: string) => void;
  onApprove: (id: string) => void;
  onRedo: (id: string) => void;
  onRemove: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  isFavorite: boolean;
}

function SheetBody({
  mission,
  currentPlayer,
  players,
  onClose,
  onSubmit,
  onApprove,
  onRedo,
  onRemove,
  onToggleFavorite,
  isFavorite,
}: SheetBodyProps) {
  const [confirmRemove, setConfirmRemove] = useState(false);
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  const isSender = mission.from === currentPlayer;
  const sender = players[mission.from];
  const receiver = players[otherPlayer(mission.from)];
  const senderStyle = PLAYER_STYLE[sender.color];

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus({ preventScroll: true });
    return () => previous?.focus({ preventScroll: true });
  }, []);

  function run(action: (id: string) => void) {
    action(mission.id);
    onClose();
  }

  const info = confirmRemove
    ? "Remover esta missão? Isso não pode ser desfeito."
    : getInfo(mission, isSender, players);

  return (
    <div className="absolute inset-0 z-30 flex items-end">
      <button
        type="button"
        aria-label="Fechar"
        tabIndex={-1}
        onClick={onClose}
        className="animate-fade-in absolute inset-0 bg-noite/75 motion-reduce:animate-none"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="animate-sheet-up relative max-h-full w-full overflow-y-auto rounded-t-[18px] border-t-[3px] border-rosa bg-painel px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-white outline-none motion-reduce:animate-none"
      >
        <div
          className="mx-auto mb-4 h-1.5 w-11 rounded-full bg-white/30"
          aria-hidden="true"
        />

        <div className="flex gap-3">
          <span
            aria-hidden="true"
            className={`font-titulo grid h-10 w-10 shrink-0 place-items-center text-xl font-bold text-painel ${senderStyle.bg}`}
          >
            {sender.name[0]?.toLocaleUpperCase("pt-BR") ?? "?"}
          </span>

          <div className="min-w-0 flex-1">
            <h2
              id={titleId}
              className="font-titulo text-lg leading-tight font-bold uppercase"
            >
              {mission.title}
            </h2>
            <p className="text-sm text-texto-suave">{mission.hint}</p>
            <p className="mt-0.5 text-xs text-texto-apagado">
              De {sender.name} para {receiver.name}
            </p>
            <div className="mt-2">
              <Chip status={mission.status} />
            </div>
          </div>
          <span className={`font-titulo text-xl font-bold ${senderStyle.text}`}>
            {mission.hearts} <HeartIcon />
          </span>
        </div>

        {!confirmRemove && (
          <m.button
            {...tap}
            type="button"
            aria-pressed={isFavorite}
            onClick={() => onToggleFavorite(mission.id)}
            className={`mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${isFavorite ? "border-rosa bg-rosa/10 text-rosa" : "border-white/15 text-texto-apagado"}`}
          >
            <Star size={16} fill={isFavorite ? "currentColor" : "none"} aria-hidden="true" />
            {isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
          </m.button>
        )}

        <p
          aria-live="polite"
          className="mt-4 border-t border-white/10 pt-3 text-xs leading-relaxed text-texto-suave"
        >
          {info}
        </p>

        <div className="mt-4 flex flex-col gap-2.5">
          {confirmRemove ? (
            <>
              <Button size="lg" onClick={() => setConfirmRemove(false)}>
                Cancelar
              </Button>
              <Button size="lg" variant="danger" onClick={() => run(onRemove)}>
                Remover missão
              </Button>
            </>
          ) : (
            <>
              {!isSender && mission.status === "aberta" && (
                <Button size="lg" onClick={() => run(onSubmit)}>
                  Marcar como feita
                </Button>
              )}

              {isSender && mission.status === "em_revisao" && (
                <>
                  <Button size="lg" onClick={() => run(onApprove)}>
                    Aprovar +{mission.hearts} <HeartIcon />
                  </Button>
                  <div className="grid grid-cols-2 gap-2.5">
                    <Button size="lg" variant="secondary" onClick={() => run(onRedo)}>
                      Refazer
                    </Button>
                    <Button
                      size="lg"
                      variant="danger"
                      onClick={() => setConfirmRemove(true)}
                    >
                      Remover
                    </Button>
                  </div>
                </>
              )}

              {isSender && mission.status === "aberta" && (
                <Button
                  size="lg"
                  variant="danger"
                  onClick={() => setConfirmRemove(true)}
                >
                  Remover missão
                </Button>
              )}

              <Button variant="ghost" onClick={onClose}>
                Fechar
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

interface MissionSheetProps {
  mission: Mission | null;
  currentPlayer: PlayerId;
  players: Record<PlayerId, PlayerProfile>;
  onClose: () => void;
  onSubmit: (id: string) => void;
  onApprove: (id: string) => void;
  onRedo: (id: string) => void;
  onRemove: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export function MissionSheet({ mission, ...rest }: MissionSheetProps) {
  if (!mission) return null;

  const isFavorite = mission.favoriteBy.includes(rest.currentPlayer);
  return <SheetBody key={mission.id} mission={mission} isFavorite={isFavorite} {...rest} />;
}
