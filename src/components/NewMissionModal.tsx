import { useEffect, useId, useRef, useState, type SubmitEvent } from "react";
import type { Mission, MissionHearts, MissionStatus, NewMission, PlayerId, PlayerProfile } from "../types";
import ScreenBackground from "./ScreenBackground";
import { PLAYER_STYLE, otherPlayer } from "../data/players";
import { Button } from "./Button";

const HEART_OPTIONS: MissionHearts[] = [1, 2, 3];

const STATUS_STYLE: Record<
  MissionStatus,
  { label: string; border: string; text: string }
> = {
  aberta: {
    label: "Aberta",
    border: "border-status-aberta",
    text: "text-status-aberta",
  },
  em_revisao: {
    label: "Em Revisão",
    border: "border-status-revisao",
    text: "text-status-revisao",
  },
  aprovada: {
    label: "Aprovada",
    border: "border-status-aprovada",
    text: "text-status-aprovada",
  },
};

const INPUT_CLASSES =
  "mt-2 w-full rounded-lg border bg-painel-input px-4 py-3 text-white placeholder:text-texto-apagado/60";

interface HeartsPickerProps {
  value: MissionHearts;
  onChange: (hearts: MissionHearts) => void;
}

function HeartsPicker({ value, onChange }: HeartsPickerProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Valor da missão"
      className="mt-2 grid grid-cols-3 gap-3"
    >
      {HEART_OPTIONS.map((n) => {
        const selected = value === n;
        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`${n} ${n > 1 ? "corações" : "coração"}`}
            onClick={() => onChange(n)}
            className={`flex h-16 items-center justify-center rounded-xl border-2 border-rosa text-2xl active:scale-95 ${selected ? "bg-rosa text-painel" : "text-rosa"}`}
          >
            {"♥".repeat(n)}
          </button>
        );
      })}
    </div>
  );
}

interface SentRowProps {
  mission: Mission;
  confirming: boolean;
  onAskRemove: (id: number) => void;
  onCancel: () => void;
  onConfirm: (id: number) => void;
}

