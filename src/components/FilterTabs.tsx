import type { MissionStatus } from "../types";
import * as m from "motion/react-m";
import { indicatorTransition, tap } from "../lib/motion";

export type MissionFilter = "todas" | MissionStatus;
export type MissionTabIndicators = Record<MissionStatus, boolean>;

interface FilterTabsProps {
  current: MissionFilter;
  onChange: (filter: MissionFilter) => void;
  indicators: MissionTabIndicators;
}

const TABS: { id: MissionFilter; label: string }[] = [
  { id: "todas", label: "Todas" },
  { id: "aberta", label: "Aberta" },
  { id: "em_revisao", label: "Em revisão" },
  { id: "aprovada", label: "Aprovada" },
];

export const FilterTabs = ({ current, onChange, indicators }: FilterTabsProps) => (
  <div
    role="tablist"
    aria-label="Filtrar missões"
    className="flex gap-4 overflow-x-auto border-b border-white/10 px-4 [scrollbar-width:none]"
  >
    {TABS.map((tab) => {
      const active = current === tab.id;
      const hasIndicator = tab.id !== "todas" && indicators[tab.id];
      return (
        <m.button
          {...tap}
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active}
          aria-label={hasIndicator ? `${tab.label}, há missões` : tab.label}
          onClick={() => onChange(tab.id)}
          className={`relative mb-2 inline-flex shrink-0 items-center justify-center gap-1.5 border-b-2 border-transparent min-h-[44px] text-[13px] font-titulo font-semibold tracking-wider whitespace-nowrap uppercase transition-colors ${active ? "text-rosa" : "text-texto-apagado"}`}
        >
          {tab.label}
          {active && (
            <m.span
              layoutId="mission-tab"
              layoutDependency={current}
              transition={indicatorTransition}
              aria-hidden="true"
              className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-rosa"
            />
          )}
          {hasIndicator && (
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-rosa"
            />
          )}
        </m.button>
      );
    })}
  </div>
);
