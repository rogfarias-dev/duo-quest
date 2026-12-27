import { Plus } from "lucide-react";
import * as m from "motion/react-m";
import { tap } from "../lib/motion";
interface NewMissionButtonProps {
  onClick: () => void;
}

const NewMissionButton = ({ onClick }: NewMissionButtonProps) => {
  return (
    <div className="pointer-events-none sticky bottom-3 z-10 mt-auto flex justify-end pt-5">
      <m.button
        {...tap}
        onClick={onClick}
        type="button"
        className="pointer-events-auto flex items-center gap-2 rounded-xl bg-rosa px-5 py-3 font-titulo text-sm font-bold tracking-wide text-painel uppercase shadow-lg shadow-black/40"
      >
        <Plus size={20} aria-hidden="true" />
        Nova missão
      </m.button>
    </div>
  );
};

export default NewMissionButton;
