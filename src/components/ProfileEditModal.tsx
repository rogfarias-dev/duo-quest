import { useEffect, useId, useRef, useState, type SubmitEvent } from "react";
import type { PlayerColor, Profile } from "../types";
import { Button } from "./Button";

const COLOR_OPTIONS: Record<
  PlayerColor,
  { label: string; background: string; foreground: string }
> = {
  rosa: {
    label: "Rosa",
    background: "bg-rosa",
    foreground: "text-rosa",
  },
  azul: {
    label: "Azul",
    background: "bg-mapa-rio",
    foreground: "text-mapa-rio",
  },
};

interface ProfileEditModalProps {
  open: boolean;
  profile: Profile;
  onClose: () => void;
  onSave: (profile: Profile) => void;
}

type ModalBodyProps = Omit<ProfileEditModalProps, "open">;

function ModalBody({ profile, onClose, onSave }: ModalBodyProps) {
  const [name, setName] = useState(profile.name);
  const [color, setColor] = useState<PlayerColor>(profile.color);
  const titleId = useId();
  const nameId = useId();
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
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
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
    const normalizedName = name.trim();
    if (!normalizedName || normalizedName.length > 20) return;
    onSave({ name: normalizedName, color });
    onClose();
  }

  return (
    <div className="absolute inset-0 z-40 overflow-y-auto bg-noite/85 px-4 py-8">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="mx-auto mt-6 w-full max-w-md rounded-2xl border-t-[3px] border-rosa bg-painel p-5 text-white outline-none"
      >
        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-widest text-rosa uppercase">
              Seu perfil
            </p>
            <h2 id={titleId} className="font-titulo text-3xl font-bold uppercase">
              Editar dados
            </h2>
          </div>
          <button
            type="button"
            aria-label="Fechar edição de perfil"
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-lg bg-painel-input text-2xl text-white"
          >
            ×
          </button>
        </header>

        <form onSubmit={handleSubmit} className="mt-6">
          <label htmlFor={nameId} className="font-titulo text-lg font-bold uppercase">
            Nome
          </label>
          <input
            id={nameId}
            autoFocus
            autoComplete="nickname"
            maxLength={20}
            value={name}
            onChange={(event) => setName(event.currentTarget.value)}
            className="mt-2 w-full rounded-lg border border-texto-apagado/40 bg-painel-input px-4 py-3 text-white outline-none focus:border-rosa"
          />
          <p className="mt-1 text-right text-xs text-texto-apagado">{name.length}/20</p>

          <p className="font-titulo mt-5 text-lg font-bold uppercase">Sua cor</p>
          <div className="mt-3 grid grid-cols-2 gap-3" role="group" aria-label="Escolha sua cor">
            {(Object.keys(COLOR_OPTIONS) as PlayerColor[]).map((option) => {
              const selected = color === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setColor(option)}
                  className={`flex items-center justify-center gap-2 rounded-xl border-2 px-3 py-3 font-titulo font-bold uppercase ${selected ? "border-white" : "border-white/20"} ${COLOR_OPTIONS[option].foreground}`}
                >
                  <span className={`h-4 w-4 rounded-full ${COLOR_OPTIONS[option].background}`} aria-hidden="true" />
                  {COLOR_OPTIONS[option].label}
                  {selected && <span aria-hidden="true">✓</span>}
                </button>
              );
            })}
          </div>

          <div className="mt-5 rounded-lg bg-painel-input p-3">
            <p className="text-xs text-texto-apagado">Prévia</p>
            <p className={`font-titulo mt-1 text-2xl font-bold ${COLOR_OPTIONS[color].foreground}`}>
              ♥ {name.trim() || "Seu nome"}
            </p>
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={!name.trim()}
            className="mt-6 w-full rounded-xl"
          >
            Salvar alterações
          </Button>
        </form>
      </div>
    </div>
  );
}

export function ProfileEditModal(props: ProfileEditModalProps) {
  if (!props.open) return null;
  return <ModalBody key={`${props.profile.name}-${props.profile.color}`} {...props} />;
}
