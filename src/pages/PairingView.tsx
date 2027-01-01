import { useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate } from "react-router";
import { useApp } from "../hooks/useApp";
import type { PlayerColor } from "../types";
import { ArrowLeft, Check } from "lucide-react";
import * as m from "motion/react-m";
import { slideIn, tap } from "../lib/motion";
import { HeartIcon } from "../components/HeartIcon";

type Step = "perfil" | "parear";
const COLOR_OPTIONS: Record<
  PlayerColor,
  { label: string; bg: string; text: string }
> = {
  rosa: { label: "Rosa", bg: "bg-rosa", text: "text-rosa" },
  azul: { label: "Azul", bg: "bg-mapa-rio", text: "text-mapa-rio" },
};
const COLOR_KEYS: PlayerColor[] = ["rosa", "azul"];

// ------------------------------------------

interface ProfileStepProps {
  name: string;
  color: PlayerColor;
  onNameChange: (name: string) => void;
  onColorChange: (color: PlayerColor) => void;
  onConfirm: () => void;
  busy: boolean;
  error: string;
}

const ProfileStep = ({
  name,
  color,
  onNameChange,
  onColorChange,
  onConfirm,
  busy,
  error,
}: ProfileStepProps) => {
  const canContinue = name.trim().length > 0 && !busy;

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (canContinue) onConfirm();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border-t-[3px] border-rosa bg-painel p-4"
    >
      <label
        htmlFor="name"
        className="font-titulo text-lg font-bold text-white uppercase"
      >
        Como quer ser chamado(a)?
      </label>
      <input
        id="name"
        value={name}
        onChange={(e) => onNameChange(e.target.value)}
        maxLength={20}
        autoComplete="nickname"
        placeholder="Seu nome ou apelido"
        className="mt-2 w-full rounded-lg border border-texto-apagado/40 bg-painel-input px-4 py-3 text-white placeholder:text-texto-apagado/60"
      />

      <p className="font-titulo mt-5 text-lg font-bold text-white uppercase">
        Escolha sua cor
      </p>
      <div className="mt-2 flex gap-4" role="group" aria-label="Cor do jogador">
        {COLOR_KEYS.map((key) => {
          const selected = color === key;
          return (
            <m.button
              {...tap}
              key={key}
              type="button"
              onClick={() => onColorChange(key)}
              aria-pressed={selected}
              aria-label={COLOR_OPTIONS[key].label}
              className={`grid h-14 w-14 place-items-center rounded-full text-painel ${COLOR_OPTIONS[key].bg} ${
                selected ? "ring-4 ring-white" : "opacity-60"
              }`}
            >
              {selected && <Check size={24} aria-hidden="true" />}
            </m.button>
          );
        })}
      </div>

      <p className="mt-5 text-sm text-texto-suave">
        Seus corações vão aparecer assim:
      </p>
      <p
        className={`font-titulo text-2xl font-bold ${COLOR_OPTIONS[color].text}`}
      >
        <HeartIcon decorative /> {name.trim() || "Seu nome"}
      </p>

      <m.button
        {...(canContinue ? tap : {})}
        type="submit"
        disabled={!canContinue}
        className="font-titulo mt-5 w-full rounded-xl bg-rosa py-3 text-lg font-bold tracking-wide text-painel uppercase disabled:opacity-40"
      >
        {busy ? "Salvando…" : "Continuar"}
      </m.button>
      {error && <p role="alert" className="mt-2 text-center text-xs text-rosa-suave">{error}</p>}

      <p className="mt-3 text-center text-xs text-texto-apagado">
        Sem cadastro. O acesso à conta fica neste aparelho, e limpar o
        navegador faz você perdê-lo.
      </p>
    </form>
  );
};

// ---------------------------

interface PairingStepProps {
  name: string;
  onComplete: () => Promise<void>;
}

