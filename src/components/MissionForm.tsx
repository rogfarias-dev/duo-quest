import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from './Button'
import type { NewMission } from '../types'

interface MissionFormProps {
	receiverName: string;
	onSubmit: (data: NewMission) => void;
}

const INPUT_CLASSES = "mt-1 w-full border border-texto-apagado/40 bg-painel-input px-3 py-2 text-white placeholder:text-texto-apagado/60"

export function MissionForm({ receiverName, onSubmit }: MissionFormProps) {
	const [title, setTitle] = useState('')
	const [hint, setHint] = useState('')
	const [reward, setReward] = useState(2)
	const [showError, setShowError] = useState(false)
	
	function handleSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		
		if(!title.trim()) {
			setShowError(true)
			return;
		}
		
		onSubmit({ title: title.trim(), hint: hint.trim() || "Sem dica, boa sorte!", reward })
		
		setTitle('')
		setHint('')
		setReward(2)
		setShowError(false)
	}
	
	return(
		<form onSubmit={handleSubmit} className="bg-painel mt-6 border-t-[3px] border-rosa p-4 text-white">
			<h2 className="font-titulo text-lg font-bold uppercase">Enviar missão</h2>
			
			<label htmlFor="title" className="mt-3 block text-sm">Qual a missão?</label>
			<input
				id="title"
				value={title}
				onChange={(e) => setTitle(e.target.value)}
				maxLength={40}
				placeholder="Leve docinho para mim"
				className={INPUT_CLASSES}
			/>
			
			<label htmlFor="hint" className="mt-3 block text-sm">Dica ou recado?</label>
			<input
				id="hint"
				value={hint}
				onChange={(e) => setHint(e.target.value)}
				maxLength={70}
				placeholder="Açaí com nutella, por favor!"
				className={INPUT_CLASSES}
			/>
			
			<label htmlFor="reward" className="mt-3 block text-sm">Recompensas</label>
			<select
				id="reward"
				value={reward}
				onChange={(e) => setReward(number(e.target.value))}
				className={INPUT_CLASSES}
			>
				<option value={1}>1 ♥ (fácil)</option>
				<option value={2}>2 ♥ (média)</option>
				<option value={3}>3 ♥ (difícil)</option>
				<option value={4}>4 ♥ (épica)</option>
			</select>
			
			<Button type="submit" className="mt-4 w-full py-2 text-lg">Enviar para {receiverName}</Button>
		
			{showError && <p className='mt-2 text-sm text-rosa-suave'>Escreva o nome da missão para enviar</p>}
		</form>
	)
}