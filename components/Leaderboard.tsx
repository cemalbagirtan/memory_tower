import React, { useState, useEffect } from 'react';
import { LeaderboardEntry, Language } from '../types';
import { storageService } from '../services/storageService';

interface LeaderboardProps {
  onBack: () => void;
  lang: Language;
  currentUsername?: string;
}

const translations = {
  tr: {
    leaderboard: "LİDERLİK TABLOSU",
    rank: "SIRALAMA",
    player: "OYUNCU",
    score: "SKOR",
    date: "TARİH",
    noPlayers: "Henüz oyuncu yok",
    backToMenu: "ANA MENÜYE DÖN",
    you: "SİZ",
    allScores: "TÜM OYUNCULARIN PUANLARI",
    top10: "EN İYİ 10",
  },
  en: {
    leaderboard: "LEADERBOARD",
    rank: "RANK",
    player: "PLAYER",
    score: "SCORE",
    date: "DATE",
    noPlayers: "No players yet",
    backToMenu: "MAIN MENU",
    you: "YOU",
    allScores: "ALL PLAYERS' SCORES",
    top10: "TOP 10",
  }
};

export const Leaderboard: React.FC<LeaderboardProps> = ({ onBack, lang, currentUsername }) => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const t = translations[lang];

  useEffect(() => {
    const data = storageService.getLeaderboard();
    setLeaderboard(data);
  }, []);

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    } catch {
      return dateString;
    }
  };

  const getMedalEmoji = (index: number): string => {
    switch(index) {
      case 0: return '🥇';
      case 1: return '🥈';
      case 2: return '🥉';
      default: return '';
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.bgImage} aria-hidden="true" />
      <div style={styles.bgOverlay} aria-hidden="true" />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Inter:wght@300;400;600;700&display=swap');

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideInRow {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes glow {
          0%, 100% {
            box-shadow: 0 0 20px rgba(139, 92, 246, 0.3);
          }
          50% {
            box-shadow: 0 0 40px rgba(139, 92, 246, 0.6);
          }
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }

        .leaderboard-row {
          animation: slideInRow 0.5s ease-out forwards;
        }

        .leaderboard-row:nth-child(1) { animation-delay: 0.1s; }
        .leaderboard-row:nth-child(2) { animation-delay: 0.15s; }
        .leaderboard-row:nth-child(3) { animation-delay: 0.2s; }
        .leaderboard-row:nth-child(4) { animation-delay: 0.25s; }
        .leaderboard-row:nth-child(5) { animation-delay: 0.3s; }
        .leaderboard-row:nth-child(n+6) { animation-delay: 0.35s; }

        .rank-badge {
          font-size: 24px;
          animation: pulse 2s ease-in-out infinite;
        }

        .rank-badge.gold { animation: glow 2s ease-in-out infinite; }
      `}</style>

      <div style={styles.card}>
        <div style={styles.headerSection}>
          <h1 style={styles.title}>{t.leaderboard}</h1>
          <div style={styles.subtitle}>{t.allScores}</div>
          <div style={styles.decorLine}></div>
        </div>
        
        {leaderboard.length === 0 ? (
          <div style={styles.noPlayers}>{t.noPlayers}</div>
        ) : (
          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.headerRow}>
                  <th style={{ ...styles.headerCell, width: '10%' }}>
                    <span style={{ fontSize: '20px' }}>⭐</span>
                  </th>
                  <th style={{ ...styles.headerCell, width: '40%' }}>{t.player}</th>
                  <th style={{ ...styles.headerCell, width: '30%', textAlign: 'right' }}>{t.score}</th>
                  <th style={{ ...styles.headerCell, width: '20%', textAlign: 'center' }}>{t.date}</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((entry, index) => (
                  <tr 
                    key={index} 
                    className="leaderboard-row"
                    style={{
                      ...styles.row,
                      backgroundColor: currentUsername === entry.username 
                        ? 'rgba(139, 92, 246, 0.15)' 
                        : index < 3 
                          ? `rgba(${index === 0 ? '255, 215, 0' : index === 1 ? '192, 192, 192' : '205, 127, 50'}, 0.08)`
                          : 'rgba(255, 255, 255, 0.02)',
                      borderLeft: currentUsername === entry.username ? '4px solid #8B5CF6' : 'none'
                    }}
                  >
                    <td style={{ ...styles.cell, textAlign: 'center' }}>
                      {index < 3 ? (
                        <span className={`rank-badge ${index === 0 ? 'gold' : ''}`}>
                          {getMedalEmoji(index)}
                        </span>
                      ) : (
                        <span style={styles.rankNumber}>{index + 1}</span>
                      )}
                    </td>
                    <td style={styles.cell}>
                      <span style={styles.playerName}>
                        {entry.username}
                        {currentUsername === entry.username && (
                          <span style={styles.youBadge}>{t.you}</span>
                        )}
                      </span>
                    </td>
                    <td style={{ ...styles.cell, textAlign: 'right' }}>
                      <span style={styles.scoreValue}>
                        {entry.score.toLocaleString(undefined, { useGrouping: false })}
                      </span>
                    </td>
                    <td style={{ ...styles.cell, textAlign: 'center', fontSize: '0.85rem', color: '#888' }}>
                      {formatDate(entry.date)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <button 
          onClick={onBack}
          style={styles.button}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.boxShadow = '0 10px 30px rgba(139, 92, 246, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 15px rgba(139, 92, 246, 0.2)';
          }}
        >
          {t.backToMenu}
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex' as const,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: '#0b0b17',
    padding: '20px',
    fontFamily: '"Inter", "Orbitron", sans-serif',
    position: 'relative' as const,
    overflow: 'hidden'
  },
  bgImage: {
    position: 'absolute' as const,
    inset: 0,
    backgroundImage: "url('/leader-board.png')",
    backgroundSize: '100% 100%',
    backgroundPosition: 'center center',
    backgroundRepeat: 'no-repeat',
    opacity: 0.6,
    filter: 'saturate(1.2) contrast(1.15)',
    zIndex: 0
  },
  bgOverlay: {
    position: 'absolute' as const,
    inset: 0,
    background: 'linear-gradient(135deg, rgba(10,10,20,0.6) 0%, rgba(16,0,32,0.55) 50%, rgba(10,10,20,0.7) 100%)',
    zIndex: 0
  },
  card: {
    background: 'rgba(8, 8, 16, 0.96)',
    backdropFilter: 'blur(10px)',
    borderRadius: '20px',
    border: '2px solid rgba(139, 92, 246, 0.7)',
    boxShadow: '0 40px 120px rgba(0, 0, 0, 0.8), 0 0 60px rgba(139, 92, 246, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.16)',
    padding: '50px 40px',
    maxWidth: '1000px',
    width: '100%',
    animation: 'fadeIn 0.8s ease-out',
    position: 'relative' as const,
    zIndex: 1
  },
  headerSection: {
    marginBottom: '40px',
    textAlign: 'center' as const
  },
  title: {
    fontSize: '48px',
    fontWeight: 900,
    color: '#fff',
    marginBottom: '12px',
    letterSpacing: '3px',
    fontFamily: '"Orbitron", sans-serif',
    background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text'
  },
  subtitle: {
    fontSize: '13px',
    color: '#999',
    marginBottom: '20px',
    textTransform: 'uppercase' as const,
    letterSpacing: '2px',
    fontWeight: 600
  },
  decorLine: {
    height: '2px',
    background: 'linear-gradient(90deg, transparent, #8B5CF6, transparent)',
    margin: '0 auto',
    width: '60px'
  },
  tableContainer: {
    overflowX: 'auto' as const,
    marginBottom: '30px'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse' as const,
    fontSize: '15px'
  },
  headerRow: {
    borderBottom: '2px solid rgba(139, 92, 246, 0.3)',
    backgroundColor: 'rgba(139, 92, 246, 0.05)'
  },
  headerCell: {
    padding: '18px 15px',
    textAlign: 'left' as const,
    fontWeight: 600,
    color: '#8B5CF6',
    fontSize: '13px',
    textTransform: 'uppercase' as const,
    letterSpacing: '1.5px'
  },
  row: {
    borderBottom: '1px solid rgba(139, 92, 246, 0.1)',
    transition: 'all 0.3s ease',
    cursor: 'pointer'
  },
  cell: {
    padding: '18px 15px',
    textAlign: 'left' as const,
    color: '#e0e0e0',
    verticalAlign: 'middle' as const
  },
  rankNumber: {
    fontSize: '16px',
    fontWeight: 700,
    color: '#666',
    fontFamily: '"Orbitron", sans-serif'
  },
  playerName: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '10px',
    fontWeight: 600,
    color: '#fff'
  },
  youBadge: {
    display: 'inline-block',
    backgroundColor: 'rgba(139, 92, 246, 0.3)',
    color: '#8B5CF6',
    padding: '2px 10px',
    borderRadius: '12px',
    fontSize: '10px',
    fontWeight: 700,
    marginLeft: '8px',
    border: '1px solid rgba(139, 92, 246, 0.5)',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px'
  },
  scoreValue: {
    fontWeight: 700,
    color: '#34D399',
    fontSize: '22px',
    fontFamily: '"Orbitron", sans-serif',
    textShadow: '0 0 12px rgba(16, 185, 129, 0.6), 0 0 24px rgba(16, 185, 129, 0.35)',
    letterSpacing: '0.5px'
  },
  noPlayers: {
    textAlign: 'center' as const,
    padding: '60px 20px',
    color: '#666',
    fontSize: '18px'
  },
  button: {
    display: 'block' as const,
    margin: '0 auto',
    padding: '14px 40px',
    background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    textTransform: 'uppercase' as const,
    letterSpacing: '1.5px',
    boxShadow: '0 4px 15px rgba(139, 92, 246, 0.2)',
    fontFamily: '"Orbitron", sans-serif'
  }
};

