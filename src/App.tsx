import { useState } from 'react'
import type { PlayerId } from './types'
import { PlayerSwitch } from './components/PlayerSwitch'
import { useMissions } from './hooks/useMissions'
import { MissionList } from './components/MissionList'
import { MissionForm } from './components/MissionForm'
import { PLAYERS, otherPlayer } from './data/players'
import { HeartCounter } from './components/HeartCounter'

export default function App() {
	const [currentPlayer, setCurrentPlayer] = useState<PlayerId>('a')
	const partner = otherPlayer[currentPlayer]
	
	const { missions, addMission, changeStatus, removeMission, heartsOf } = useMissions()

	return (
		<main className="mx-auto min-h-screen max-w-md px-4 pt-6 pb-24">
			
			<header className="mb-3 flex items-end justify-between gap-3">
				<h1 className="font-titulo text-3xl leading-none font-bold text-painel uppercase">Duo Quest</h1>
				<div className="flex gap-2">
					<HeartCounter player='a' hearts={heartsOf('a')} />
					<HeartCounter player='b' hearts={heartsOf('b')}/>
				</div>
			</header>
			
			<PlayerSwitch current={currentPlayer} onChange={setCurrentPlayer} />
			
			<MissionList
				missions={missions}
				currentPlayer={currentPlayer}
				onSubmit={(id) => changeStatus(id, 'em_revisao')}
				onApprove={(id) => changeStatus(id, 'aprovada')}
				onRedo={(id) => changeStatus(id, 'aberta')}
				onRemove={removeMission}
			/>
			
			<MissionForm 
				receiverName={PLAYERS[partner]}
				onSubmit={(data) => addMission(data, currentPlayer)}
			/>
		</main>
	)
}
