export type PlayerId = 'a' | 'b';

export type MissionStatus = 'aberta' | 'em_revisao' | 'aprovada';

export interface Mission {
	id: number;
	title: string;
	hint: string;
	reward: number;
	status: MissionStatus;
	from: PlayerId;
}

export type NewMission = Pick<Mission, 'title' | 'hint' | 'reward'>;