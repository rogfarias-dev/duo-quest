import type { MissionStatus } from "../types";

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
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active}
          aria-label={hasIndicator ? `${tab.label}, há missões` : tab.label}
          onClick={() => onChange(tab.id)}
          className={`relative mb-2 shrink-0 border-b-2 py-1 text-xs font-titulo font-bold tracking-wide whitespace-nowrap uppercase ${active ? "border-rosa text-rosa" : "border-transparent text-white/45"}`}
        >
          {tab.label}
          {hasIndicator && (
            <span
              aria-hidden="true"
              className="absolute -right-2 -top-0.5 h-1.5 w-1.5 rounded-full bg-rosa shadow-[0_0_7px_rgba(240,111,176,0.8)]"
            />
          )}
        </button>
      );
    })}
  </div>
);
