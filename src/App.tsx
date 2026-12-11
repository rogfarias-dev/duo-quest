import { useState } from 'react'
import type { PlayerId } from './Types'
import { PlayerSwitch } from './components/PlayerSwitch'
import { Button } from './components/Button.tsx'

export default function App() {
	const [currentPlayer, setCurrentPlayer] = useState<PlayerId>('a')

	return (
		<main>
			<header>
				<h1>Duo Quest</h1>
			</header>
			<PlayerSwitch current={currentPlayer} onChange={setCurrentPlayer} />
			
			<Button variant="secondary">Botão teste</Button>
		</main>
	)
}
