import type { Mission, PlayerId } from '../types'
import { MissionCard } from './MissionCard'

interface MissionListProps {
	missions: Mission[];
	currentPlayer: PlayerId;
	onSubmit: (id: number) => void;
	onApprove: (id: number) => void;
	onRedo: (id: number) => void;
	onRemove: (id: number) => void;
}

export function MissionList({ missions, currentPlayer, ...handlers}: MissionListProps) {
	if (missions.length === 0) {
		return <p className="bg-painel p-4 text-sm text-white">Nenhuma missão por enquanto</p>
	}
	
	return (
		<ul className='space-y-3'>
		{missions.map((m) => (
			<MissionCard key={m.id} mission={m} currentPlayer={currentPlayer} {...handlers} />
		))}
		</ul>
	)
}