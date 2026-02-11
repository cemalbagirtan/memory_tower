# "Yolun İzini Sür" (Follow the Path) - Game Design Documentation

## Overview
"Yolun İzini Sür" (Follow the Path) is Stage 3, Part 2 of the Memory Stacker game. This mode challenges players to memorize an AI-generated path on a 4x5 grid within 7 seconds, then accurately follow it without making any mistakes.

## Game Arena Structure

### Grid Layout
- **Dimensions**: 4 columns × 5 rows (20 total cells)
- **Grid Orientation**: 
  - 4 columns side-by-side (horizontal)
  - 5 rows forward/upward (vertical progression)

### Key Zones
- **Start Area**: Cells in the first row (row 1) - where the path begins
- **End Area**: Cells in the final row (row 5) - where the path concludes

## Gameplay Mechanics

### Phase 1: AI Guidance (Memory Phase - 7 seconds)
1. Game starts with a visual presentation of the correct path
2. AI highlights cells by column numbers using visual effects:
   - **Cyan/Blue glow** indicates cells in the path
   - **Scale effect** makes path cells appear enlarged
   - **Shadow effect** creates depth

3. Path remains visible for exactly **7 seconds**
4. After 7 seconds, path disappears and play phase begins

### Phase 2: Player Action (Play Phase - 60 seconds)
1. Player must follow the memorized path from memory
2. Player clicks/taps cells to progress along the path
3. **Correct Selection**: 
   - Cell turns **green** with success effect
   - Player advances to next step
   
4. **Incorrect Selection**:
   - Cell turns **red** with error effect
   - Stage fails immediately
   - Player must retry from the beginning

5. **Success Condition**:
   - Player reaches the end of the path without errors
   - Next difficulty level unlocks

### Progress Tracking
- Real-time progress bar showing steps completed
- Display of current step vs. total path length
- Visual countdown timer (60 seconds max)

## 10-Stage Difficulty Progression

