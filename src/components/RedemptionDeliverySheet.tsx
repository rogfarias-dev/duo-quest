import { useEffect, useId, useRef, useState } from "react";
import type { PlayerProfile, Redemption, Reward } from "../types";
import { PLAYER_STYLE } from "../data/players";
import { Button } from "./Button";
import { HeartIcon } from "./HeartIcon";

interface RedemptionDeliverySheetProps {
  redemption: Redemption | null;
  reward: Reward | null;
  redeemer: PlayerProfile | null;
  offerer: PlayerProfile | null;
  onClose: () => void;
  onDeliver: (redemptionId: number) => boolean;
}

function SheetBody({
  redemption,
  reward,
  redeemer,
  offerer,
  onClose,
  onDeliver,
}: Omit<RedemptionDeliverySheetProps, "redemption" | "reward" | "redeemer" | "offerer"> & {
  redemption: Redemption;
  reward: Reward;
  redeemer: PlayerProfile;
  offerer: PlayerProfile;
}) {
  const [error, setError] = useState("");
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const offererStyle = PLAYER_STYLE[offerer.color];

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

  function handleDeliver() {
    if (!onDeliver(redemption.id)) {
      setError("Não foi possível concluir a entrega. Atualize a tela e tente novamente.");
      return;
    }
    onClose();
  }

  return (
    <div className="absolute inset-0 z-30 flex items-end">
      <button type="button" tabIndex={-1} aria-label="Fechar entrega" onClick={onClose} className="animate-fade-in absolute inset-0 bg-noite/75 motion-reduce:animate-none" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`animate-sheet-up relative max-h-full w-full overflow-y-auto rounded-t-[18px] border-t-[3px] ${offererStyle.border} bg-painel px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-white outline-none motion-reduce:animate-none`}
      >
        <div className="mx-auto mb-4 h-1.5 w-11 rounded-full bg-white/30" aria-hidden="true" />
        <p className="font-titulo text-sm font-bold text-mapa-rio uppercase">Entrega pendente</p>
        <h2 id={titleId} className="font-titulo mt-1 text-xl font-bold uppercase">{reward.title}</h2>
        <p className="mt-1 text-sm text-texto-suave">
          {redeemer.name} resgatou este prêmio por {redemption.costPaid} <HeartIcon />. Você ofereceu o prêmio e deve realizar a entrega.
        </p>
        <p className="mt-4 border-t border-white/10 pt-3 text-sm leading-relaxed text-texto-suave">
          Ao marcar como entregue, o histórico dos dois participantes será atualizado.
        </p>
        {error && <p role="alert" className="mt-3 text-sm text-rosa-suave">{error}</p>}
        <div className="mt-4 flex flex-col gap-2">
          <Button size="lg" className="w-full rounded-xl" onClick={handleDeliver}>Marcar como entregue</Button>
          <Button variant="ghost" onClick={onClose}>Fechar</Button>
        </div>
      </div>
    </div>
  );
}

export function RedemptionDeliverySheet(props: RedemptionDeliverySheetProps) {
  if (!props.redemption || !props.reward || !props.redeemer || !props.offerer) return null;
  return (
    <SheetBody
      key={props.redemption.id}
      {...props}
      redemption={props.redemption}
      reward={props.reward}
      redeemer={props.redeemer}
      offerer={props.offerer}
    />
  );
}
