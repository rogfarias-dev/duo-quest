import { useState } from "react";
import type { AppSettings, MissionHearts } from "../types";
import PageHeader from "../components/PageHeader";
import ScreenBackground from "../components/ScreenBackground";
import { useApp } from "../hooks/useApp";

interface SettingSwitchProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function SettingSwitch({ label, description, checked, onChange }: SettingSwitchProps) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-4 last:border-b-0">
      <div className="min-w-0">
        <p className="font-titulo font-bold text-white uppercase">{label}</p>
        <p className="mt-1 text-xs leading-relaxed text-texto-apagado">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-label={label}
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center overflow-hidden rounded-full p-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none ${checked ? "bg-rosa" : "bg-painel-input"}`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-1 top-1 block h-5 w-5 rounded-full bg-white shadow transition-transform motion-reduce:transition-none ${checked ? "translate-x-5" : "translate-x-0"}`}
        />
      </button>
    </div>
  );
}

const HEART_OPTIONS: MissionHearts[] = [1, 2, 3];

type BooleanSetting = "vibrationOnComplete" | "soundsEnabled" | "missionNotifications";

const SettingsView = () => {
  const { settings, setSettings, resetSettings } = useApp();
  const [notificationMessage, setNotificationMessage] = useState("");

  function updateBooleanSetting(key: BooleanSetting, value: boolean) {
    setSettings((previous) => ({ ...previous, [key]: value }));
  }

  async function handleNotificationsChange(enabled: boolean) {
    setNotificationMessage("");
    updateBooleanSetting("missionNotifications", enabled);

    if (!enabled) return;
    if (!("Notification" in window)) {
      updateBooleanSetting("missionNotifications", false);
      setNotificationMessage("Este navegador não oferece notificações do sistema.");
      return;
    }

    try {
      if (Notification.permission === "default") {
        const permission = await Notification.requestPermission();
        updateBooleanSetting("missionNotifications", permission === "granted");
        setNotificationMessage(
          permission === "granted"
            ? "Avisos do navegador ativados."
            : "Permissão não concedida. A preferência foi desativada.",
        );
      } else if (Notification.permission === "granted") {
        setNotificationMessage("Avisos do navegador estão autorizados.");
      } else {
        updateBooleanSetting("missionNotifications", false);
        setNotificationMessage("O navegador bloqueou as notificações. Altere a permissão nas configurações do site.");
      }
    } catch {
      updateBooleanSetting("missionNotifications", false);
      setNotificationMessage("Não foi possível solicitar a permissão de notificações neste navegador.");
    }
  }

  function updateDefaultHearts(value: MissionHearts) {
    setSettings((previous: AppSettings) => ({
      ...previous,
      defaultMissionHearts: value,
    }));
  }

  return (
    <ScreenBackground>
      <PageHeader title="Ajustes" subtitle="Preferências deste aparelho" />
      <main className="flex flex-1 flex-col gap-5 px-5 pb-8 text-white">
        <section className="overflow-hidden rounded-xl border-t-[3px] border-rosa bg-painel/85">
          <h2 className="font-titulo px-4 pt-4 text-sm font-bold tracking-wide text-texto-apagado uppercase">
            Experiência
          </h2>
          <SettingSwitch
            label="Vibração ao concluir"
            description="Vibrar brevemente quando você marcar uma missão como feita."
            checked={settings.vibrationOnComplete}
            onChange={(checked) => updateBooleanSetting("vibrationOnComplete", checked)}
          />
          <SettingSwitch
            label="Sons"
            description="Tocar um som discreto ao concluir uma missão."
            checked={settings.soundsEnabled}
            onChange={(checked) => updateBooleanSetting("soundsEnabled", checked)}
          />
          <SettingSwitch
            label="Aviso de missão nova"
            description="Receber uma notificação do navegador quando uma nova missão chegar."
            checked={settings.missionNotifications}
            onChange={(checked) => void handleNotificationsChange(checked)}
          />
          {notificationMessage && (
            <p role="status" className="border-t border-white/10 px-4 py-3 text-xs text-texto-suave">
              {notificationMessage}
            </p>
          )}
        </section>

        <section className="rounded-xl border-t-[3px] border-mapa-rio bg-painel/85 p-4">
          <h2 className="font-titulo text-sm font-bold tracking-wide text-texto-apagado uppercase">
            Valor padrão da missão
          </h2>
          <p className="mt-1 text-xs text-texto-suave">
            Este valor já virá selecionado ao criar uma nova missão. Você poderá alterá-lo antes de enviar.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-3" role="radiogroup" aria-label="Valor padrão da missão">
            {HEART_OPTIONS.map((value) => {
              const selected = settings.defaultMissionHearts === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => updateDefaultHearts(value)}
                  className={`flex h-14 items-center justify-center rounded-xl border-2 border-rosa font-titulo text-xl font-bold active:scale-95 ${selected ? "bg-rosa text-painel" : "text-rosa"}`}
                >
                  {value} ♥
                </button>
              );
            })}
          </div>
        </section>

        <button
          type="button"
          onClick={() => {
            resetSettings();
            setNotificationMessage("Preferências restauradas para os valores padrão.");
          }}
          className="self-start rounded-lg px-1 py-2 text-sm text-texto-apagado underline underline-offset-4"
        >
          Restaurar ajustes padrão
        </button>
      </main>
    </ScreenBackground>
  );
};

export default SettingsView;