const SentRow = ({
  mission,
  confirming,
  onAskRemove,
  onCancel,
  onConfirm,
}: SentRowProps) => {
  const status = STATUS_STYLE[mission.status];
  const canRemove = mission.status !== "aprovada";

  if (confirming) {
    return (
      <li className="rounded-xl bg-painel/85 p-3">
        <p className="text-sm text-white">Remover "{mission.title}"?</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Button onClick={onCancel}>Cancelar</Button>
          <Button variant="danger" onClick={() => onConfirm(mission.id)}>
            Remover
          </Button>
        </div>
      </li>
    );
  }

  return (
    <li className="flex items-stretch gap-2">
      <div
        className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl border-l-4 bg-painel/85 px-3 py-2.5 ${status.border}`}
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-white">
            {mission.title}
          </p>
          <p className={`text-xs ${status.text}`}>{status.label}</p>
        </div>
        <span className="font-titulo text-lg font-bold text-rosa">
          +{mission.hearts} ♥
        </span>
      </div>

      {canRemove && (
        <button
          type="button"
          aria-label={`Remover ${mission.title}`}
          onClick={() => onAskRemove(mission.id)}
          className="grid w-12 shrink-0 place-items-center rounded-xl border border-white/20 text-texto-apagado active:scale-95"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v5M14 11v5" />
          </svg>
        </button>
      )}
    </li>
  );
};

interface ModalBodyProps {
  currentPlayer: PlayerId;
  players: Record<PlayerId, PlayerProfile>;
  initialHearts: MissionHearts;
  missions: Mission[];
  onClose: () => void;
  onSubmit: (data: NewMission) => void;
  onRemove: (id: number) => void;
}

function ModalBody({
  currentPlayer,
  players,
  initialHearts,
  missions,
  onClose,
  onSubmit,
  onRemove,
}: ModalBodyProps) {
  const [title, setTitle] = useState("");
  const [hint, setHint] = useState("");
  const [hearts, setHearts] = useState<MissionHearts>(initialHearts);

  const [touched, setTouched] = useState(false);

  const [confirmingId, setConfirmingId] = useState<number | null>(null);

  const heading = useId();
  const sentHeading = useId();
  const errorId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus({ preventScroll: true });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );

      if (!focusable || focusable.length === 0) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || active === dialogRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [onClose]);

  const canSend = title.trim().length > 0;
  const showError = !canSend && touched;

  const receiver = players[otherPlayer(currentPlayer)].name;

  const sent = missions.filter((m) => m.from === currentPlayer);

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canSend) {
      setTouched(true);
      return;
    }
    onSubmit({
      title: title.trim(),
      hint: hint.trim() || "Sem dica. Boa sorte!",
      hearts,
    });
    onClose();
  }

  function handleConfirmRemove(id: number) {
    onRemove(id);
    setConfirmingId(null);
  }

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={heading}
      tabIndex={-1}
      className="animate-sheet-up absolute inset-0 z-30 overflow-y-auto overscroll-contain outline-none motion-reduce:animate-none"
    >
      <ScreenBackground>
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col flex-1"
        >
          <header className="flex items-center gap-3 px-6 pt-6">
            <button
              type="button"
              aria-label="Fechar"
              onClick={onClose}
              className="grid h-10 w-10 place-items-center rounded-lg bg-painel/80 text-2xl leading-none text-white active:scale-95"
            >
              ×
            </button>
            <div>
              <p className="text-xs font-bold tracking-widest text-rosa uppercase">
                Enviar para {receiver}
              </p>
              <h1
                id={heading}
                className="font-titulo text-3xl leading-none font-bold text-white uppercase"
              >
                Nova missão
              </h1>
            </div>
          </header>

          <div className="flex-1 space-y-6 px-6 pt-6 pb-6">
            <section
              className={`rounded-xl border-t-[3px] bg-painel/85 p-4 ${PLAYER_STYLE[players[currentPlayer].color].border}`}
            >
              {/* mission title */}
              <label
                htmlFor="mission-title"
                className="font-titulo text-lg font-bold text-white uppercase"
              >
                Sua missão
              </label>

              <input
                id="mission-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => setTouched(true)}
                maxLength={40}
                aria-invalid={showError}
                aria-describedby={showError ? errorId : undefined}
                placeholder="Leve um docinho para mim"
                className={`${INPUT_CLASSES} ${showError ? "border-rosa-suave" : "border-texto-apagado/40"}`}
              />

              <div className="mt-1 flex justify-between text-xs">
                <span id={errorId} className="text-rosa-suave">
                  {showError ? "Escreva o nome da missão para continuar" : ""}
                </span>

                <span className="text-texto-apagado">{title.length}/40</span>
              </div>

              {/* mission hint */}
              <label
                htmlFor="mission-hint"
                className="font-titulo mt-3 block text-lg font-bold text-white uppercase"
              >
                Dica ou recado
              </label>

              <input
                id="mission-hint"
                value={hint}
                onChange={(e) => setHint(e.target.value)}
                maxLength={70}
                placeholder="Açaí com nutella, por favor!"
                className={`${INPUT_CLASSES} border-texto-apagado/40`}
              />

              <p className="text-texto-apagado">{hint.length}/70</p>

              {/* Valor em corações da missão. */}
              <p className="font-titulo mt-3 text-lg font-bold text-white uppercase">
                Valor
              </p>
              <HeartsPicker value={hearts} onChange={setHearts} />
              <p className="mt-2 text-xs text-texto-apagado">
                Quanto vale para cumprir essa missão
              </p>
            </section>

            {/* lista de enviadas pelo proprio usuario */}
            <section aria-labelledby={sentHeading}>
              {/* liga o titulo da lista a propria lista */}
              <h2
                id={sentHeading}
                className="font-titulo text-sm font-bold mb-2 tracking-wide text-texto-apagado uppercase"
              >
                Enviadas por você
              </h2>

              {sent.length === 0 ? (
                <p className="rounded-xl border border-dashed text-texto-apagado/50 p-4 text-sm text-center text-texto-apagado">
                  Nenhuma missão enviada
                </p>
              ) : (
                <ul className="space-y-2">
                  {sent.map((m) => (
                    <SentRow
                      key={m.id}
                      mission={m}
                      confirming={confirmingId === m.id}
                      onAskRemove={setConfirmingId}
                      onCancel={() => setConfirmingId(null)}
                      onConfirm={handleConfirmRemove}
                    />
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* O CTA fica no rodapé do modal e acompanha a rolagem do formulário. */}
          <footer className="sticky bottom-0 z-10 border-t border-white/10 bg-painel/95 px-6 py-4 backdrop-blur">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-rosa px-6 py-4 font-titulo text-base font-bold tracking-wide text-painel uppercase shadow-[0_0_20px_rgba(240,111,176,0.35)] active:scale-[0.99]"
            >
              Enviar missão
            </button>
            <p className="mt-2 text-center text-xs text-texto-apagado">
              Sua missão será enviada para {receiver}.
            </p>
          </footer>
        </form>
      </ScreenBackground>
    </div>
  );
}

interface NewMissionModalProps {
  open: boolean;
  currentPlayer: PlayerId;
  players: Record<PlayerId, PlayerProfile>;
  initialHearts: MissionHearts;
  missions: Mission[];
  onClose: () => void;
  onSubmit: (data: NewMission) => void;
  onRemove: (id: number) => void;
}

export const NewMissionModal = ({ open, ...rest }: NewMissionModalProps) => {
  if (!open) return null;
  return <ModalBody {...rest} />;
};
