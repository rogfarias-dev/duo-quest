import type { Mission } from '../types'
import { PLAYERS, PLAYER_STYLE, otherPlayer } from '../data/players'

interface MissionCardProps {
	mission: Mission
	onSelect: (id: number) => void
}

export function MissionCard({mission, onSelect}: MissionCardProps) {
	const sender = PLAYERS[mission.from].name
	const receiver = PLAYERS[otherPlayer(mission.from)].name
	
	return (
		<li>
			<button
				type='button'
				onClick={() => onSelect(mission.id)}
				aria-haspopup="dialog"
				className="flex w-full gap-3 border-t-[3px] border-rosa bg-painel p-3 text-left text-white active:scale-[0.99]"
			>
				<span
					aria-hidden="true"
					className={`font-titulo grid w-10 h-10 shrink-0 place-items-center text-xl font-bold text-painel ${PLAYER_STYLE[mission.from].bg}`}
				>
					{sender[0]}
				</span>
				
				<span
					className="min-w-0 flex-1"
				>
					<span className="font-titulo block text-lg leading-tight font-bold uppercase">
						{mission.title}
					</span>
					
					<span className="block text-sm">
						<span className="text-rosa">+{mission.reward} ♥</span>{' '}
						<span className="text-texto-suave">
							De {sender} para {receiver}
						</span>
					</span>
					<span className="block text-sm text-texto-suave">{mission.hint}</span>
				</span>
			</button>
		
		</li>
	);
}
