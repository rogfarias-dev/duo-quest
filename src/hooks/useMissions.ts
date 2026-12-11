import { useState } from 'react'
import type { Mission, NewMission, MissionStatus, PlayerId } from '../types'
import { MOCK_MISSIONS } from '../data/mockMissions'
import { otherPlayer } from '../data/players'

export function useMissions() {
	const [missions, setMissions] = useState<Mission[]>(MOCK_MISSIONS)

	// cria uma missao enviada por from
	function addMission(data: NewMission, from: PlayerId) {
		const mission: Mission = {
			id: Date.now(),
			status: 'aberta',
			from,
			...data,
		}
		setMissions((prev) => [mission, ...prev]);
	}

	// muda o status de uma missao especifica
	function changeStatus(id: number, status: MissionStatus) {
		setMissions((prev) =>
			prev.map((m) => (m.id === id ? { ...m, status } : m))
		)
	}
	
	function removeMission(id: number) {
		setMissions((prev) => prev.filter((m) => m.id !== id));
	}
	
	function heartsOf(player: PlayerId): number {
		return missions
			.filter((m) => m.status === 'aprovada' && otherPlayer(m.from) === player)
			.reduce((total, m) => total + m.reward, 0)
	}
	
	return { missions, addMission, changeStatus, removeMission, heartsOf }
}