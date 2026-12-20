interface NewMissionButtonProps {
  onClick: () => void;
}

const NewMissionButton = ({ onClick }: NewMissionButtonProps) => {
  return (
    <div className="pointer-events-none sticky bottom-20 z-10 mt-auto flex justify-end pt-4">
      <button
        onClick={onClick}
        type="button"
        className="pointer-events-auto flex items-center gap-2 rounded-xl bg-rosa px-6 py-4 font-bold tracking-wide text-painel uppercase shadow-[0_0_20px_rgba(240,111,176,0.45)] active:scale-95"
      >
        <span aria-hidden="true" className="text-sm leading-none">
          + Nova Missão
        </span>
      </button>
    </div>
  );
};

export default NewMissionButton;
