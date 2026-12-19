import type { MissionStatus } from "../types";

export type MissionFilter = MissionStatus;

interface FilterTabsProps {
  current: MissionFilter;
  onChange: (filter: MissionFilter) => void;
}

const TABS: { id: MissionFilter; label: string }[] = [
  { id: "aberta", label: "Aberta" },
  { id: "em_revisao", label: "Em Revisão" },
  { id: "aprovada", label: "Aprovada" },
];

export const FilterTabs = ({ current, onChange }: FilterTabsProps) => {
  return (
    <div
      role="tablist"
      aria-label="filtrar missões"
      className="flex gap-5 overflow-x-auto border-b border-white/10 px-5 [scrollbar-width:none]"
    >
      {TABS.map((tab) => {
        const active = current === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={`shrink-0 border-b-2 py-1 text-sm font-titulo mb-3 tracking-wide whitespace-nowrap uppercase ${active ? "border-rosa text-rosa" : "border-transparent text-white/30"}`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};
