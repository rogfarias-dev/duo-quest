import { useId, useRef, useState, type SubmitEvent } from "react";
import type { Mission, NewMission, PlayerId } from "../types";
import ScreenBackground from "./ScreenBackground";
import { PLAYERS, PLAYER_STYLE, otherPlayer } from "../data/players";

const REWARDS = [1, 2, 3] as const;
type Reward = (typeof REWARDS)[number];

const INPUT_CLASSES =
  "mt-2 w-full rounded-lg border bg-painel-input px-4 py-3 text-white placeholder:text-texto-apagado-60";

interface RewardPickerProps {
  value: Reward;
  onChange: (reward: Reward) => void;
}

function RewardPicker({ value, onChange }: RewardPickerProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Recompensa"
      className="mt-2 grid grid-cols-3 gap-3"
    >
      {REWARDS.map((n) => {
        const selected = value === n;
        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`${n} ${n}> 1 ? 'corações' : 'coração'`}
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

interface ModalBodyProps {
  currentPlayer: PlayerId;
  missions: Mission[];
  onClose: () => void;
  onSubmit: (data: NewMission) => void;
  // onRemove: (id: number) => void;
}

function ModalBody({
  currentPlayer,
  missions,
  onClose,
  onSubmit,
}: ModalBodyProps) {
  const [title, setTitle] = useState("");
  const [hint, setHint] = useState("");
  const [reward, setReward] = useState<Reward>(2);

  const [touched, setTouched] = useState(false);

  const heading = useId();
  const sentHeading = useId();
  const errorId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  const canSend = title.trim().length > 0;
  const showError = !canSend && touched;

  const receiver = PLAYERS[otherPlayer(currentPlayer)].name;

  const sent = missions.filter((m) => m.from === currentPlayer);

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canSend) {
      setTouched(true);
      return;
    }
    onSubmit({
      title: title.trim(),
      hint: hint.trim() || "Sem dica, boa sorte!",
      reward,
    });
    onClose();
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
              className={`rounded-xl border-t-[3px] bg-painel/85 p-4 ${PLAYER_STYLE[currentPlayer].border}`}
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

              {/* mission reward */}
              <p className="font-titulo mt-3 text-lg font-bold text-white uppercase">
                Recompensa
              </p>
              <RewardPicker value={reward} onChange={setReward} />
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
                <p>testes</p>
              )}
            </section>
          </div>
        </form>
      </ScreenBackground>
    </div>
  );
}

interface NewMissionModalProps {
  open: boolean;
  currentPlayer: PlayerId;
  missions: Mission[];
  onClose: () => void;
  onSubmit: (data: NewMission) => void;
  onRemove: (id: number) => void;
}

export const NewMissionModal = ({ open, ...rest }: NewMissionModalProps) => {
  if (!open) return null;
  return <ModalBody {...rest} />;
};
