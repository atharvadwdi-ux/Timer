export interface Lap {
  id: string;
  timestamp: number;
  duration: number; // in milliseconds
  label: string;
  type: 'work' | 'break' | 'other';
}

export interface SessionData {
  totalTime: number;
  laps: Lap[];
}

export enum TimerState {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  PAUSED = 'PAUSED',
}

export interface AnalysisResult {
  summary: string;
  score: number;
  suggestions: string[];
}
