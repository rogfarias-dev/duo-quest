import { useEffect, useId, useRef, useState } from "react";
import type { PlayerProfile, Reward } from "../types";
import { PLAYER_STYLE } from "../data/players";
import { Button } from "./Button";
import { RewardIcon } from "./RewardIcon";
import { HeartIcon } from "./HeartIcon";

interface RewardRedemptionSheetProps {
  reward: Reward | null;
  offerer: PlayerProfile | null;
  balance: number;
  recipientName: string;
  onClose: () => void;
  onRedeem: (rewardId: number) => boolean;
}

function SheetBody({
  reward,
  offerer,
  balance,
  recipientName,
  onClose,
  onRedeem,
}: Omit<RewardRedemptionSheetProps, "reward" | "offerer"> & {
  reward: Reward;
  offerer: PlayerProfile;
}) {
  const [error, setError] = useState("");
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const style = PLAYER_STYLE[offerer.color];
  const balanceAfter = balance - reward.cost;

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus({ preventScroll: true });
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [onClose]);

  function handleRedeem() {
    setError("");
    if (!onRedeem(reward.id)) {
      setError("Saldo insuficiente ou prêmio indisponível. Atualize a tela e tente novamente.");
      return;
    }
    onClose();
  }

  return (
    <div className="absolute inset-0 z-30 flex items-end">
      <button
        type="button"
        aria-label="Fechar resgate"
        tabIndex={-1}
        onClick={onClose}
        className="animate-fade-in absolute inset-0 bg-noite/75 motion-reduce:animate-none"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`animate-sheet-up relative max-h-full w-full overflow-y-auto rounded-t-[18px] border-t-[3px] ${style.border} bg-painel px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-white outline-none motion-reduce:animate-none`}
      >
        <div className="mx-auto mb-4 h-1.5 w-11 rounded-full bg-white/30" aria-hidden="true" />
        <div className="flex items-center gap-3">
          <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-lg text-painel ${style.bg}`} aria-hidden="true">
            <RewardIcon title={reward.title} icon={reward.icon} size={24} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="font-titulo text-lg leading-tight font-bold uppercase">{reward.title}</h2>
            <p className="text-xs text-texto-apagado">Oferecido por {offerer.name}</p>
          </div>
          <span className={`font-titulo text-xl font-bold ${style.text}`}><HeartIcon decorative /> {reward.cost}</span>
        </div>

        <p className="mt-5 border-t border-white/10 pt-3 text-sm leading-relaxed text-texto-suave">
          Saldo depois do resgate: <strong className="text-white">{balanceAfter} <HeartIcon /></strong>. {offerer.name} recebe o aviso para entregar.
        </p>
        {error && <p role="alert" className="mt-3 text-sm text-rosa-suave">{error}</p>}

        <div className="mt-4 flex flex-col gap-2">
          <Button size="lg" className="w-full rounded-xl" onClick={handleRedeem} disabled={balance < reward.cost}>
            Resgatar por {reward.cost} <HeartIcon />
          </Button>
          <Button variant="ghost" onClick={onClose}>Fechar</Button>
        </div>
        <span className="sr-only">Saldo atual de {recipientName}: {balance} corações.</span>
      </div>
    </div>
  );
}

export function RewardRedemptionSheet(props: RewardRedemptionSheetProps) {
  if (!props.reward || !props.offerer) return null;
  return (
    <SheetBody
      key={props.reward.id}
      {...props}
      reward={props.reward}
      offerer={props.offerer}
    />
  );
}
