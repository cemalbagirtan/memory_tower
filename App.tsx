
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GamePhase, UserData, Chapter, LevelConfig, Language, GameMode, PlayerRole, CompetitionState } from './types';
import { CHAPTERS, COLOR_MAP, getLevelConfig, INITIAL_LIVES, CHECK_LIMIT_PER_CHAPTER, ITEM_TRANSLATIONS } from './constants';
import { storageService } from './services/storageService';
import { audioService } from './services/audioService';

const translations = {
  tr: {
    title: "MEMORY STACKER",
    subtitle: "Hafızanın sınırlarını zorlamaya hazır mısın?",
    username: "Kullanıcı Adı",
    play: "GİRİŞ YAP",
    leaderboard: "Liderlik Tablosu",
    welcome: "Hoşgeldin",
    selectMode: "Oyun Modu Seç",
    singlePlayer: "Tek Oyunculu",
    competitive: "Yarışma Modu",
    createRoom: "Oda Oluştur",
    joinRoom: "Odaya Katıl",
    roomCode: "Oda Kodu",
    enterCode: "Kodu Girin",
    waitingOpponent: "Rakip Bekleniyor...",
    opponentJoined: "Rakip Bağlandı!",
    ready: "HAZIRIM",
    readyShort: "HAZIR",
    waitingShort: "BEKLENİYOR",
    waitingForHost: "Ev sahibinin oyunu başlatması bekleniyor...",
    startRace: "YARIŞI BAŞLAT",
    host: "EV SAHİBİ",
    guest: "MİSAFİR",
    score: "Skor",
    stage: "Aşama",
    chapter: "Bölüm",
    control: "Kontrol",
    targetStack: "HEDEF DİZİLİM",
    yourStack: "SENİN DİZİLİMİN",
    options: "SEÇENEKLER",
    undo: "GERİ AL",
    check: "KONTROL ET",
    finish: "BİTİR",
    nextStage: "SONRAKİ AŞAMA",
    gameOver: "OYUN BİTTİ",
    totalScore: "Toplam Skorun",
    record: "Rekorun",
    backToMenu: "ANA MENÜYE DÖN",
    goBack: "GERİ DÖN",
    copy: "KOPYALA",
    or: "VEYA",
    memoryPrompt: "Dizilimi aklında tut!",
    actionPrompt: "Şimdi dizmeye başla!",
    victory: "TEBRİKLER, KAZANDINIZ!",
    defeat: "MAĞLUP OLDUNUZ, TEKRAR DENE!",
    draw: "BERABERE!",
    roomCodeCopied: "Oda kodu kopyalandı!",
    opponentProgress: "Rakip İlerlemesi",
    perfectBonus: "Kusursuz seri bonusu!",
    wrongStack: "Yanlış dizilim!",
    stage1: "1. ETAP: TEMELLER",
    stage2: "2. ETAP: KARMA ANALİZ",
    finalMastery: "Final Mastery! +1000",
    noLives: "Canın bitti! Baştan başlıyorsun.",
    progress: "Bölüm Seçimi",
    continue: "DEVAM ET",
    cancel: "VAZGEÇ",
    leaveRoom: "ODADAN AYRIL",
    opponentLeft: "Rakip odadan ayrıldı.",
    noDataYet: "Henüz veri yok."
  },
  en: {
    title: "MEMORY STACKER",
    subtitle: "Ready to push the limits of your memory?",
    username: "Username",
    play: "LOGIN",
    leaderboard: "Leaderboard",
    welcome: "Welcome",
    selectMode: "Select Game Mode",
    singlePlayer: "Single Player",
    competitive: "Competition Mode",
    createRoom: "Create Room",
    joinRoom: "Join Room",
    roomCode: "Room Code",
    enterCode: "Enter Code",
    waitingOpponent: "Waiting for Opponent...",
    opponentJoined: "Opponent Connected!",
    ready: "I'M READY",
    readyShort: "READY",
    waitingShort: "WAITING",
    waitingForHost: "Waiting for the host to start the game...",
    startRace: "START RACE",
    host: "HOST",
    guest: "GUEST",
    score: "Score",
    stage: "Stage",
    chapter: "Chapter",
    control: "Check",
    targetStack: "TARGET STACK",
    yourStack: "YOUR STACK",
    options: "OPTIONS",
    undo: "UNDO",
    check: "CHECK",
    finish: "FINISH",
    nextStage: "NEXT STAGE",
    gameOver: "GAME OVER",
    totalScore: "Total Score",
    record: "Record",
    backToMenu: "MAIN MENU",
    goBack: "GO BACK",
    copy: "COPY",
    or: "OR",
    memoryPrompt: "Memorize it!",
    actionPrompt: "Stack it!",
    victory: "CONGRATULATIONS, YOU WON!",
    defeat: "YOU LOST, TRY AGAIN!",
    draw: "IT'S A DRAW!",
    roomCodeCopied: "Room code copied!",
    opponentProgress: "Opponent Progress",
    perfectBonus: "Perfect streak bonus!",
    wrongStack: "Wrong sequence!",
    stage1: "STAGE 1: BASICS",
    stage2: "STAGE 2: MIXED ANALYSIS",
    finalMastery: "Final Mastery! +1000",
    noLives: "Out of lives! Starting over.",
    progress: "Chapter Selection",
    continue: "CONTINUE",
    cancel: "CANCEL",
    leaveRoom: "LEAVE ROOM",
    opponentLeft: "Opponent left the room.",
    noDataYet: "No data yet."
  }
};

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>(storageService.getLanguage() ?? 'tr');
  const [user, setUser] = useState<UserData | null>(storageService.getUser());
  const [phase, setPhase] = useState<GamePhase>(GamePhase.LOGIN);

  // persist language choice
  useEffect(() => {
    storageService.saveLanguage(lang);
  }, [lang]);
  const [gameMode, setGameMode] = useState<GameMode>('SINGLE');
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  
  // Game Logic State
  const [currentChapter, setCurrentChapter] = useState<Chapter>(CHAPTERS[0]);
  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [score, setScore] = useState<number>(0);
  const [lives, setLives] = useState<number>(INITIAL_LIVES);
  const [checksRemaining, setChecksRemaining] = useState<number>(CHECK_LIMIT_PER_CHAPTER);
  const [perfectStreak, setPerfectStreak] = useState<number>(0);
  
  // Room / Competitive State
  const [playerRole, setPlayerRole] = useState<PlayerRole | null>(null);
  const [roomCode, setRoomCode] = useState<string>("");
  const [opponent, setOpponent] = useState<CompetitionState | null>(null);
  const [isReady, setIsReady] = useState(false);
  
  const [targetStack, setTargetStack] = useState<string[]>([]);
  const [userStack, setUserStack] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [validationResults, setValidationResults] = useState<boolean[] | null>(null);
  const [aiMessage, setAiMessage] = useState<string>("");

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const t = translations[lang];

  const leaveRoom = useCallback(() => {
    if (roomCode) {
      channelRef.current?.postMessage({ type: 'LEAVE_ROOM', payload: { code: roomCode } });
    }
    setRoomCode("");
    setPlayerRole(null);
    setOpponent(null);
    setIsReady(false);
    setPhase(GamePhase.MODE_SELECT);
  }, [roomCode]);

  // Initialize BroadcastChannel for simulated multiplayer
  useEffect(() => {
    channelRef.current = new BroadcastChannel('memory_stacker_sync');
    channelRef.current.onmessage = (event) => {
      const { type, payload } = event.data;

      switch(type) {
        case 'JOIN_REQUEST':
          if (playerRole === 'HOST' && payload.code === roomCode) {
            setOpponent({
              roomCode: roomCode,
              opponentName: payload.name,
              opponentLevel: 1,
              opponentLives: 3,
              opponentScore: 0,
              isOpponentReady: false,
              isFinished: false
            });
            channelRef.current?.postMessage({ 
              type: 'JOIN_ACCEPT', 
              payload: { code: roomCode, hostName: user?.username } 
            });
          }
          break;
        case 'JOIN_ACCEPT':
          if (playerRole === 'GUEST' && payload.code === roomCode) {
            setOpponent(prev => ({
              ...prev!,
              opponentName: payload.hostName,
            }));
            setPhase(GamePhase.LOBBY_ROOM);
          }
          break;
        case 'READY_UP':
          if (payload.code === roomCode) {
            setOpponent(prev => prev ? ({ ...prev, isOpponentReady: true }) : null);
          }
          break;
        case 'LEAVE_ROOM':
          if (payload.code === roomCode) {
            setAiMessage(t.opponentLeft);
            setTimeout(() => {
              setAiMessage("");
              setOpponent(null);
              setIsReady(false);
              if (phase === GamePhase.LOBBY_ROOM || phase === GamePhase.MEMORY_PHASE || phase === GamePhase.ACTION_PHASE) {
                 setPhase(GamePhase.ROOM_SETUP);
                 setPlayerRole(null);
              }
            }, 2000);
          }
          break;
        case 'CHAPTER_SELECT':
          if (playerRole === 'GUEST' && payload.code === roomCode) {
            const chapter = CHAPTERS.find(c => c.id === payload.chapterId);
            if (chapter) setCurrentChapter(chapter);
          }
          break;
        case 'START_GAME':
          if (payload.code === roomCode) {
            setPhase(GamePhase.MEMORY_PHASE);
            startCompetitiveLevel(payload.stacks);
          }
          break;
        case 'PROGRESS_UPDATE':
          if (payload.code === roomCode) {
            setOpponent(prev => prev ? ({
              ...prev,
              opponentLevel: payload.level,
              opponentLives: payload.lives,
              opponentScore: payload.score,
              isFinished: payload.isFinished
            }) : null);
          }
          break;
      }
    };

    return () => {
      channelRef.current?.close();
    };
  }, [playerRole, roomCode, user, phase, t.opponentLeft]);

  const getItemLabel = (item: string) => ITEM_TRANSLATIONS[item]?.[lang] || item;

  const startLevel = useCallback((chapter: Chapter, levelNum: number) => {
    const config = getLevelConfig(chapter.id, levelNum);
    const newStack: string[] = [];
    
    if (chapter.isMixed && chapter.categories) {
      for (let i = 0; i < config.layerCount; i++) {
        const catIdx = Math.floor(Math.random() * chapter.categories.length);
        const category = chapter.categories[catIdx];
        newStack.push(category[Math.floor(Math.random() * category.length)]);
      }
    } else {
      for (let i = 0; i < config.layerCount; i++) {
        newStack.push(chapter.items[Math.floor(Math.random() * chapter.items.length)]);
      }
    }

    if (gameMode === 'COMPETITIVE' && playerRole === 'HOST') {
      channelRef.current?.postMessage({
        type: 'START_GAME',
        payload: { code: roomCode, stacks: newStack }
      });
    }

    setTargetStack(newStack);
    setUserStack([]);
    setValidationResults(null);
    setPhase(GamePhase.MEMORY_PHASE);
    setTimeLeft(config.viewTime);
    setAiMessage(`${t.chapter} ${chapter.id} - ${t.stage} ${levelNum}: ${t.memoryPrompt}`);
  }, [t, gameMode, playerRole, roomCode]);

  const startCompetitiveLevel = (stacks: string[]) => {
    const config = getLevelConfig(currentChapter.id, currentLevel);
    setTargetStack(stacks);
    setUserStack([]);
    setValidationResults(null);
    setPhase(GamePhase.MEMORY_PHASE);
    setTimeLeft(config.viewTime);
    setAiMessage(`${t.stage} ${currentLevel}: ${t.memoryPrompt}`);
  };

  useEffect(() => {
    if (timeLeft > 0 && (phase === GamePhase.MEMORY_PHASE || phase === GamePhase.ACTION_PHASE)) {
      timerRef.current = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0) {
      if (phase === GamePhase.MEMORY_PHASE) {
        const config = getLevelConfig(currentChapter.id, currentLevel);
        setPhase(GamePhase.ACTION_PHASE);
        setTimeLeft(config.actionTime);
        setAiMessage(t.actionPrompt);
      } else if (phase === GamePhase.ACTION_PHASE) {
        handleFinish(); 
      }
    }
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [timeLeft, phase, t]);

  useEffect(() => {
    if (gameMode === 'COMPETITIVE') {
      channelRef.current?.postMessage({
        type: 'PROGRESS_UPDATE',
        payload: { 
          code: roomCode, 
          level: currentLevel, 
          lives: lives, 
          score: score,
          isFinished: phase === GamePhase.GAMEOVER || phase === GamePhase.COMPETITION_RESULT
        }
      });
    }
  }, [currentLevel, lives, score, phase, gameMode, roomCode]);

  useEffect(() => {
    if (gameMode === 'COMPETITIVE' && opponent?.isFinished && (phase === GamePhase.GAMEOVER || phase === GamePhase.COMPETITION_RESULT)) {
        setPhase(GamePhase.COMPETITION_RESULT);
    }
  }, [opponent?.isFinished, phase, gameMode]);

  const handleLogin = (username: string) => {
    const newUser: UserData = { username, highScore: 0, unlockedChapters: [1, 2, 3, 4, 5, 6, 7, 8] };
    setUser(newUser);
    storageService.saveUser(newUser);
    setPhase(GamePhase.MODE_SELECT);
  };

  const createRoom = () => {
    const code = "MS-" + Math.floor(1000 + Math.random() * 9000);
    setRoomCode(code);
    setPlayerRole('HOST');
    setPhase(GamePhase.ROOM_SETUP);
  };

  const joinRoom = (code: string) => {
    setRoomCode(code);
    setPlayerRole('GUEST');
    setOpponent({
        roomCode: code,
        opponentName: "...",
        opponentLevel: 1,
        opponentLives: 3,
        opponentScore: 0,
        isOpponentReady: false,
        isFinished: false
    });
    channelRef.current?.postMessage({ 
      type: 'JOIN_REQUEST', 
      payload: { code, name: user?.username } 
    });
  };

  const handleReady = () => {
    setIsReady(true);
    channelRef.current?.postMessage({ type: 'READY_UP', payload: { code: roomCode } });
  };

  const startCompetition = () => {
    if (playerRole === 'HOST') {
        startLevel(currentChapter, 1);
    }
  };

  const handleSelectItem = useCallback((item: string) => {
    audioService.playClick();
    setUserStack(prev => [...prev, item]);
  }, []);

  const handleFinish = () => {
    const isCorrect = userStack.length === targetStack.length && 
                      userStack.every((val, idx) => val === targetStack[idx]);

    if (isCorrect) {
      audioService.playSuccess();
      let levelBonus = (timeLeft * 10) + (currentLevel * 50);
      if (currentChapter.id > 4) levelBonus = Math.floor(levelBonus * 1.5);
      
      const newScore = score + levelBonus;
      setScore(newScore);

      const maxStages = (currentChapter.id >= 3) ? 5 : 10;
      if (currentLevel >= maxStages) {
        if (gameMode === 'SINGLE') {
           setPhase(GamePhase.CHAPTER_COMPLETE);
        } else {
           setPhase(GamePhase.COMPETITION_RESULT);
        }
      } else {
        setCurrentLevel(prev => prev + 1);
        setPhase(GamePhase.SUCCESS);
      }
    } else {
      audioService.playError();
      const newLives = lives - 1;
      setLives(newLives);
      if (newLives > 0) {
        setValidationResults(userStack.map((item, idx) => item === targetStack[idx]));
        setTimeout(() => {
          setValidationResults(null);
          startLevel(currentChapter, currentLevel);
        }, 1500);
      } else {
        if (gameMode === 'SINGLE') {
            setAiMessage(t.noLives);
            setTimeout(() => {
              setLives(INITIAL_LIVES);
              setCurrentLevel(1);
              startLevel(currentChapter, 1);
            }, 2000);
        } else {
            setPhase(GamePhase.COMPETITION_RESULT);
        }
      }
    }
  };

  const resetToMenu = () => {
    if (gameMode === 'COMPETITIVE' && roomCode) {
      channelRef.current?.postMessage({ type: 'LEAVE_ROOM', payload: { code: roomCode } });
    }
    setPhase(GamePhase.MODE_SELECT);
    setScore(0);
    setLives(INITIAL_LIVES);
    setCurrentLevel(1);
    setOpponent(null);
    setIsReady(false);
    setRoomCode("");
    setPlayerRole(null);
  };

  const cubeBaseStyle = "w-full h-12 rounded-xl shadow-lg flex items-center justify-center font-bold text-center px-2 mb-2 animate-drop transition-all";
  const cubeTextStyle = "text-base sm:text-lg tracking-tight font-sans";

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">

      {/* language selector for unauthenticated screens (LOGIN / MODE_SELECT) */}
      {(phase === GamePhase.LOGIN || phase === GamePhase.MODE_SELECT) && (
        <div className="absolute top-4 right-4 z-50">
          <label htmlFor="lang-compact" className="sr-only">Language</label>
          <select
            id="lang-compact"
            value={lang}
            onChange={(e) => setLang(e.target.value as Language)}
            className="bg-slate-800 text-sm text-slate-200 rounded-md p-2 border border-slate-700"
            aria-label="Language selector"
          >
            <option value="tr">TR</option>
            <option value="en">EN</option>
          </select>
        </div>
      )}

      {/* HUD */}
      {phase !== GamePhase.LOGIN && phase !== GamePhase.MODE_SELECT && (
        <div className="fixed top-0 left-0 right-0 p-4 flex justify-between items-center glass z-50">
          <div className="flex items-center gap-3">
             <button onClick={resetToMenu} className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-800 border border-slate-700 hover:bg-slate-700 transition-all">🏠</button>
             {phase !== GamePhase.ROOM_SETUP && phase !== GamePhase.LOBBY && phase !== GamePhase.LOBBY_ROOM && (
                <>
                  <div className="text-pink-500 flex gap-1 text-xl">
                    {Array.from({ length: 3 }).map((_, i) => (<span key={i}>{i < lives ? '❤️' : '🖤'}</span>))}
                  </div>
                  <div className="bg-slate-800 px-3 py-1 rounded-full border border-blue-500/30">
                    <span className="text-blue-400 font-bold uppercase text-[10px]">{t.score}:</span>
                    <span className="ml-2 font-orbitron text-sm">{score}</span>
                  </div>
                </>
             )}
          </div>
          <div className="flex flex-col items-center">
             <div className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">{currentChapter.name[lang]}</div>
             {(phase === GamePhase.MEMORY_PHASE || phase === GamePhase.ACTION_PHASE || phase === GamePhase.SUCCESS) && (
               <div className="text-lg font-orbitron text-white">{t.stage} {currentLevel}</div>
             )}
          </div>
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold border-2 border-white/20">{timeLeft}</div>
          </div>
        </div>
      )}

      <div className="w-full max-w-6xl flex flex-col items-center mt-12">
        
        {phase === GamePhase.LOGIN && (
          <div className="glass p-6 md:p-10 rounded-3xl w-full max-w-md text-center animate-drop">
            {/* hero image (place your image at /public/hero-login.png) */}
            <div className="w-full h-56 md:h-72 mb-6 rounded-xl overflow-hidden bg-slate-800/40 flex items-center justify-center">
              <img
                src="/hero-login.png"
                alt="app hero"
                className="object-cover w-full h-full"
                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
              />
              {/* fallback title visible when image missing */}
              <h1 className="absolute text-4xl font-orbitron font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 tracking-tighter">{t.title}</h1>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const name = (e.currentTarget.elements.namedItem('username') as HTMLInputElement).value;
              if (name) handleLogin(name);
            }} className="space-y-4">
              <input name="username" placeholder={t.username} className="w-full bg-slate-800 border border-slate-700 p-4 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" required />
              <button className="w-full bg-blue-600 hover:bg-blue-500 p-4 rounded-xl font-bold text-lg transition-all shadow-lg">{t.play}</button>
            </form>

            <p className="text-slate-400 mt-6 text-sm">{t.subtitle}</p>
          </div>
        )}

        {phase === GamePhase.MODE_SELECT && (
          <div className="glass p-10 rounded-3xl w-full max-w-2xl text-center animate-drop">
            <h2 className="text-3xl font-orbitron mb-8">{t.selectMode}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <button onClick={() => { setGameMode('SINGLE'); setPhase(GamePhase.LOBBY); }} className="p-8 rounded-2xl bg-blue-600/20 border border-blue-500/50 hover:bg-blue-600/30 transition-all group">
                  <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">👤</div>
                  <div className="font-bold text-xl">{t.singlePlayer}</div>
               </button>
               <button onClick={() => { setGameMode('COMPETITIVE'); setPhase(GamePhase.ROOM_SETUP); }} className="p-8 rounded-2xl bg-purple-600/20 border border-purple-500/50 hover:bg-purple-600/30 transition-all group">
                  <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">⚔️</div>
                  <div className="font-bold text-xl">{t.competitive}</div>
               </button>
            </div>
          </div>
        )}

        {phase === GamePhase.ROOM_SETUP && (
          <div className="glass p-10 rounded-3xl w-full max-w-md text-center animate-drop">
            {!playerRole ? (
              <div className="space-y-6">
                <button onClick={createRoom} className="w-full p-6 rounded-2xl bg-emerald-600/20 border border-emerald-500/50 hover:bg-emerald-600/30 font-bold">{t.createRoom}</button>
                <div className="flex items-center gap-4">
                   <div className="h-[1px] flex-1 bg-slate-700"></div>
                   <span className="text-slate-500 text-sm">{t.or}</span>
                   <div className="h-[1px] flex-1 bg-slate-700"></div>
                </div>
                <div className="space-y-2">
                   <input id="joinCode" placeholder={t.enterCode} className="w-full bg-slate-800 border border-slate-700 p-4 rounded-xl outline-none" />
                   <button onClick={() => {
                     const code = (document.getElementById('joinCode') as HTMLInputElement).value;
                     if (code) joinRoom(code);
                   }} className="w-full p-4 rounded-xl bg-purple-600 font-bold">{t.joinRoom}</button>
                </div>
                <button onClick={() => setPhase(GamePhase.MODE_SELECT)} className="w-full text-slate-500 text-sm font-bold uppercase hover:text-white transition-colors">{t.goBack}</button>
              </div>
            ) : (
               <div className="space-y-6">
                  <div className="bg-slate-800 p-6 rounded-2xl border border-blue-500/30">
                     <p className="text-slate-400 text-xs mb-2 uppercase tracking-widest">{t.roomCode}</p>
                     <p className="text-4xl font-orbitron font-bold text-blue-400 tracking-widest">{roomCode}</p>
                     <button onClick={() => {
                       navigator.clipboard.writeText(roomCode);
                       setAiMessage(t.roomCodeCopied);
                       setTimeout(() => setAiMessage("") , 2000);
                     }} className="mt-4 text-xs text-blue-500 font-bold uppercase underline">{t.copy}</button>
                  </div>
                  {opponent ? (
                    <div className="animate-pulse flex flex-col items-center gap-2">
                       <p className="text-emerald-400 font-bold">✨ {t.opponentJoined}</p>
                       <p className="text-lg font-bold">{opponent.opponentName}</p>
                       <button onClick={() => setPhase(GamePhase.LOBBY_ROOM)} className="mt-4 w-full bg-blue-600 p-4 rounded-xl font-bold">{t.continue}</button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-4">
                       <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                       <p className="text-slate-400">{t.waitingOpponent}</p>
                    </div>
                  )}
                  <button onClick={leaveRoom} className="w-full py-2 bg-slate-800 text-red-500 text-xs font-bold rounded-lg border border-red-500/20 hover:bg-red-500/10 transition-colors uppercase">{t.cancel}</button>
               </div>
            )}
          </div>
        )}

        {phase === GamePhase.LOBBY && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full max-w-6xl animate-drop">
             <div className="glass p-8 rounded-3xl border border-blue-500/20">
               <div className="text-blue-400 text-sm font-bold mb-6 uppercase tracking-widest">{t.stage1}</div>
               <div className="grid grid-cols-2 gap-4">
                 {CHAPTERS.slice(0, 4).map(chapter => (
                   <ChapterCard key={chapter.id} chapter={chapter} user={user} onClick={() => { setCurrentChapter(chapter); setCurrentLevel(1); startLevel(chapter, 1); }} lang={lang} t={t} />
                 ))}
               </div>
             </div>
             <div className="glass p-8 rounded-3xl border border-purple-500/20">
               <div className="text-purple-400 text-sm font-bold mb-6 uppercase tracking-widest">{t.stage2}</div>
               <div className="grid grid-cols-2 gap-4">
                 {CHAPTERS.slice(4, 8).map(chapter => (
                   <ChapterCard key={chapter.id} chapter={chapter} user={user} onClick={() => { setCurrentChapter(chapter); setCurrentLevel(1); startLevel(chapter, 1); }} lang={lang} t={t} />
                 ))}
               </div>
             </div>
          </div>
        )}

        {phase === GamePhase.LOBBY_ROOM && (
          <div className="glass p-10 rounded-3xl w-full max-w-4xl animate-drop relative">
             <button onClick={leaveRoom} className="absolute top-4 right-4 px-4 py-2 bg-red-600/10 text-red-500 border border-red-600/30 rounded-xl text-xs font-bold hover:bg-red-600/20 transition-colors">{t.leaveRoom}</button>
             
             <div className="flex flex-col md:flex-row gap-12 items-center justify-between">
                <div className="flex-1 text-center">
                   <div className="w-24 h-24 bg-blue-600/20 rounded-full flex items-center justify-center text-4xl mx-auto mb-4 border-2 border-blue-500/50">👤</div>
                   <p className="text-2xl font-bold">{user?.username}</p>
                   <p className="text-xs text-blue-400 font-bold mt-1">{playerRole === 'HOST' ? t.host : t.guest}</p>
                   {isReady ? (
                      <span className="mt-4 inline-block px-4 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-widest">{t.readyShort}</span>
                   ) : (
                      <button onClick={handleReady} className="mt-4 px-8 py-2 bg-blue-600 rounded-full font-bold text-sm hover:scale-105 active:scale-95 transition-transform">{t.ready}</button>
                   )}
                </div>

                <div className="text-center">
                   <div className="text-4xl font-orbitron font-bold text-slate-700">VS</div>
                </div>

                <div className="flex-1 text-center">
                   <div className="w-24 h-24 bg-purple-600/20 rounded-full flex items-center justify-center text-4xl mx-auto mb-4 border-2 border-purple-500/50">👤</div>
                   <p className="text-2xl font-bold">{opponent?.opponentName}</p>
                   <p className="text-xs text-purple-400 font-bold mt-1">{playerRole === 'HOST' ? t.guest : t.host}</p>
                   {opponent?.isOpponentReady ? (
                      <span className="mt-4 inline-block px-4 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-widest">{t.readyShort}</span>
                   ) : (
                      <span className="mt-4 inline-block px-4 py-1 rounded-full bg-slate-800 text-slate-500 text-xs font-bold uppercase tracking-widest">{t.waitingShort}</span>
                   )}
                </div>
             </div>

             <div className="mt-12 pt-8 border-t border-slate-800 text-center">
                {playerRole === 'HOST' ? (
                   <div className="space-y-6">
                      <p className="text-slate-400 text-sm uppercase font-bold tracking-widest">{t.progress}</p>
                      <select onChange={(e) => {
                        const chapter = CHAPTERS.find(c => c.id === Number(e.target.value));
                        if (chapter) {
                            setCurrentChapter(chapter);
                            channelRef.current?.postMessage({ type: 'CHAPTER_SELECT', payload: { code: roomCode, chapterId: chapter.id } });
                        }
                      }} className="bg-slate-800 border border-slate-700 p-3 rounded-xl outline-none text-white w-full max-w-xs cursor-pointer hover:border-blue-500 transition-colors">
                         {CHAPTERS.map(c => <option key={c.id} value={c.id}>{c.name[lang]}</option>)}
                      </select>
                      <button 
                        disabled={!isReady || !opponent?.isOpponentReady} 
                        onClick={startCompetition}
                        className="block mx-auto px-12 py-4 bg-blue-600 disabled:opacity-30 rounded-2xl font-bold text-xl shadow-lg border-b-4 border-blue-800 hover:scale-105 active:scale-95 transition-transform"
                      >
                        {t.startRace}
                      </button>
                   </div>
                ) : (
                   <div className="animate-pulse text-slate-400 font-bold uppercase tracking-widest text-sm">{t.waitingForHost}</div>
                )}
             </div>
          </div>
        )}

        {(phase === GamePhase.MEMORY_PHASE || phase === GamePhase.ACTION_PHASE || phase === GamePhase.SUCCESS) && (
          <div className="w-full flex flex-col items-center gap-6">
            {/* Competition Status Bar */}
            {gameMode === 'COMPETITIVE' && opponent && (
                <div className="w-full max-w-2xl glass p-4 rounded-2xl border border-white/5 mb-4 flex items-center justify-between shadow-2xl">
                   <div className="flex flex-col items-start gap-1">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{opponent.opponentName}</p>
                      <div className="flex gap-1 text-sm">
                         {Array.from({length: 3}).map((_, i) => <span key={i}>{i < opponent.opponentLives ? '❤️' : '🖤'}</span>)}
                      </div>
                   </div>
                   <div className="flex-1 mx-8 relative h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                      <div 
                        className="absolute left-0 top-0 h-full bg-gradient-to-r from-purple-600 to-pink-500 transition-all duration-700 ease-out" 
                        style={{ width: `${(opponent.opponentLevel / 10) * 100}%` }}
                      ></div>
                   </div>
                   <div className="text-right">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{t.stage} {opponent.opponentLevel}</p>
                      <p className="text-sm font-orbitron text-purple-400 leading-none mt-1">{opponent.opponentScore}</p>
                   </div>
                </div>
            )}

            <div className="glass px-6 py-3 rounded-2xl border-l-4 border-blue-500 max-w-lg text-center shadow-xl">
               <p className="text-base sm:text-lg font-bold italic text-slate-100">{aiMessage || (phase === GamePhase.MEMORY_PHASE ? t.memoryPrompt : t.actionPrompt)}</p>
            </div>

            <div className="flex flex-col md:flex-row gap-8 items-center md:items-start justify-center w-full min-h-[450px]">
              {(phase === GamePhase.MEMORY_PHASE || phase === GamePhase.SUCCESS) && (
                <div className="flex flex-col items-center gap-2 w-48 animate-drop">
                  <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{t.targetStack}</h3>
                  <div className="flex flex-col-reverse w-full min-h-[350px] bg-slate-800/50 rounded-2xl p-4 border-2 border-dashed border-slate-700">
                    {targetStack.map((item, idx) => (
                      <div key={idx} className={`${cubeBaseStyle} ${COLOR_MAP[item]} ${cubeTextStyle}`}>{getItemLabel(item)}</div>
                    ))}
                  </div>
                </div>
              )}

              {(phase === GamePhase.ACTION_PHASE || phase === GamePhase.SUCCESS) && (
                <div className="flex flex-col items-center gap-2 w-64 animate-drop">
                  <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{t.yourStack}</h3>
                  <div className="flex flex-col-reverse w-full min-h-[400px] bg-slate-800 rounded-3xl p-6 border-4 border-slate-700 shadow-2xl relative">
                    {userStack.map((item, idx) => {
                      const isWrong = validationResults && validationResults[idx] === false;
                      return (
                        <div key={idx} className={`${cubeBaseStyle} ${COLOR_MAP[item]} ${cubeTextStyle} ${isWrong ? 'animate-shake ring-4 ring-red-500' : ''}`}>
                          {getItemLabel(item)}
                          {isWrong && <span className="absolute -right-8 text-red-500 text-2xl font-bold">✖</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {phase === GamePhase.ACTION_PHASE && (
                <div className="flex flex-col gap-4 w-full max-w-sm animate-drop">
                  <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center md:text-left">{t.options}</h3>
                  <div className="flex flex-col gap-4">
                  {currentChapter.isMixed && currentChapter.categories ? (
                    <div className="flex flex-col gap-4">
                       {currentChapter.categories.map((cat, catIdx) => (
                         <div key={catIdx} className="bg-slate-800/50 p-3 rounded-2xl border border-slate-700">
                           <div className="grid grid-cols-3 gap-2">
                             {cat.map((item, idx) => (
                               <button key={idx} onClick={() => handleSelectItem(item)} className={`w-full py-3 rounded-xl font-bold transform active:scale-95 transition-all hover:brightness-110 ${COLOR_MAP[item]} ${cubeTextStyle}`}>{getItemLabel(item)}</button>
                             ))}
                           </div>
                         </div>
                       ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 bg-slate-800/50 p-3 rounded-2xl border border-slate-700">
                      {currentChapter.items.map((item, idx) => (
                        <button key={idx} onClick={() => handleSelectItem(item)} className={`w-full py-3 rounded-xl font-bold transform active:scale-95 transition-all hover:brightness-110 ${COLOR_MAP[item]} ${cubeTextStyle}`}>{getItemLabel(item)}</button>
                      ))}
                    </div>
                  )}
                  <button onClick={() => setUserStack(prev => prev.slice(0, -1))} className="w-full py-3 rounded-xl font-bold bg-slate-700 text-slate-300 border-b-4 border-slate-800 hover:bg-slate-600 text-xs uppercase tracking-widest">{t.undo}</button>
                  </div>
                </div>
              )}
            </div>

            {phase === GamePhase.ACTION_PHASE && (
              <div className="flex gap-4 mt-4 w-full max-w-md animate-drop">
                <button onClick={handleFinish} disabled={userStack.length === 0} className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 rounded-2xl font-bold text-lg shadow-xl border-b-4 border-emerald-800 transition-all active:scale-95">{t.finish}</button>
              </div>
            )}

            {phase === GamePhase.SUCCESS && (
               <div className="mt-8 animate-drop">
                  <button onClick={() => startLevel(currentChapter, currentLevel)} className="px-12 py-5 bg-blue-600 hover:bg-blue-500 rounded-2xl font-bold text-2xl animate-bounce shadow-xl border-b-4 border-blue-800">{t.nextStage} →</button>
               </div>
            )}
          </div>
        )}

        {phase === GamePhase.COMPETITION_RESULT && (
           <div className="glass p-12 rounded-3xl text-center max-w-2xl w-full border-t-4 border-blue-500 shadow-2xl animate-drop">
              {(() => {
                const myStages = currentLevel;
                const opStages = opponent?.opponentLevel || 0;
                // Win priority: Stages > Score > Time (Simulated)
                const isWinner = myStages > opStages || (myStages === opStages && score > (opponent?.opponentScore || 0));
                const isDraw = myStages === opStages && score === (opponent?.opponentScore || 0);

                return (
                  <div className="space-y-8">
                     <div className="text-8xl mb-4">{isWinner ? '👑' : isDraw ? '🤝' : '💀'}</div>
                     <h2 className={`text-5xl font-orbitron font-bold tracking-tighter ${isWinner ? 'text-emerald-400' : isDraw ? 'text-blue-400' : 'text-red-500'}`}>
                        {isWinner ? t.victory : isDraw ? t.draw : t.defeat}
                     </h2>
                     
                     <div className="grid grid-cols-2 gap-8 py-8 border-y border-slate-800">
                        <div className="bg-blue-500/5 p-4 rounded-2xl border border-blue-500/10">
                           <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-1">{user?.username}</p>
                           <p className="text-3xl font-orbitron text-white leading-none mb-2">{score}</p>
                           <p className="text-xs text-slate-400 font-bold">{t.stage} {currentLevel}</p>
                        </div>
                        <div className="bg-purple-500/5 p-4 rounded-2xl border border-purple-500/10">
                           <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-1">{opponent?.opponentName}</p>
                           <p className="text-3xl font-orbitron text-white leading-none mb-2">{opponent?.opponentScore}</p>
                           <p className="text-xs text-slate-400 font-bold">{t.stage} {opponent?.opponentLevel}</p>
                        </div>
                     </div>

                     <button onClick={resetToMenu} className="w-full bg-blue-600 hover:bg-blue-500 p-5 rounded-2xl font-bold text-xl shadow-lg border-b-4 border-blue-800 hover:scale-105 active:scale-95 transition-transform">{t.backToMenu}</button>
                  </div>
                );
              })()}
           </div>
        )}

        {phase === GamePhase.GAMEOVER && (
           <div className="glass p-12 rounded-3xl text-center max-w-md w-full border-t-4 border-red-500 shadow-2xl animate-drop">
              <h2 className="text-5xl font-orbitron font-bold text-red-500 mb-4 tracking-tighter">{t.gameOver}</h2>
              <p className="text-slate-300 text-lg mb-8">{t.totalScore}:</p>
              <div className="text-7xl font-orbitron text-white mb-8 drop-shadow-[0_0_15px_rgba(239,68,68,0.3)]">{score}</div>
              <button onClick={resetToMenu} className="w-full bg-blue-600 hover:bg-blue-500 p-5 rounded-2xl font-bold text-xl shadow-lg border-b-4 border-blue-800 hover:scale-105 active:scale-95 transition-transform">{t.backToMenu}</button>
           </div>
        )}
      </div>

      {showLeaderboard && <LeaderboardModal storageService={storageService} t={t} onClose={() => setShowLeaderboard(false)} />}
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
      `}</style>
    </div>
  );
};

// Chapter Card
const ChapterCard = ({ chapter, user, onClick, lang, t }: any) => {
  const isUnlocked = user?.unlockedChapters.includes(chapter.id);
  return (
    <button 
      disabled={!isUnlocked}
      onClick={onClick}
      className={`relative overflow-hidden p-4 rounded-2xl border transition-all transform duration-300 ${
        isUnlocked 
          ? 'bg-slate-800 border-white/10 hover:bg-white/10 hover:scale-105 shadow-xl active:scale-95 cursor-pointer' 
          : 'bg-slate-900/50 border-slate-800 opacity-60 cursor-not-allowed grayscale'
      }`}
    >
      {!isUnlocked && <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-10 text-xl">🔒</div>}
      <div className="text-left relative z-20">
        <div className="text-[9px] font-bold text-blue-400 uppercase tracking-widest mb-1">{t.chapter} {chapter.id}</div>
        <div className="text-xs font-bold text-white mb-2 leading-tight h-10 line-clamp-2">{chapter.name[lang]}</div>
        <div className="flex gap-1 flex-wrap mt-2">
          {chapter.items.slice(0, 4).map((item: string, i: number) => (
            <div key={i} className={`w-2 h-2 rounded-full ${COLOR_MAP[item] || 'bg-slate-600'}`} />
          ))}
        </div>
      </div>
    </button>
  );
}

// Leaderboard Modal
const LeaderboardModal = ({ storageService, t, onClose }: any) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-md">
     <div className="glass w-full max-w-lg rounded-3xl p-8 border border-white/10 shadow-2xl animate-drop">
        <div className="flex justify-between items-center mb-8">
           <h2 className="text-2xl font-orbitron font-bold text-blue-400 uppercase tracking-tighter">🏆 {t.leaderboard}</h2>
           <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">✕</button>
        </div>
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
           {storageService.getLeaderboard().length > 0 ? storageService.getLeaderboard().map((entry: any, idx: number) => (
             <div key={idx} className="flex justify-between items-center p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-blue-600/10 transition-colors">
                <div className="flex items-center gap-4">
                   <span className={`w-8 h-8 flex items-center justify-center rounded-lg font-bold ${idx === 0 ? 'bg-yellow-500 text-black' : idx === 1 ? 'bg-slate-300 text-black' : 'bg-slate-800 text-slate-400'}`}>{idx+1}</span>
                   <span className="font-bold text-lg text-slate-200">{entry.username}</span>
                </div>
                <span className="font-orbitron text-xl text-blue-400">{entry.score}</span>
             </div>
           )) : (
             <div className="text-center py-10 text-slate-500 italic">{t.noDataYet}</div>
           )}
        </div>
     </div>
  </div>
);

export default App;
