# Quick Start Guide - Follow the Path Game Mode

## 🚀 Getting Started

### Prerequisites
- Node.js installed
- Project dependencies installed (`npm install`)
- Development server running (`npm run dev`)

### Game Access

1. **Start the application**
   ```bash
   npm run dev
   ```

2. **Login**
   - Enter any username (e.g., "TestPlayer")
   - Click "GİRİŞ YAP" (LOGIN)

3. **Select Game Mode**
   - Choose "Tek Oyunculu" (Single Player)

4. **Access Follow the Path**
   - Look for "Yolun İzini Sür" in the chapter list
   - Or select chapter ID: 10
   - Click to start

### Gameplay Instructions

#### Memory Phase (First 7 seconds)
- **What you see**: Cyan-glowing cells forming a path
- **What you do**: Memorize the path by observing which column each cell is in
- **Example**: If you see glowing cells in columns: 1, 2, 2, 3, 4
  - Remember: Start in column 1, move to column 2, stay in column 2, move to column 3, move to column 4

#### Play Phase (Next 60 seconds)
1. **Look at the grid** - Now all cells are dark
2. **Identify current step** - The blue pulsing cell shows where you should click
3. **Click the correct column** - At the correct row
4. **Watch the feedback**:
   - ✅ Green flash = Correct! Move to next step
   - ❌ Red flash = Wrong! Stage failed, try again

#### Completing a Stage
- Successfully follow all steps without mistakes = Victory!
- Earn points: 500 + (100 × stage number)
- Move to next stage (up to Stage 10)

### Stage Progression

| Stage | Difficulty | Tips |
|-------|-----------|------|
| 1-2 | Easy | Focus on remembering column sequences |
| 3-4 | Medium | Watch for zigzag patterns |
| 5-6 | Hard | Identify S-curves and diagonal movements |
| 7-8 | Very Hard | Watch for backtracking movements |
| 9-10 | Expert/Legendary | Complex multi-directional patterns |

### Controls

- **Click a cell**: Select that cell (if it's the next correct step)
- **Home button (🏠)**: Return to main menu
- **Back button (←)**: Return to chapter selection
- **Try Again button**: Restart current stage
- **Language selector**: Switch between Turkish (TR) and English (EN)

### Scoring System

```
Stage 1: 500 + 100 = 600 points
Stage 2: 500 + 200 = 700 points
Stage 3: 500 + 300 = 800 points
...
Stage 10: 500 + 1000 = 1,500 points

Total maximum (all stages): 9,500 points
```

### Lives System

- You start with **3 lives**
- Each wrong selection = **-1 life**
- When lives reach 0:
  - Chapter restarts from Stage 1
  - You keep your accumulated score
  - Lives reset to 3

### Debugging & Testing

#### Check Console
If you have browser developer tools open (F12), you can see:
- Stage completion messages
- Score calculations
- State changes

#### Test Different Stages
- To jump to a specific stage, you would need to modify the code
- Currently, progression is sequential (1 → 2 → 3, etc.)

#### Test Language Switching
1. Click language selector (top right)
2. Switch between TR (Turkish) and EN (English)
3. All text should update immediately

### Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Path disappears too fast | Wait for automatic transition after 7 seconds |
| Can't click cells during memory phase | This is correct - clicking is disabled during memory |
| Wrong cell highlighted as current | Make sure you're following the exact path sequence |
| Game freezes | Refresh the page (F5) and try again |
| Score not updating | Complete stage fully without errors |

### Tips for Success

1. **Stage 1-2**: Simple warm-up stages
   - Memorize straight lines or simple 1-step breaks
   - Focus on staying calm and remembering

2. **Stage 3-4**: Medium complexity
   - Watch for direction changes
   - Count the number of steps carefully

3. **Stage 5-6**: Increased difficulty
   - Visualize the path as a snake-like pattern
   - S-curves and diagonal movements

4. **Stage 7-8**: Very challenging
   - May include going back to previous columns
   - Focus on the exact sequence, not just general direction

5. **Stage 9-10**: Expert level
   - Requires excellent memory and concentration
   - Practice earlier stages to build skill

### Performance Tips

- **Close other browser tabs** - Reduces lag
- **Full screen mode** - Better grid visibility
- **Good lighting** - Easier to see cell highlights
- **Mouse precision** - Use a mouse instead of touchpad if possible

### File Locations for Development

```
Main Component:
/components/PathFollowing.tsx

Integration:
/App.tsx (updated with imports and handlers)

Configuration:
/constants.ts (added chapter 10)
/types.ts (added isPathFollowing flag)

Documentation:
/YOLUN_IZINI_SUR_DOCUMENTATION.md
/IMPLEMENTATION_SUMMARY.md
/QUICK_START_GUIDE.md (this file)
```

### Features Overview

✅ **Memory System**
- 7-second memorization window
- Visual path highlighting
- Automatic phase transition

✅ **Game Mechanics**
- Click-based interactions
- Real-time validation
- Progressive difficulty

✅ **User Experience**
- Clear instructions
- Visual feedback (colors, animations)
- Progress tracking

✅ **Game Features**
- Lives system (3 lives)
- Score calculation (500 + 100×stage)
- 10 progressively harder stages
- Language support (Turkish & English)

### Keyboard Shortcuts (Future Enhancement)

Currently using mouse/touch only. Future versions could add:
- Number keys (1-4) for column selection
- Arrow keys for navigation
- Space bar for confirmation

### Sound Effects

Audio feedback available:
- ✅ Success sound when correct selection
- ❌ Error sound when wrong selection
- 📢 UI click sounds

(Requires audioService to be properly configured)

### Next Steps

1. **Try Stage 1** - Get familiar with the flow
2. **Progress to Stage 5** - Experience medium difficulty
3. **Attempt Stage 10** - Test memory limits
4. **Compare scores** - See how you rank

### Support

For issues or questions:
1. Check the browser console (F12)
2. Review error messages
3. Try refreshing the page
4. Check documentation files

---

**Happy Playing! 🎮**

Good luck memorizing paths! Challenge yourself to reach Stage 10 and earn maximum points.

**Remember**: It's not just about memory - it's about pattern recognition and focus!

---

Version: 1.0  
Last Updated: January 31, 2026