| Stage | Path Length | Difficulty | Example Route (Column #) | Description |
|-------|------------|------------|--------------------------|-------------|
| 1 | 5 steps | Very Easy | 1-1-1-1-1 | Straight line (same column) |
| 2 | 5 steps | Easy | 2-2-3-3-3 | Single break point |
| 3 | 6 steps | Medium | 1-2-1-2-1-1 | Zigzag pattern |
| 4 | 6 steps | Medium | 4-4-3-2-1-1 | Edge following |
| 5 | 7 steps | Hard | 1-2-3-4-4-3-2 | S-curve turn |
| 6 | 7 steps | Hard | 2-1-2-3-4-3-4 | Cross-diagonal movements |
| 7 | 8 steps | Very Hard | 3-4-4-3-2-1-2-3 | With backtracking |
| 8 | 8 steps | Very Hard | 1-2-1-1-2-3-4-4 | Complex pattern |
| 9 | 9 steps | Expert | 4-3-2-2-1-2-3-4-4 | Maximum step count |
| 10 | 10 steps | Legendary | 1-2-3-3-2-1-1-2-3-4 | Full maze complexity |

## Scoring System

- **Base Score per Stage**: 500 points
- **Bonus Multiplier**: 100 points per stage number
  - Stage 1: 500 + 100 = 600 points
  - Stage 10: 500 + 1000 = 1,500 points
- **Lives System**: 3 lives per chapter
  - Wrong selection = -1 life
  - Out of lives = chapter restart from stage 1

## User Interface

### Header Display
- Stage title and number
- Current stage
- Total score accumulated
- Time remaining

### Instruction Panel
- During memory phase: "Yolu 7 saniyede ezberlemelisin!" (Memorize the path in 7 seconds!)
- During play phase: "Hatırladığın yolu takip et!" (Follow the path you remembered!)
- Error messages for wrong selections

### Grid Visualization
- **Memory Phase**: Highlighted path cells with cyan glow
- **Play Phase**: 
  - Current step cell pulses with blue glow (interactive)
  - Completed cells turn green
  - Wrong cells turn red
  - Other cells remain neutral slate gray

### Progress Indicator
- Progress bar showing completion percentage
- Step counter (e.g., "3 / 7")

### Result Message
- Success: "✓ TEBRİKLER! AŞAMA GEÇTIM!" with green styling
- Failure: "✗ BAŞARISIZ! TEKRAR DENE!" with red styling
- Time up: "ZAMANIN BİTTİ!"

## Action Buttons

### During Gameplay
- Home button (🏠): Return to main menu
- Back button (←): Return to chapter selection

### After Result
- **Try Again**: Restart the current stage
- **Back to Menu**: Return to chapter selection

## Implementation Details

### File Location
`/components/PathFollowing.tsx`

### Props
```typescript
export interface PathFollowingProps {
  stageNo: number;          // Current stage (1-10)
  onComplete: (success: boolean) => void;  // Completion callback
  lang: Language;           // Language ('tr' or 'en')
  score: number;            // Current score
  onBack?: () => void;      // Back button handler
  onHome?: () => void;      // Home button handler
}
```

### State Management
- **phase**: 'show' (memory) | 'play' (action) | 'result'
- **correctPath**: Array of column numbers defining the path
- **userPath**: Array of column numbers selected by player
- **gridState**: 2D array tracking cell states (neutral/correct/incorrect/highlight)
- **timeLeft**: Countdown timer in seconds
- **showPath**: Boolean to toggle path visibility

### Key Functions
- `handleCellClick()`: Processes player cell selections
- `completeGame()`: Handles game completion and callbacks
- `handleReset()`: Resets game state for retry

## Game Flow

```
Game Start
    ↓
Memory Phase (7 seconds)
    ↓ Path disappears
Play Phase (60 seconds max)
    ↓
Player Clicks Cells
    ├─ Correct Path → Green, Continue
    ├─ Wrong Selection → Red, Fail
    └─ Time Up → Fail
    ↓
Result Phase
    ├─ Success → Next Stage / Chapter Complete
    └─ Failure → Retry / Lives Check
        ├─ Lives > 0 → Restart Stage
        └─ Lives = 0 → Restart Chapter
```

## Integration with Main Game

### Chapter Configuration
- **Chapter ID**: 10
- **Chapter Name (TR)**: "Yolun İzini Sür"
- **Chapter Name (EN)**: "Follow the Path"
- **Game Type**: `isPathFollowing: true`
- **Game Mode**: Single Player (can extend to Competitive)

### App.tsx Integration Points
1. **Import**: `import { PathFollowing } from './components/PathFollowing';`
2. **State**: `isPathFollowingActive` state variable
3. **Handler**: `handlePathFollowingComplete()` function
4. **Render**: Conditional rendering when `isPathFollowingActive === true`

### API Integration
- **startLevel()**: Initiates the PathFollowing game
- **handlePathFollowingComplete()**: Processes success/failure
- **handleBackFromPathFollowing()**: Handles back navigation
- **handleHomeFromPathFollowing()**: Handles home navigation

## Language Support

### Turkish (TR)
- Stage Title: "AŞAMA {n}: YOLUN İZİNİ SÜR"
- Memory Prompt: "Yolu 7 saniyede ezberlemelisin!"
- Play Prompt: "Hatırladığın yolu takip et!"
- Success: "TEBRİKLER! AŞAMA GEÇTIM!"
- Failure: "BAŞARISIZ! TEKRAR DENE!"
- Progress: "İlerleme"

### English (EN)
- Stage Title: "STAGE {n}: FOLLOW THE PATH"
- Memory Prompt: "Memorize the path within 7 seconds!"
- Play Prompt: "Follow the path you remembered!"
- Success: "CONGRATULATIONS! STAGE PASSED!"
- Failure: "FAILED! TRY AGAIN!"
- Progress: "Progress"

## Visual Design

### Color Scheme
- **Highlight Color**: Cyan (#06B6D4) - Path visualization
- **Success Color**: Green (#22C55E) - Correct selections
- **Error Color**: Red (#DC2626) - Wrong selections
- **Background**: Dark slate (#0F172A) - Main background
- **Grid Background**: Semi-transparent slate (#1e293b)

### Animations
- **Drop Animation**: Entrance effect for UI elements
- **Pulse Animation**: Current step cell indicator
- **Scale Effect**: Path cell highlighting during memory phase
- **Shadow/Glow**: Depth and visual hierarchy

## Future Enhancement Ideas

1. **Leaderboard Integration**: Track best scores for each stage
2. **Competitive Mode**: Real-time path following races
3. **Path Variants**: Different path generation algorithms
4. **Difficulty Modifiers**: Time reduction, path complexity increases
5. **Sound Effects**: Audio cues for correct/incorrect selections
6. **Visual Themes**: Different grid themes and aesthetics
7. **Mobile Optimization**: Touch gesture support
8. **Statistics Tracking**: Player progression analytics

## Testing Checklist

- [ ] Memory phase displays correct path
- [ ] Path disappears after 7 seconds
- [ ] Correct selection turns cell green
- [ ] Incorrect selection turns cell red
- [ ] Wrong selection fails stage immediately
- [ ] Progress bar updates accurately
- [ ] Timer counts down correctly
- [ ] All 10 stages have correct paths
- [ ] Score calculation is accurate
- [ ] Lives system functions correctly
- [ ] Language switching works
- [ ] Back/Home buttons navigate correctly
- [ ] Animations display smoothly
- [ ] Mobile responsiveness working

---

**Version**: 1.0  
**Last Updated**: January 31, 2026  
**Game Mode**: Single Player (Stage 3, Part 2)
