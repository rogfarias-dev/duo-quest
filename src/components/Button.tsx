import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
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
  sm: "px-3 py-1.5 text-xs",
  lg: "px-4 py-2.5 text-sm",
};

export function Button({
  variant = "primary",
  size = "sm",
  className = "",
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      className={`font-titulo font-bold uppercase ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    />
  );
}
