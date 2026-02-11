import React, { useState, useEffect, useCallback } from 'react';
import { Language } from '../types';

interface EmojiItem {
  emoji: string;
  id: string;
}

export interface MatchingMemoryProps {
  items: string[];
  viewTime: number;
  actionTime: number;
  onComplete: (success: boolean) => void;
  lang: Language;
  stageNo: number;
  score: number;
  transitionMessage?: string;
  onBack?: () => void;
  onHome?: () => void;
}

interface Card {
  id: number;
  item: EmojiItem;
  isRevealed: boolean;
  isMatched: boolean;
}

export const MatchingMemory: React.FC<MatchingMemoryProps> = ({
  items,
  viewTime,
  actionTime,
  onComplete,
  lang,
  stageNo,
  score,
  transitionMessage,
  onBack,
  onHome
}) => {
  const [cards, setCards] = useState<Card[]>([]);
  const [phase, setPhase] = useState<'show' | 'play'>('show');
  const [timeLeft, setTimeLeft] = useState<number>(viewTime);
  const [selectedCards, setSelectedCards] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<number>(0);
  const [message, setMessage] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Initialize cards - create pairs with shuffling
  useEffect(() => {
    const initializeCards = () => {
      // Convert string emojis to Item objects
      const emojiItems: EmojiItem[] = items.map((emoji, idx) => ({
        emoji,
        id: `${emoji}-${idx}`
      }));

      // Create pairs from items
      const pairs: Card[] = [];
      emojiItems.forEach((item) => {
        pairs.push({ id: Math.random(), item, isRevealed: false, isMatched: false });
        pairs.push({ id: Math.random(), item, isRevealed: false, isMatched: false });
      });

      // Shuffle
      for (let i = pairs.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
      }

      // İlk açılışta tüm kartları aç
      setCards(pairs.map(card => ({ ...card, isRevealed: true })));
      setPhase('show');
      setTimeLeft(viewTime);
    };

    initializeCards();
  }, [items, viewTime, stageNo]);

  // Show phase timer - kartlar gösterilir, sonra kapanır
  useEffect(() => {
    if (phase !== 'show') return;

    const timer = setTimeout(() => {
      if (timeLeft <= 1) {
        // Kartları kapat ve oyun fazına geç
        setCards(prev => prev.map(card => ({ ...card, isRevealed: false })));
        setPhase('play');
        setTimeLeft(actionTime);
        setMessage('');
      } else {
        setTimeLeft(prev => prev - 1);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [phase, timeLeft, viewTime, actionTime]);

  // Play phase timer
  useEffect(() => {
    if (phase !== 'play') return;

    const timer = setTimeout(() => {
      if (timeLeft <= 0) {
        // Time's up
        const allMatched = cards.every(card => card.isMatched);
        onComplete(allMatched);
      } else {
        setTimeLeft(prev => prev - 1);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [phase, timeLeft, cards, onComplete]);

  const handleCardClick = useCallback((clickedCardId: number) => {
    if (isProcessing || phase !== 'play') return;

    const clickedCard = cards.find(c => c.id === clickedCardId);
    if (!clickedCard || clickedCard.isMatched || selectedCards.includes(clickedCardId)) return;

    const newSelected = [...selectedCards, clickedCardId];

    if (newSelected.length === 2) {
      setIsProcessing(true);
      const [firstId, secondId] = newSelected;
      const firstCard = cards.find(c => c.id === firstId);
      const secondCard = cards.find(c => c.id === secondId);

      setCards(prev =>
        prev.map(card => {
          if (card.id === firstId || card.id === secondId) {
            return { ...card, isRevealed: true };
          }
          return card;
        })
      );

      // Check if match
      const isMatch = firstCard?.item.id === secondCard?.item.id;

      setTimeout(() => {
        if (isMatch) {
          setMessage('✓ Doğru eşleştirme!');
          setCards(prev =>
            prev.map(card => {
              if (card.id === firstId || card.id === secondId) {
                return { ...card, isMatched: true, isRevealed: true };
              }
              return card;
            })
          );
          setMatchedPairs(prev => prev + 1);

          // Check if all matched
          const newCards = cards.map(card => {
            if (card.id === firstId || card.id === secondId) {
              return { ...card, isMatched: true };
            }
            return card;
          });

          if (newCards.every(c => c.isMatched)) {
            setTimeout(() => {
              onComplete(true);
            }, 300);
          }
        } else {
          setMessage('✗ Yanlış eşleştirme!');
          
          // Get all currently matched cards
          const matchedCardIds = cards.filter(c => c.isMatched).map(c => c.id);
          
          // After mismatch, close newly selected cards AND all previously matched cards
          setTimeout(() => {
            setCards(prev =>
              prev.map(card => {
                // If it's one of the newly selected cards OR one of the matched cards, close it
                if (card.id === firstId || card.id === secondId || matchedCardIds.includes(card.id)) {
                  return { ...card, isRevealed: false, isMatched: false };
                }
                return card;
              })
            );
            setMatchedPairs(0); // Reset matched pairs count
            setMessage('');
          }, 600);
        }

        setSelectedCards([]);
        setIsProcessing(false);
      }, 400);
    } else {
      setCards(prev =>
        prev.map(card => {
          if (card.id === clickedCardId) {
            return { ...card, isRevealed: true };
          }
          return card;
        })
      );
      setSelectedCards(newSelected);
    }
  }, [selectedCards, cards, phase, isProcessing, onComplete]);

  const totalPairs = items.length;
  const totalCards = cards.length;

  // Calculate optimal grid columns (2-4 rows for proportional display)
  const getGridCols = (): number => {
    // Try to find factors that give 2-4 rows
    for (let rows = 2; rows <= 4; rows++) {
      const cols = totalCards / rows;
      if (Number.isInteger(cols)) {
        return cols;
      }
    }
    // Fallback: round to nearest square
    const cols = Math.ceil(Math.sqrt(totalCards));
    return cols;
  };

  const gridCols = getGridCols();
  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen bg-slate-900 p-4">
      {/* Background Image */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-slate-900" aria-hidden="true" />
        <div 
          className="absolute inset-0 bg-[url('/single-player.png')] bg-cover bg-center opacity-30"
          aria-hidden="true" 
        />
      </div>

      {/* Navigation Buttons */}
      <div className="fixed top-4 left-4 z-50 flex gap-2">
        <button
          onClick={onHome}
          title={lang === 'tr' ? 'Ana Sayfa' : 'Home'}
          className="w-12 h-12 flex items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 border border-blue-400/30 hover:from-blue-500 hover:to-blue-600 transition-all hover:scale-110 active:scale-95 shadow-lg shadow-blue-500/30 backdrop-blur-sm text-xl"
        >
          🏠
        </button>
        <button
          onClick={onBack}
          title={lang === 'tr' ? 'Geri Dön' : 'Go Back'}
          className="w-12 h-12 flex items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-purple-700 border border-purple-400/30 hover:from-purple-500 hover:to-purple-600 transition-all hover:scale-110 active:scale-95 shadow-lg shadow-purple-500/30 backdrop-blur-sm text-2xl font-bold text-white"
        >
          ←
        </button>
      </div>

      {/* Score Display - Top Right */}
      <div className="fixed top-4 right-4 z-50 bg-slate-900/98 px-8 py-4 rounded-2xl border-2 border-yellow-400/70 shadow-2xl backdrop-blur-md">
        <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mb-1">{lang === 'tr' ? 'Skor' : 'Score'}</p>
        <p className="text-4xl font-orbitron font-bold text-yellow-300 leading-none drop-shadow-lg">{score}</p>
      </div>
      
      <div className="relative z-10 w-full max-w-4xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="text-4xl font-bold text-white mb-2">
            {lang === 'tr' ? `Aşama ${stageNo}` : `Stage ${stageNo}`}
          </div>
          <div className="text-xl text-cyan-400 font-semibold">
            {lang === 'tr' ? 'Eşleştirme Oyunu' : 'Matching Game'}
          </div>
        </div>

        {/* Message */}
        {(transitionMessage || message) && (
          <div className={`text-center mb-4 text-lg font-bold ${transitionMessage ? 'text-emerald-400' : message.startsWith('✓') ? 'text-emerald-400' : 'text-red-400'}`}>
            {transitionMessage || message}
          </div>
        )}

        {/* Phase indicator */}
        {phase === 'show' && (
          <div className="text-center mb-6 text-yellow-300 font-bold text-lg">
            {lang === 'tr' ? `Görselleri aklında tutun! (${timeLeft}s)` : `Remember the images! (${timeLeft}s)`}
          </div>
        )}

        {/* Cards Grid */}
        <div 
          className="grid mb-6"
          style={{ gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`, gap: '8px' }}
        >
          {cards.map((card, idx) => (
            <button
              key={card.id}
              onClick={() => handleCardClick(card.id)}
              disabled={phase === 'show' || card.isMatched || isProcessing}
              className={`w-20 h-20 md:w-24 md:h-24 rounded-lg font-bold text-4xl md:text-5xl transition-all duration-200 transform hover:scale-105 disabled:cursor-not-allowed flex items-center justify-center ${
                card.isMatched
                  ? 'bg-emerald-600 text-white opacity-60 scale-95 shadow-lg'
                  : card.isRevealed
                  ? 'bg-gradient-to-br from-indigo-500 to-fuchsia-600 text-white shadow-lg scale-100'
                  : 'bg-gradient-to-br from-blue-500 to-blue-700 text-white hover:from-blue-600 hover:to-blue-800 shadow-md'
              }`}
            >
              {card.isRevealed || card.isMatched ? card.item.emoji : '?'}
            </button>
          ))}
        </div>

        {/* Instructions */}
        <div className="text-center text-sm text-slate-400 mb-4">
          {lang === 'tr'
            ? 'Görselleri aklında tutun ve eşleştirin. Kartlar ilk başta açık, sonra kapanır.'
            : 'Remember and match the images. Cards are shown first, then hidden.'}
        </div>
      </div>
    </div>
  );
};
