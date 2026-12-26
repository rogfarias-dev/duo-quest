interface NewMissionButtonProps {
  onClick: () => void;
}

const NewMissionButton = ({ onClick }: NewMissionButtonProps) => {
  return (
    <div className="pointer-events-none sticky bottom-20 z-10 mt-auto flex justify-end pt-5">
      <button
        onClick={onClick}
        type="button"
        className="pointer-events-auto flex items-center gap-2 rounded-xl bg-rosa px-6 py-4 font-titulo text-base font-bold tracking-wide text-painel uppercase shadow-[0_0_20px_rgba(240,111,176,0.35)] active:scale-95"
      >
        <span aria-hidden="true" className="text-xl leading-none">+</span>
        Nova missão
      </button>
    </div>
  );
};

export default NewMissionButton;
