import { NavLink } from "react-router";
import { CircleCheck, Gift, UserRound, type LucideIcon } from "lucide-react";
import * as m from "motion/react-m";
import { indicatorTransition, tap } from "../lib/motion";

interface NavItem {
  to: string;
  label: string;
  Icon: LucideIcon;
}

const ITEMS: NavItem[] = [
  { to: "/missoes", label: "Missões", Icon: CircleCheck },
  { to: "/recompensas", label: "Recompensas", Icon: Gift },
  { to: "/perfil", label: "Perfil", Icon: UserRound },
];

export function BottomNav() {
  return (
    <nav
      aria-label="Navegação Principal"
      className="z-20 shrink-0 border-t border-white/10 bg-painel pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid grid-cols-3">
        {ITEMS.map((i) => (
          <li key={i.to}>
            <NavLink
              to={i.to}
              className={({ isActive }) =>
                `relative flex flex-col items-center py-2.5 text-[11px] transition-colors ${isActive ? "font-bold text-rosa" : "font-medium text-texto-apagado"}`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <m.span
                      layoutId="nav-indicator"
                      transition={indicatorTransition}
                      aria-hidden="true"
                      className="absolute inset-x-8 top-0 h-0.5 rounded-full bg-rosa"
                    />
                  )}
                  <m.span {...tap} className="flex flex-col items-center gap-1">
                    <i.Icon size={24} aria-hidden="true" />
                    {i.label}
                  </m.span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
