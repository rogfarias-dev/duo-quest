import type { Mission, PlayerId } from '../types'
import { PLAYERS, PLAYER_STYLE, otherPlayer } from '../data/players'
import { Button } from './Button'
import { Chip } from './Chip'

interface MissionCardProps {
	mission: Mission;
	currentPlayer: PlayerId;
	onSubmit: (id: number) => void;
	onApprove: (id: number) => void;
	onRedo: (id: number) => void;
	onRemove: (id: number) => void;
}

export function MissionCard({mission, currentPlayer, onSubmit, onApprove, onRedo, onRemove}: MissionCardProps) {
	
	const isSender = mission.from === currentPlayer;
	const receiver = otherPlayer(mission.from);
	const isApproved = mission.status === 'aprovada';
	
	return (
		<li className={`bg-painel flex gap-3 border-t-[3px] border-rosa p-3 text-white ${isApproved ? 'opacity-70' : ''}`}>
		  <div className={`font-titulo grid w-10 h-10 shrink-0 place-items-center text-xl font-bold text-painel ${PLAYER_STYLE[mission.from].bg}`}>
			{isApproved ? '✓' : '!'}
		  </div>

		  <div className="min-w-0 flex-1">
			<p className="font-titulo text-lg leading-tight font-bold uppercase">{mission.title}</p>
			<p className="text-sm text-texto-suave">{mission.hint}</p>
			<p className="mt-1 text-xs text-texto-apagado">
			  De {PLAYERS[mission.from].name} para {PLAYERS[receiver].name}
			</p>

			<div className="mt-2 flex items-center gap-2">
			  <Chip status={mission.status} />
			  <span className="text-sm text-rosa">+{mission.reward} ♥</span>
			</div>

			<div className="mt-2 flex flex-wrap items-center gap-2">
			  {!isSender && mission.status === 'aberta' && (
				<Button variant="secondary" onClick={() => onSubmit(mission.id)}>
				  Marcar como feita
				</Button>
			  )}

			  {isSender && mission.status === 'em_revisao' && (
				<>
				  <Button onClick={() => onApprove(mission.id)}>Aprovar ♥</Button>
				  <Button variant="secondary" onClick={() => onRedo(mission.id)}>Refazer</Button>
				</>
			  )}

			  {!isSender && mission.status === 'em_revisao' && (
				<span className="text-sm text-texto-suave">Aguardando aprovação…</span>
			  )}

			  {isSender && !isApproved && (
				<Button variant="ghost" onClick={() => onRemove(mission.id)}>Remover</Button>
			  )}
			</div>
		  </div>
		</li>
	  );
}
