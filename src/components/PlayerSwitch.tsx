import type { PlayerId } from '../types'
import { PLAYERS } from '../data/players'

interface PlayerSwitchProps {
	current: PlayerId;
	onChange: (player: PlayerId) => void;
}

const IDS: PlayerId[] = ['a', 'b'];

export function PlayerSwitch({ current, onChange }: PlayerSwitchProps) {
	return (
		<div className="bg-painel mb-4 grid grid-cols-2 gap-1 p-1" role="group" aria-label="Quem está usando">
			{IDS.map((id) => (
				<button
					key={id}
					onClick={() => onChange(id)}
					aria-pressed={current === id}
					className={`font-titulo py-2 font-bold uppercase ${
						current === id ? 'bg-rosa text-painel' : 'text-texto-apagado'
					}`}
				>
				Sou {PLAYERS[id].name.toLowerCase()}
				</button>
			))}
		</div>
	)
}