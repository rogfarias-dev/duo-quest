import type { ReactNode } from "react";
import { NavLink } from "react-router";

const ICON_PROPS = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
}

const ITEMS: NavItem[] = [
  {
    to: "/missoes",
    label: "Missões",
    icon: (
      <svg {...ICON_PROPS}>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 12.5l3 3 5-6" />
      </svg>
    ),
  },
  {
    to: "/loja",
    label: "Loja",
    icon: (
      <svg {...ICON_PROPS}>
        <path d="M5 8h14l-1 12H6L5 8z" />
        <path d="M9 8V6a3 3 0 016 0v2" />
      </svg>
    ),
  },
  {
    to: "/perfil",
    label: "Perfil",
    icon: (
      <svg {...ICON_PROPS}>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
      </svg>
    ),
  },
];

export function BottomNav() {
  return (
    <nav
      aria-label="Navegação Principal"
      className="sticky bottom-0 z-20 rounded-t-2xl border-t border-white/10 bg-painel/90 pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid grid-cols-3">
        {ITEMS.map((i) => (
          <li key={i.to}>
            <NavLink
              to={i.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-2.5 text-[11px] active:scale-95 ${isActive ? "font-bold text-rosa" : "font-medium text-texto-apagado"}`
              }
            >
              {i.label}
              {i.icon}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
