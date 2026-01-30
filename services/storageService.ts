
import { UserData, LeaderboardEntry, Language } from '../types';

const STORAGE_KEYS = {
  USER: 'memory_stacker_user',
  LEADERBOARD: 'memory_stacker_leaderboard',
  LANG: 'memory_stacker_lang'
};

export const storageService = {
  saveUser(user: UserData) {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    this.updateLeaderboard(user.username, user.highScore);
  },

  getUser(): UserData | null {
    const data = localStorage.getItem(STORAGE_KEYS.USER);
    if (!data) return null;
    const parsed = JSON.parse(data);
    // TEST MODU: Tüm bölümleri (1-8) açık tut
    if (!parsed.unlockedChapters || parsed.unlockedChapters.length < 8) {
      parsed.unlockedChapters = [1, 2, 3, 4, 5, 6, 7, 8];
    }
    return parsed;
  },

  // Language persistence
  saveLanguage(lang: Language) {
    localStorage.setItem(STORAGE_KEYS.LANG, lang);
  },

  getLanguage(): Language | null {
    const v = localStorage.getItem(STORAGE_KEYS.LANG);
    return (v === 'tr' || v === 'en') ? (v as Language) : null;
  },

  updateLeaderboard(username: string, score: number) {
    const leaderboard = this.getLeaderboard();
    const existingIdx = leaderboard.findIndex(e => e.username === username);
    
    if (existingIdx >= 0) {
      if (score > leaderboard[existingIdx].score) {
        leaderboard[existingIdx].score = score;
        leaderboard[existingIdx].date = new Date().toISOString();
      }
    } else {
      leaderboard.push({
        username,
        score,
        date: new Date().toISOString()
      });
    }

    leaderboard.sort((a, b) => b.score - a.score);
    localStorage.setItem(STORAGE_KEYS.LEADERBOARD, JSON.stringify(leaderboard.slice(0, 10)));
  },

  getLeaderboard(): LeaderboardEntry[] {
    const data = localStorage.getItem(STORAGE_KEYS.LEADERBOARD);
    return data ? JSON.parse(data) : [];
  }
};
