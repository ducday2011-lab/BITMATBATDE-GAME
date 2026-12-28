export interface QuizQuestion {
  id: string;
  tag: string;
  q: string;
  options: [string, string, string];
  answer: 0 | 1 | 2;
}

export interface GoatEntity {
  id: number;
  name: string;
  x: number; // percentage 0..100 inside meadow
  y: number; // percentage 0..100 inside meadow
  vx: number;
  vy: number;
  facingLeft: boolean;
  safe: boolean;
  coatTone: 'cream' | 'ivory' | 'warm';
  trotDelay: number;
}

export type GamePhase =
  | 'TITLE'
  | 'IDLE'
  | 'SEARCHING'
  | 'LOCKED'
  | 'QUESTION'
  | 'VICTORY';

export interface RoundRecord {
  studentName: string;
  questionText: string;
  tag: string;
  correct: boolean;
}

export interface CatcherSettings {
  runSpeed: 1 | 2 | 3 | 4 | 5;
  catchDurationSec: number;
}
