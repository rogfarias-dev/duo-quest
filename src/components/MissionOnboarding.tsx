import { X } from "lucide-react";
import * as m from "motion/react-m";
import { MotionLink } from "./MotionLink";
import { popIn, tap } from "../lib/motion";

export type MissionOnboardingStep = "welcome" | "create" | "mark" | "approve" | "complete" | "dismissed";

export interface MissionOnboardingProgress {
  step: MissionOnboardingStep;
  missionId: string | null;
}

interface MissionOnboardingProps {
  progress: MissionOnboardingProgress;
  onStart: () => void;
  onCreate: () => void;
  onDismiss: () => void;
}

interface OnboardingCopy {
  eyebrow: string;
  title: string;
  description: string;
  action: string;
  run?: () => void;
  href?: string;
}

export function MissionOnboarding({ progress, onStart, onCreate, onDismiss }: MissionOnboardingProps) {
  if (progress.step === "dismissed") return null;

  const content: OnboardingCopy = {
    welcome: {
      eyebrow: "PRIMEIRA VEZ NO DUO QUEST",
      title: "Vamos aprender fazendo?",
      description: "Você vai criar uma missão, cumprir pelo outro lado e aprovar para liberar corações. É assim que o jogo funciona.",
      action: "Começar tutorial",
      run: onStart,
    },
    create: {
      eyebrow: "ETAPA 1 DE 3",
      title: "Envie a primeira missão",
      description: "Escolha algo simples para a outra pessoa cumprir. Defina uma dica e o valor em corações.",
      action: "Criar primeira missão",
      run: onCreate,
    },
    mark: {
      eyebrow: "ETAPA 2 DE 3",
      title: "Agora é a vez de cumprir",
      description: "Abra Perfil, alterne para a perspectiva do outro participante e volte aqui. A missão estará em Aberta para ser marcada como feita.",
      action: "Abrir Perfil",
      href: "/perfil",
    },
    approve: {
      eyebrow: "ETAPA 3 DE 3",
      title: "Aprove para liberar os corações",
      description: "Volte ao Perfil, selecione quem enviou a missão e retorne à aba Em revisão para aprovar ou pedir para refazer.",
      action: "Abrir Perfil",
      href: "/perfil",
    },
    complete: {
      eyebrow: "TUTORIAL CONCLUÍDO",
      title: "Vocês já conhecem o ciclo!",
      description: "Os corações só entram no saldo depois da aprovação. Agora explore Recompensas e descubra o que podem desbloquear.",
      action: "Conhecer Recompensas",
      href: "/recompensas",
    },
    dismissed: {
      eyebrow: "",
      title: "",
      description: "",
      action: "",
      run: onDismiss,
    },
  }[progress.step];

  return (
    <m.section key={progress.step} {...popIn} className="mb-3 rounded-xl border-t-[3px] border-rosa bg-painel p-3 shadow-lg" aria-live="polite">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-titulo text-[10px] font-bold tracking-widest text-rosa uppercase">{content.eyebrow}</p>
          <h2 className="mt-0.5 font-titulo text-base font-bold leading-tight text-white uppercase">{content.title}</h2>
          <p className="mt-1 text-xs leading-relaxed text-texto-suave">{content.description}</p>
        </div>
        <m.button {...tap} type="button" onClick={onDismiss} aria-label="Dispensar tutorial" className="grid h-[44px] w-[44px] shrink-0 place-items-center -mt-2 -mr-2 rounded-md text-texto-apagado"><X size={16} aria-hidden="true" /></m.button>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1" aria-label={`Progresso do tutorial: ${progress.step === "welcome" ? 0 : progress.step === "create" ? 1 : progress.step === "mark" ? 2 : progress.step === "approve" ? 3 : 3} de 3`}>
          {[1, 2, 3].map((step) => (
            <span key={step} className={`h-1.5 w-5 rounded-full ${step <= (progress.step === "welcome" ? 0 : progress.step === "create" ? 1 : progress.step === "mark" ? 2 : 3) ? "bg-rosa" : "bg-white/20"}`} />
          ))}
        </div>
        {content.href ? (
          <MotionLink {...tap} to={content.href} onClick={progress.step === "complete" ? onDismiss : undefined} className="inline-flex min-h-[44px] items-center rounded-lg bg-rosa px-3 py-2 font-titulo text-xs font-bold text-painel uppercase">{content.action}</MotionLink>
        ) : (
          <m.button {...tap} type="button" onClick={content.run ?? onDismiss} className="inline-flex min-h-[44px] items-center rounded-lg bg-rosa px-3 py-2 font-titulo text-xs font-bold text-painel uppercase">{content.action}</m.button>
        )}
      </div>
    </m.section>
  );
}
