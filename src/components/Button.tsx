import type { HTMLMotionProps } from "motion/react";
import * as m from "motion/react-m";
import { tap } from "../lib/motion";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "lg";

interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: Variant;
  size?: Size;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary: "bg-rosa text-painel",
  secondary: "bg-white text-painel",
  ghost: "bg-transparent text-texto-apagado underline",
  danger: "border-2 border-rosa-suave bg-transparent text-rosa-suave",
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: "min-h-[44px] px-3 py-1.5 text-xs",
  lg: "min-h-[44px] px-4 py-2.5 text-sm",
};

export function Button({
  variant = "primary",
  size = "sm",
  className = "",
  ...rest
}: ButtonProps) {
  return (
    <m.button
      {...(rest.disabled ? {} : tap)}
      type="button"
      className={`font-titulo font-bold uppercase ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    />
  );
}
