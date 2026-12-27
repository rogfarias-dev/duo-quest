import { Heart } from "lucide-react";

interface HeartIconProps {
  /** Use quando o contexto já diz que o número é em corações. */
  decorative?: boolean;
}

/** Coração que acompanha o tamanho e a cor do texto ao redor. */
export function HeartIcon({ decorative = false }: HeartIconProps) {
  return (
    <>
      <Heart aria-hidden="true" size="0.85em" fill="currentColor" className="inline-block shrink-0 align-[-0.05em]" />
      {!decorative && <span className="sr-only"> corações</span>}
    </>
  );
}
