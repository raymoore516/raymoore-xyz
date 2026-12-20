import type { Flight } from './game/flight';

export interface Rack {
  x: number;
  y: number;
  drunk?: boolean;
  passed?: boolean;
}

export interface GameState {
  mode: 'title' | 'play' | 'paused' | 'over';
  run?: Flight;
  time: number;
  best: number;
  sound: boolean;
  pops: { x: number; y: number; points: number; life: number }[];
}
