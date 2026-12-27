import { useEffect, useId, useRef } from "react";
import { Button } from "./Button";
import * as m from "motion/react-m";
import { popIn } from "../lib/motion";

interface ConfirmationDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  danger?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

function DialogBody({
  title,
  description,
  confirmLabel,
  danger = false,
  onClose,
  onConfirm,
}: Omit<ConfirmationDialogProps, "open">) {
  const titleId = useId();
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
        'button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable || focusable.length === 0) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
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

  return (
    <div className="animate-fade-in motion-reduce:animate-none absolute inset-0 z-50 flex items-end bg-noite/80 p-3 sm:items-center sm:p-5">
      <m.div
        {...popIn}
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="w-full rounded-2xl border-t-[3px] border-rosa bg-painel p-5 text-white shadow-2xl outline-none"
      >
        <h2
          id={titleId}
          className="font-titulo text-2xl font-bold uppercase"
        >
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-texto-suave">
          {description}
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button type="button" variant="secondary" className="rounded-xl" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="button"
            variant={danger ? "danger" : "primary"}
            className="rounded-xl"
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </m.div>
    </div>
  );
}

export function ConfirmationDialog(props: ConfirmationDialogProps) {
  if (!props.open) return null;
  return <DialogBody {...props} />;
}
