import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Share, SquarePlus } from "lucide-react";
import { Button } from "./Button";
import {
  getInstallPrompt,
  isIosSafari,
  isStandalone,
  promptInstall,
  saveDismissal,
  subscribeInstallPrompt,
  wasRecentlyDismissed,
} from "../lib/pwaInstall";

/** Espera a tela assentar antes de interromper o usuário. */
const SHOW_DELAY_MS = 1500;
const SLIDE = { duration: 0.25, ease: [0.22, 1, 0.36, 1] } as const;

interface SheetBodyProps {
  ios: boolean;
  onInstall: () => void;
  onDismiss: () => void;
}

function SheetBody({ ios, onInstall, onDismiss }: SheetBodyProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus({ preventScroll: true });
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onDismiss();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [onDismiss]);

  return (
    <m.div className="absolute inset-0 z-50 flex items-end" exit={{ pointerEvents: "none" }}>
      <m.button
        type="button"
        aria-label="Fechar convite de instalação"
        tabIndex={-1}
        onClick={onDismiss}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={SLIDE}
        className="absolute inset-0 bg-noite/75"
      />
      <m.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={SLIDE}
        className="relative max-h-full w-full overflow-y-auto rounded-t-[18px] border-t-[3px] border-rosa bg-painel px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-white outline-none"
      >
        <div className="mx-auto mb-4 h-1.5 w-11 rounded-full bg-white/30" aria-hidden="true" />
        <div className="flex items-center gap-3">
          <img src="/pwa-192x192.png" alt="" width={56} height={56} className="h-14 w-14 shrink-0 rounded-xl border border-white/10" />
          <div className="min-w-0">
            <h2 id={titleId} className="font-titulo text-xl leading-tight font-bold uppercase">
              Instalar o Duo Quest
            </h2>
            <p className="text-sm text-texto-suave">
              Quer colocar o atalho na tela inicial?
            </p>
          </div>
        </div>

        {ios && (
          <p className="mt-4 border-t border-white/10 pt-3 text-sm leading-relaxed text-texto-suave">
            Toque em <strong className="text-white">Compartilhar</strong>{" "}
            <Share size={16} className="inline align-text-bottom text-mapa-rio" aria-hidden="true" />{" "}
            &gt; <strong className="text-white">Adicionar à Tela de Início</strong>{" "}
            <SquarePlus size={16} className="inline align-text-bottom text-mapa-rio" aria-hidden="true" />.
          </p>
        )}

        <div className="mt-5 flex flex-col gap-2">
          {ios ? (
            <Button size="lg" variant="secondary" className="w-full rounded-xl" onClick={onDismiss}>
              Entendi
            </Button>
          ) : (
            <>
              <Button size="lg" className="w-full rounded-xl" onClick={onInstall}>
                Instalar agora
              </Button>
              <Button variant="ghost" onClick={onDismiss}>
                Agora não
              </Button>
            </>
          )}
        </div>
      </m.div>
    </m.div>
  );
}

export function InstallPwaSheet() {
  const installPrompt = useSyncExternalStore(subscribeInstallPrompt, getInstallPrompt);
  const [ios] = useState(isIosSafari);
  const [ready, setReady] = useState(false);
  const [dismissed, setDismissed] = useState(() => isStandalone() || wasRecentlyDismissed());

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), SHOW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const dismiss = useCallback(() => {
    saveDismissal();
    setDismissed(true);
  }, []);

  async function install() {
    try {
      // Recusar no diálogo nativo também conta como dispensa.
      if ((await promptInstall()) === "dismissed") dismiss();
    } catch {
      dismiss();
    }
  }

  const open = ready && !dismissed && (ios || installPrompt !== null);

  return (
    <AnimatePresence>
      {open && <SheetBody key="install-pwa" ios={ios} onInstall={() => void install()} onDismiss={dismiss} />}
    </AnimatePresence>
  );
}
