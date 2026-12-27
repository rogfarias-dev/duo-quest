/**
 * Estado de instalação do PWA. O `beforeinstallprompt` pode disparar antes do
 * React montar, por isso os listeners são registrados na carga do módulo.
 */

/** Evento do Chromium que ainda não faz parte dos tipos do DOM. */
export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISSED_KEY = "duoquest_install_dismissed_at";
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;

let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function setDeferredPrompt(event: BeforeInstallPromptEvent | null) {
  deferredPrompt = event;
  listeners.forEach((listener) => listener());
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault(); // Troca o aviso padrão do Chrome pela nossa sheet.
  setDeferredPrompt(event as BeforeInstallPromptEvent);
});
window.addEventListener("appinstalled", () => setDeferredPrompt(null));

export function subscribeInstallPrompt(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getInstallPrompt = () => deferredPrompt;

/** Abre o diálogo nativo. Cada evento só pode ser usado uma vez. */
export async function promptInstall(): Promise<"accepted" | "dismissed"> {
  const event = deferredPrompt;
  if (!event) return "dismissed";
  await event.prompt();
  const { outcome } = await event.userChoice;
  setDeferredPrompt(null);
  return outcome;
}

export function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/** Safari no iPhone/iPad. O iPadOS se identifica como Mac, mas tem toque. */
export function isIosSafari(): boolean {
  const ua = navigator.userAgent;
  const isIos =
    /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  // Outros navegadores e navegadores internos de apps têm menus diferentes.
  return isIos && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA|Instagram|FBAN|FBAV/.test(ua);
}

export function wasRecentlyDismissed(): boolean {
  try {
    const dismissedAt = Number(window.localStorage.getItem(DISMISSED_KEY));
    return dismissedAt > 0 && Date.now() - dismissedAt < SNOOZE_MS;
  } catch {
    return false;
  }
}

export function saveDismissal() {
  try {
    window.localStorage.setItem(DISMISSED_KEY, String(Date.now()));
  } catch {
    // Sem armazenamento, a dispensa vale apenas até o próximo reload.
  }
}
