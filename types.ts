
export enum GamePhase {
  LOGIN = 'LOGIN',
  MODE_SELECT = 'MODE_SELECT',
  ROOM_SETUP = 'ROOM_SETUP',
  LOBBY = 'LOBBY',
  LOBBY_ROOM = 'LOBBY_ROOM',
  MEMORY_PHASE = 'MEMORY_PHASE',
  ACTION_PHASE = 'ACTION_PHASE',
  VALIDATION = 'VALIDATION',
  SUCCESS = 'SUCCESS',
  CHAPTER_COMPLETE = 'CHAPTER_COMPLETE',
  GAMEOVER = 'GAMEOVER',
  LEADERBOARD = 'LEADERBOARD',
  COMPETITION_RESULT = 'COMPETITION_RESULT'
}

export type Language = 'tr' | 'en';
export type GameMode = 'SINGLE' | 'COMPETITIVE';
export type PlayerRole = 'HOST' | 'GUEST';

export interface Chapter {
  id: number;
  name: { tr: string; en: string };
  items: string[];
  isMixed?: boolean;
  categories?: string[][];
  isMatching?: boolean;
  isPathFollowing?: boolean;
}

export interface LevelConfig {
  chapterId: number;
  stageNo: number;
  viewTime: number;
  actionTime: number;
  layerCount: number;
}

export interface UserData {
  username: string;
  highScore: number;
  unlockedChapters: number[];
  currentChapterId?: number;
  currentLevel?: number;
}

export interface LeaderboardEntry {
  username: string;
  score: number;
  date: string;
}

export interface CompetitionState {
  roomCode: string;
  opponentName: string;
  opponentLevel: number;
  opponentLives: number;
  opponentScore: number;
  isOpponentReady: boolean;
  isFinished: boolean;
}
