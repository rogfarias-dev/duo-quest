import { MissionList } from '../components/MissionList' 
import { HeartCounter } from '../components/HeartCounter'
import { useMissions } from '../hooks/useMissions'
import type { PlayerId } from '../types'

const MissionsView = () => {
	const currentPlayer: PlayerId = 'a'
	const { missions, addMission, changeStatus, removeMission, heartsOf } = useMissions()
	
	return (
		<main className='flex min-h-full flex-col bg-noite'>
			<header className='relative h-32 mb-3 bg-[url(/header-bg.jpeg)] bg-cover bg-center'>
				<div className='absolute inset-0 bg-linear-to-b from-transparent via-noite/60 to-noite' aria-hidden='true' />
				
				<div className='relative z-10 flex h-full items-end justify-between px-5 pb-4'>
					<h1 className='font-titulo text-3xl font-bold text-white uppercase'>Missões</h1>
					<div className='flex flex-row gap-3'>
						<HeartCounter player='a' hearts={heartsOf('a')} />
						<HeartCounter player='b' hearts={heartsOf('b')} />
					</div>
				</div>
			</header>
			
			<section className="mx-3">
				<MissionList
					missions={missions}
					currentPlayer={currentPlayer}
					onSubmit={(id) => changeStatus(id, 'em_revisao')}
					onApprove={(id) => changeStatus(id, 'aprovada')}
					onRedo={(id) => changeStatus(id, 'aberta')}
					onRemove={removeMission}
				/>
			</section>
		</main>
	)
}

export default MissionsView