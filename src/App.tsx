import { useState } from 'react'
import type { PlayerId } from './types'
import { PlayerSwitch } from './components/PlayerSwitch'
import { useMissions } from './hooks/useMissions'
import { MissionForm } from './components/MissionForm'
import { PLAYERS, otherPlayer } from './data/players'

export default function App() {
	const [currentPlayer, setCurrentPlayer] = useState<PlayerId>('a')
	const partner = otherPlayer[currentPlayer]
	
	const { mission, addMission, changeStatus, removeMission, heartOf } = useMissions()

	return (
		<main>
			<header>
				<h1>Duo Quest</h1>
			</header>
			<PlayerSwitch current={currentPlayer} onChange={setCurrentPlayer} />
			<MissionForm 
				receiverName={PLAYERS[partner]}
				onSubmit={(data) => addMission(data, currentPlayer)}
			/>
		</main>
	)
}
