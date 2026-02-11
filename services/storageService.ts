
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
    // Tüm bölümler kilit açık
    if (!parsed.unlockedChapters) {
      parsed.unlockedChapters = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    }
    // İlerleme durumu için varsayılan değerler
    if (!parsed.currentChapterId) {
      parsed.currentChapterId = 1;
    }
    if (!parsed.currentLevel) {
      parsed.currentLevel = 1;
    }
    return parsed;
  },

  unlockNextChapter(currentChapterId: number): void {
    const user = this.getUser();
    if (user) {
      const nextChapterId = currentChapterId + 1;
      if (nextChapterId <= 11 && !user.unlockedChapters.includes(nextChapterId)) {
        user.unlockedChapters.push(nextChapterId);
        this.saveUser(user);
      }
    }
  },

  saveProgress(chapterId: number, level: number): void {
    const user = this.getUser();
    if (user) {
      user.currentChapterId = chapterId;
      user.currentLevel = level;
      this.saveUser(user);
    }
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
  },

  // Test fonksiyonu: Test verisini leaderboard'a ekle
  initializeTestData() {
    const testData: LeaderboardEntry[] = [
      { username: 'AlpCoder', score: 5500, date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
      { username: 'MemoryMaster', score: 5200, date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
      { username: 'FlashBrain', score: 4800, date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
      { username: 'StackWizard', score: 4500, date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() },
      { username: 'QuickMind', score: 4200, date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
    ];
    localStorage.setItem(STORAGE_KEYS.LEADERBOARD, JSON.stringify(testData));
  }
};
