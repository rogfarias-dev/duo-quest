import { useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate } from "react-router";
import { useApp } from "../hooks/useApp";
import type { PlayerColor } from "../types";

type Step = "perfil" | "parear";
const COLOR_OPTIONS: Record<
  PlayerColor,
  { label: string; bg: string; text: string }
> = {
  rosa: { label: "Rosa", bg: "bg-rosa", text: "text-rosa" },
  azul: { label: "Azul", bg: "bg-mapa-rio", text: "text-mapa-rio" },
};
const COLOR_KEYS: PlayerColor[] = ["rosa", "azul"];

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
function fakeInviteCode(): string {
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return `${code.slice(0, 3)}-${code.slice(3)}`;
}

// ------------------------------------------

interface ProfileStepProps {
  name: string;
  color: PlayerColor;
  onNameChange: (name: string) => void;
  onColorChange: (color: PlayerColor) => void;
  onConfirm: () => void;
}

const ProfileStep = ({
  name,
  color,
  onNameChange,
  onColorChange,
  onConfirm,
}: ProfileStepProps) => {
  const canContinue = name.trim().length > 0;

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (canContinue) onConfirm();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border-t-[3px] border-rosa bg-painel/85 p-4"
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
            <button
              key={key}
              type="button"
              onClick={() => onColorChange(key)}
              aria-pressed={selected}
              aria-label={COLOR_OPTIONS[key].label}
              className={`grid h-14 w-14 place-items-center rounded-full text-2xl font-bold text-painel ${COLOR_OPTIONS[key].bg} ${
                selected ? "ring-4 ring-white" : "opacity-60"
              }`}
            >
              {selected ? "✓" : ""}
            </button>
          );
        })}
      </div>

      <p className="mt-5 text-sm text-texto-suave">
        Seus corações vão aparecer assim:
      </p>
      <p
        className={`font-titulo text-2xl font-bold ${COLOR_OPTIONS[color].text}`}
      >
        ♥ {name.trim() || "Seu nome"}
      </p>

      <button
        type="submit"
        disabled={!canContinue}
        className="font-titulo mt-5 w-full rounded-xl bg-rosa py-3 text-lg font-bold tracking-wide text-painel uppercase active:scale-95 disabled:opacity-40 disabled:active:scale-100"
      >
        Continuar
      </button>

      <p className="mt-3 text-center text-xs text-texto-apagado">
        Sem cadastro. Seus dados ficam neste aparelho, e limpar o navegador
        remove sua conta.
      </p>
    </form>
  );
};

// ---------------------------

interface PairingStepProps {
  name: string;
  onComplete: () => void;
}

const PairingStep = ({ name, onComplete }: PairingStepProps) => {
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState("");

  const canJoin = joinCode.replace("-", "").length >= 6;
  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-texto-suave">
        Olá, <strong className="text-white">{name}</strong>! Agora conecte-se ao
        seu parceiro(a).
      </p>

      {/* ---------- Criar casal ---------- */}
      <section className="rounded-xl border-t-[3px] border-rosa bg-painel/85 p-4">
        <h2 className="font-titulo text-lg font-bold text-rosa uppercase">
          Criar casal
        </h2>
        <p className="mt-1 text-sm text-texto-suave">
          Gere um código de convite e envie para seu parceiro(a).
        </p>

        {inviteCode === null ? (
          <button
            type="button"
            onClick={() => setInviteCode(fakeInviteCode())}
            className="font-titulo mt-3 w-full rounded-xl bg-rosa py-3 text-lg font-bold tracking-wide text-painel uppercase active:scale-95"
          >
            Gerar código
          </button>
        ) : (
          <>
            <div className="mt-3 flex items-center justify-between rounded-lg border border-texto-apagado/40 bg-painel-input px-4 py-3">
              <span className="font-titulo text-2xl tracking-widest text-white">
                {inviteCode}
              </span>
              <button
                type="button"
                className="text-sm text-texto-apagado underline"
              >
                Copiar
              </button>
            </div>
            <button
              type="button"
              className="font-titulo mt-3 w-full rounded-xl bg-rosa py-3 text-lg font-bold tracking-wide text-painel uppercase active:scale-95"
            >
              Compartilhar código
            </button>
            <button
              type="button"
              onClick={onComplete}
              className="font-titulo mt-2 w-full rounded-xl border border-rosa/60 py-3 text-base font-bold tracking-wide text-rosa uppercase active:scale-95"
            >
              Ir para missões
            </button>
          </>
        )}
      </section>

      <p className="text-center text-sm text-texto-suave">ou</p>

      {/* ---------- Entrar no casal ---------- */}
      <section className="rounded-xl border-t-[3px] border-mapa-rio bg-painel/85 p-4">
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

        <button
          type="button"
          disabled={!canJoin}
          onClick={onComplete}
          className="font-titulo mt-3 w-full rounded-xl bg-mapa-rio py-3 text-lg font-bold tracking-wide text-painel uppercase active:scale-95 disabled:opacity-40 disabled:active:scale-100"
        >
          Entrar
        </button>
      </section>
    </div>
  );
};

// ---------------------------

interface PairingViewProps {
  startAtProfile?: boolean;
}

export const PairingView = ({ startAtProfile = false }: PairingViewProps) => {
  const { profile, saveProfile, completePairing } = useApp();
  const [step, setStep] = useState<Step>(() =>
    startAtProfile || !profile ? "perfil" : "parear",
  );
  const [name, setName] = useState(() => profile?.name ?? "");
  const [color, setColor] = useState<PlayerColor>(() => profile?.color ?? "rosa");

  const navigate = useNavigate();

  function handleProfileConfirm() {
    saveProfile({ name: name.trim(), color });
    setStep("parear");
  }

  return (
    <main className="relative flex min-h-full flex-col bg-[url('/login-bg.png')] bg-cover bg-top bg-no-repeat">
      <div className="absolute inset-0 bg-[#0c0c23]/75" aria-hidden="true" />

      <header className="relative z-10 flex items-center gap-3 px-4 pt-6">
        <button
          type="button"
          aria-label="Voltar"
          onClick={() =>
            step === "parear" ? setStep("perfil") : navigate("/")
          }
          className={`grid h-10 w-10 place-items-center rounded-lg bg-painel/80 text-xl text-white active:scale-95 ${step === "parear" ? "grid" : "hidden"}`}
        >
          ←
        </button>
        <h1
          className={`font-titulo text-2xl font-bold text-white uppercase ${step === "parear" ? "" : "pl-4 pt-4"}`}
        >
          {step === "perfil" ? "Vamos começar" : "Parear casal"}
        </h1>
      </header>

      <div className="relative z-10 flex flex-col justify-center px-6 py-8">
        {step === "perfil" ? (
          <ProfileStep
            name={name}
            color={color}
            onNameChange={setName}
            onColorChange={setColor}
            onConfirm={handleProfileConfirm}
          />
        ) : (
          <PairingStep
            name={name.trim()}
            onComplete={() => {
              completePairing();
              navigate("/missoes");
            }}
          />
        )}
      </div>
    </main>
  );
};
