# Warp Engineer - Engineering Career

A space engineering game where you maintain warp field harmonics by synchronizing generator phases to create a stable warp bubble for faster-than-light travel.

## Overview

Warp Engineer is a skill-based engineering simulation where players manage field generators to maintain coherence and achieve maximum warp speed. Complete contracts, earn credits, repair your ship, buy upgrades, and advance through the engineering ranks.

## Project Structure

```
Warp Engineer/
├── Styles/              # CSS files organized by screen/component
│   ├── Base.css        # Base styles and reset
│   ├── Menu.css        # Main menu styling
│   ├── Career.css      # Career screen styling
│   ├── Contracts.css   # Contracts screen styling
│   ├── Settings.css    # Settings screen styling
│   ├── Tutorial.css    # Tutorial screen styling
│   ├── Game.css        # Game screen styling
│   ├── MissionComplete.css  # Mission complete/game over screens
│   ├── PauseMenu.css   # Pause menu overlay
│   └── Credits.css     # Credits screen
├── Scripts/            # JavaScript files organized by responsibility
│   ├── GameState.js    # Game state and constants
│   ├── GeneratorData.js # Generator definitions
│   ├── MissionState.js # Mission state variables
│   ├── AudioManager.js # Sound effects system
│   ├── MusicManager.js # Background music system
│   ├── Physics.js      # Warp physics calculations
│   ├── EventSystem.js  # Anomaly events
│   ├── MissionPhysics.js # Mission physics updates
│   ├── Renderer.js     # Canvas rendering
│   ├── UIManager.js    # UI updates
│   ├── ScreenManager.js # Screen navigation
│   ├── SettingsManager.js # Settings and volume controls
│   ├── CareerManager.js # Career progression
│   ├── TutorialManager.js # Tutorial system
│   ├── MissionManager.js # Mission flow
│   ├── PauseManager.js # Pause menu functionality
│   ├── CreditsManager.js # Credits screen
│   └── GameLoop.js     # Main game loop
├── Audio/
│   ├── Music/          # Background music tracks
│   └── Sounds/         # Sound effects
├── concept/            # Original prototype (ignored by git)
└── index.html          # Main HTML file

```

## Features

- **Career Mode**: Progress through engineering ranks by completing contracts
- **Warp Field Management**: Synchronize generator phases to maintain coherence
- **Upgrade System**: Purchase upgrades to improve ship performance
- **Ship Damage System**: Persistent damage that accumulates across missions
- **Multiple Contract Types**: Different missions with varying difficulty and rewards
- **Music System**: Continuous background music with smooth crossfades
- **Volume Controls**: Separate music and sound effect volume sliders
- **Pause Menu**: Pause during gameplay with access to settings and credits
- **Tutorial**: Interactive tutorial explaining game mechanics

## Setup

1. Clone or download this repository
2. Open `index.html` in a modern web browser
3. No build process or dependencies required - runs directly in the browser

## How to Play

1. Start with the **Tutorial** to learn the basics
2. In **Career Mode**, view your stats and ship condition
3. Select a **Contract** from available missions
4. During flight:
   - Adjust generator phase sliders to match target values (→ indicators)
   - Monitor coherence - higher coherence = faster warp speed
   - Watch for anomalies that shift generator targets
   - Avoid structural stress that causes permanent ship damage
5. Complete contracts to earn credits and career points
6. Use credits to repair your ship and buy upgrades
7. Advance through ranks to unlock better contracts and more generators

## Controls

- **Mouse/Touch**: Adjust generator phase and amplitude sliders
- **ESC**: Pause/unpause during gameplay
- All controls are on-screen and clickable

## Game Mechanics

### Warp Speed
- Starts at Warp 5.0 minimum
- Increases automatically based on coherence (up to max warp)
- Max warp can be increased with upgrades

### Coherence
- Calculated from generator phase alignment and wave amplitude
- Low coherence causes structural stress
- High coherence allows faster travel

### Ship Damage
- Accumulates when coherence is low (< 50)
- Persists between missions
- High damage (> 90) prevents accepting new missions
- Repair costs increase with damage level

### Career Progression
- Earn career points by completing missions
- Points determine your engineering rank
- Higher ranks unlock better contracts and more generators

## Credits

- **Game Design & Direction**: Jazhikho
- **Music**: Created by Jazhikho using elevenlabs.ai
- **Coding**: Claude

## Technical Notes

- Uses HTML5 Canvas for rendering
- Web Audio API for sound effects
- HTML5 Audio for background music
- LocalStorage for save data persistence
- No external dependencies
- Responsive design with scrollable tutorial

## Browser Compatibility

- Modern browsers with ES6+ support
- Chrome, Firefox, Edge, Safari (recent versions)
- Requires Web Audio API and HTML5 Audio support

## Development

This is a standalone web game with no build process. Simply edit the files and refresh the browser to see changes.

- CSS files are organized by screen/component
- JavaScript files are organized by functional responsibility
- Each file is self-contained with clear comments

## License

MIT License

Copyright (c) 2025 Jazhikho

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Version History

### Version 1.0.0 (2025)

Initial release featuring:
- Career progression system with engineering ranks
- Warp field management with generator synchronization
- Multiple contract types with varying difficulty
- Upgrade system for ship improvements
- Ship damage and repair mechanics
- Music system with continuous playback and crossfades
- Volume controls for music and sound effects
- Pause menu with settings access
- Interactive tutorial
- Emergency stabilization system
- Warp dropout mechanics with late fees
- Efficiency-based scoring system

