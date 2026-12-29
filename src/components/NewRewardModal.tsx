import { useEffect, useId, useRef, useState, type SubmitEvent } from "react";
import type { NewReward, PlayerProfile, RewardIconId } from "../types";
import { RewardIconPicker } from "./RewardIconPicker";
import { Button } from "./Button";
import { X } from "lucide-react";
import * as m from "motion/react-m";
import { tap } from "../lib/motion";
import { HeartIcon } from "./HeartIcon";

const COST_SHORTCUTS = [10, 20, 30, 50] as const;

interface NewRewardModalProps {
  open: boolean;
  recipient: PlayerProfile;
  onClose: () => void;
  onSubmit: (reward: NewReward) => boolean;
}

type ModalBodyProps = Omit<NewRewardModalProps, "open">;

function ModalBody({ recipient, onClose, onSubmit }: ModalBodyProps) {
  const [title, setTitle] = useState("");
  const [costInput, setCostInput] = useState("30");
  const [icon, setIcon] = useState<RewardIconId>();
  const [touched, setTouched] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const titleId = useId();
  const nameId = useId();
  const costId = useId();
  const formId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  const parsedCost = Number(costInput);
  const validCost =
    costInput.trim() !== "" &&
    Number.isInteger(parsedCost) &&
    parsedCost >= 5 &&
    parsedCost <= 100;
  const validTitle = title.trim().length > 0 && title.trim().length <= 40;
  const canSubmit = validTitle && validCost;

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

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched(true);
    setSubmitError("");
    if (!canSubmit) return;

    const created = onSubmit({ title: title.trim(), cost: parsedCost, icon });
    if (!created) {
      setSubmitError("Não foi possível criar o prêmio. Confira os dados e tente novamente.");
    }
  }

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      className="animate-sheet-up motion-reduce:animate-none absolute inset-0 z-40 flex flex-col overflow-y-auto bg-[linear-gradient(rgb(11_12_36/0.72),rgb(11_12_36/0.92)),url('/login-bg.webp')] bg-cover bg-top bg-no-repeat outline-none"
    >
      <div className="flex min-h-full flex-col px-5 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-white">
        <header className="flex items-start gap-3">
          <m.button
            {...tap}
            type="button"
            aria-label="Fechar novo prêmio"
            onClick={onClose}
            className="grid h-[44px] w-[44px] shrink-0 place-items-center rounded-lg bg-painel text-white"
          >
            <X size={20} aria-hidden="true" />
          </m.button>
          <div className="min-w-0">
            <p className="font-titulo text-sm font-bold text-rosa uppercase">
              Oferecer para {recipient.name}
            </p>
            <h2
              id={titleId}
              className="font-titulo text-3xl leading-none font-bold uppercase"
            >
              Novo prêmio
            </h2>
          </div>
        </header>

        <div className="mt-7 rounded-xl border-t-[3px] border-mapa-rio bg-painel p-4">
          <form id={formId} onSubmit={handleSubmit} noValidate>
            <label
              htmlFor={nameId}
              className="font-titulo text-lg font-bold uppercase"
            >
              Nome do prêmio
            </label>
            <input
              id={nameId}
              value={title}
              onChange={(event) => setTitle(event.currentTarget.value)}
              onBlur={() => setTouched(true)}
              maxLength={40}
              autoComplete="off"
              placeholder="Ex.: Massagem nos pés"
              className="mt-2 w-full rounded-lg border border-texto-apagado/40 bg-painel-input px-4 py-3 text-white placeholder:text-texto-apagado/60"
              aria-describedby={`${nameId}-counter`}
            />
            <span
              id={`${nameId}-counter`}
              className="mt-1 block text-right text-[11px] text-texto-apagado"
            >
              {title.length}/40
            </span>
            {touched && !validTitle && (
              <p className="mt-1 text-xs text-rosa-suave">
                Digite um nome com até 40 caracteres.
              </p>
            )}

            <p className="font-titulo mt-4 text-lg font-bold uppercase">Ícone</p>
            <RewardIconPicker title={title} value={icon} onChange={setIcon} />

            <label
              htmlFor={costId}
              className="font-titulo mt-5 block text-lg font-bold uppercase"
            >
              Custo em corações
            </label>
            <input
              id={costId}
              type="number"
              inputMode="numeric"
              min={5}
              max={100}
              step={1}
              value={costInput}
              onChange={(event) => setCostInput(event.currentTarget.value)}
              onBlur={() => setTouched(true)}
              className="mt-2 w-full rounded-lg border border-texto-apagado/40 bg-painel-input px-4 py-3 text-xl font-bold text-white"
              aria-describedby={`${costId}-help`}
            />
            <div
              role="group"
              aria-label="Atalhos de custo em corações"
              className="mt-3 grid grid-cols-4 gap-2"
            >
              {COST_SHORTCUTS.map((cost) => {
                const selected = costInput === String(cost);
                return (
                  <m.button
                    {...tap}
                    key={cost}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setCostInput(String(cost))}
                    className={`flex min-w-0 flex-col items-center justify-center rounded-xl border-2 border-rosa py-2 font-titulo text-xl font-bold transition-colors ${selected ? "bg-rosa text-painel" : "text-rosa"}`}
                  >
                    <span>{cost}</span>
                    <span className="text-xs leading-none" aria-hidden="true"><HeartIcon decorative /></span>
                  </m.button>
                );
              })}
            </div>
            <p id={`${costId}-help`} className="mt-2 text-xs text-texto-apagado">
              Escolha um atalho ou digite um valor inteiro de 5 a 100 <HeartIcon />.
            </p>
            {touched && !validCost && (
              <p className="mt-1 text-xs text-rosa-suave">
                O custo deve ser um número inteiro entre 5 e 100 <HeartIcon />.
              </p>
            )}

            <div className="mt-5 border-t border-white/10 pt-3 text-sm leading-relaxed text-texto-suave">
              {recipient.name} verá este prêmio na aba "Para você". Quando
              resgatar, você receberá o aviso para entregar.
            </div>
            {submitError && (
              <p role="alert" className="mt-3 text-sm text-rosa-suave">
                {submitError}
              </p>
            )}
          </form>
        </div>

        <div className="mt-auto pt-6">
          <Button
            size="lg"
            className="w-full rounded-xl"
            type="submit"
            form={formId}
            disabled={!canSubmit}
          >
            Oferecer para {recipient.name}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function NewRewardModal(props: NewRewardModalProps) {
  if (!props.open) return null;
  return <ModalBody key="new-reward" {...props} />;
}
