import type { MissionStatus } from '../types'

const STATUS_INFO: Record<MissionStatus, { label: string; classes: string }> = {
	aberta: { label: 'Aberta', classes: 'bg-status-aberta'},
	em_revisao: { label: 'Em Revisão', classes: 'bg-status-revisao'},
	aprovada: { label: 'Aprovada', classes: 'bg-status-aprovada'},
}

interface ChipProps {
	status: MissionStatus;
}

export function Chip({status}: ChipProps) {
	const { label, classes } = STATUS_INFO[status];
	
	return (
	 <span className={`rounded-full px-2 py-0.5 text-xs font-medium text-painel ${classes}`}>{label}</span>
	)
}