const PairingStep = ({ name, onComplete }: PairingStepProps) => {
  const { createCouple, joinCouple } = useApp();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState("");

  const [codeFeedback, setCodeFeedback] = useState("");

  const canJoin = !busy && joinCode.replace(/[^A-Z0-9]/g, "").length >= 6;

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (cause) {
      const message = (cause as { message?: string }).message ?? "";
      if (message.includes("codigo_invalido")) setError("Código inválido.");
      else if (message.includes("casal_cheio")) setError("Esse casal já está completo.");
      else if (message.includes("saia_do_casal_atual")) setError("Saia do casal atual antes de entrar em outro.");
      else setError("Não deu certo. Tente de novo.");
      console.error(cause);
    } finally {
      setBusy(false);
    }
  }

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCodeFeedback("Código copiado.");
    } catch {
      setCodeFeedback("Não foi possível copiar. Anote o código acima.");
    }
  }

  async function shareCode(code: string) {
    if (!navigator.share) return copyCode(code);
    try {
      await navigator.share({ text: `Meu código no Duo Quest: ${code}` });
    } catch (error) {
      // Fechar a folha de compartilhamento não é um erro.
      if (error instanceof Error && error.name !== "AbortError") await copyCode(code);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-texto-suave">
        Olá, <strong className="text-white">{name}</strong>! Agora conecte-se ao
        seu parceiro(a).
      </p>

      {/* ---------- Criar casal ---------- */}
      <section className="rounded-xl border-t-[3px] border-rosa bg-painel p-4">
        <h2 className="font-titulo text-lg font-bold text-rosa uppercase">
          Criar casal
        </h2>
        <p className="mt-1 text-sm text-texto-suave">
          Gere um código de convite e envie para seu parceiro(a).
        </p>

        {inviteCode === null ? (
          <m.button
            {...tap}
            type="button"
            disabled={busy}
            onClick={() => void run(async () => setInviteCode(await createCouple()))}
            className="font-titulo mt-3 w-full rounded-xl bg-rosa py-3 text-lg font-bold tracking-wide text-painel uppercase"
          >
            Gerar código
          </m.button>
        ) : (
          <>
            <div className="mt-3 flex items-center justify-between rounded-lg border border-texto-apagado/40 bg-painel-input px-4 py-3">
              <span className="font-titulo text-2xl tracking-widest text-white">
                {inviteCode}
              </span>
              <m.button
                {...tap}
                type="button"
                onClick={() => void copyCode(inviteCode)}
                className="min-h-[44px] text-sm text-texto-apagado underline"
              >
                Copiar
              </m.button>
            </div>
            {codeFeedback && (
              <p role="status" className="mt-2 text-xs text-texto-suave">{codeFeedback}</p>
            )}
            <m.button
              {...tap}
              type="button"
              onClick={() => void shareCode(inviteCode)}
              className="font-titulo mt-3 w-full rounded-xl bg-rosa py-3 text-lg font-bold tracking-wide text-painel uppercase"
            >
              Compartilhar código
            </m.button>
            <m.button
              {...tap}
              type="button"
              disabled={busy}
              onClick={() => void run(onComplete)}
              className="font-titulo mt-2 w-full rounded-xl border border-rosa/60 py-3 text-base font-bold tracking-wide text-rosa uppercase"
            >
              Ir para missões
            </m.button>
          </>
        )}
      </section>

      <p className="text-center text-sm text-texto-suave">ou</p>

      {/* ---------- Entrar no casal ---------- */}
      <section className="rounded-xl border-t-[3px] border-mapa-rio bg-painel p-4">
        <h2 className="font-titulo text-lg font-bold text-mapa-rio uppercase">
          Entrar no casal
        </h2>
        <p className="mt-1 text-sm text-texto-suave">
          Digite o código que você recebeu.
        </p>

        <label htmlFor="codigo" className="sr-only">
          Código do casal
        </label>
        <input
          id="codigo"
          value={joinCode}
          onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
          maxLength={7}
          placeholder="Código do casal"
          className="font-titulo mt-3 w-full rounded-lg border border-texto-apagado/40 bg-painel-input px-4 py-3 text-center text-xl tracking-widest text-white placeholder:text-base placeholder:tracking-normal placeholder:text-texto-apagado/60"
        />

        <m.button
          {...(canJoin ? tap : {})}
          type="button"
          disabled={!canJoin}
          onClick={() => void run(async () => {
            await joinCouple(joinCode);
            await onComplete();
          })}
          className="font-titulo mt-3 w-full rounded-xl bg-mapa-rio py-3 text-lg font-bold tracking-wide text-painel uppercase disabled:opacity-40"
        >
          Entrar
        </m.button>
      </section>

      {error && <p role="alert" className="text-center text-sm text-rosa-suave">{error}</p>}
    </div>
  );
};

// ---------------------------

interface PairingViewProps {
  startAtProfile?: boolean;
}

export const PairingView = ({ startAtProfile = false }: PairingViewProps) => {
  const { profile, saveProfile, refreshAccount } = useApp();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [step, setStep] = useState<Step>(() =>
    startAtProfile || !profile ? "perfil" : "parear",
  );
  const [name, setName] = useState(() => profile?.name ?? "");
  const [color, setColor] = useState<PlayerColor>(() => profile?.color ?? "rosa");

  const navigate = useNavigate();

  async function handleProfileConfirm() {
    setSaving(true);
    setSaveError("");
    try {
      await saveProfile({ name: name.trim(), color });
      setStep("parear");
    } catch (error) {
      console.error(error);
      setSaveError("Não foi possível salvar. Tente de novo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="relative flex min-h-full flex-col bg-[url('/login-bg.webp')] bg-cover bg-top bg-no-repeat">
      <div className="absolute inset-0 bg-noite/75" aria-hidden="true" />

      <header className="relative z-10 flex items-center gap-3 px-4 pt-6">
        <m.button
          {...tap}
          type="button"
          aria-label="Voltar"
          onClick={() =>
            step === "parear" ? setStep("perfil") : navigate("/")
          }
          className={`grid h-[44px] w-[44px] place-items-center rounded-lg bg-painel text-white ${step === "parear" ? "grid" : "hidden"}`}
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </m.button>
        <h1
          className={`font-titulo text-2xl font-bold text-white uppercase ${step === "parear" ? "" : "pl-4 pt-4"}`}
        >
          {step === "perfil" ? "Vamos começar" : "Parear casal"}
        </h1>
      </header>

      <m.div key={step} {...slideIn} className="relative z-10 flex flex-col justify-center px-6 py-8">
        {step === "perfil" ? (
          <ProfileStep
            name={name}
            color={color}
            onNameChange={setName}
            onColorChange={setColor}
            onConfirm={() => void handleProfileConfirm()}
            busy={saving}
            error={saveError}
          />
        ) : (
          <PairingStep
            name={name.trim()}
            onComplete={async () => {
              await refreshAccount();
              navigate("/missoes");
            }}
          />
        )}
      </m.div>
    </main>
  );
};
