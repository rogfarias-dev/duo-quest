import type { PlayerId } from '../Types.ts';

export const PLAYERS: Record<PlayerId, { name: string }> = {
	a: {name: 'Ela'},
	b: {name: 'Ele'},
};

export function otherPlayer(id: PlayerId): PlayerId {
	return id === 'a' ? 'b' : 'a';
}

export const PLAYER_STYLE: Record<PlayerId, {text: string, bg: string}> = {
	a: { text: 'text-jogador-a', bg: 'bg-jogador-a' },
	b: { text: 'text-jogador-b', bg: 'bg-jogador-b'},
}