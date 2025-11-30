// ============== GAME LOOP ==============
function gameLoop(timestamp) {
  if (!gameRunning) return;
  const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
  lastTime = timestamp;
  
  // Check if paused
  if (typeof isPaused !== 'undefined' && isPaused) {
    // Still render, but don't update physics or time
    draw();
    if (typeof updateMusic === 'function') updateMusic();
    requestAnimationFrame(gameLoop);
    return;
  }
  
  time++;
  realTime += dt * 1000;
  
  if (++messageTimer > 350) {
    messageTimer = 0;
    let msg = "";
    if (coherence < 30) {
      msg = "⚠ CRITICAL - Match gold dashed line with white wave!";
    } else if (coherence < 50) {
      msg = "⚠ Low coherence - Align phases with → targets (gold line shows ideal wave)";
    } else if (coherence < 70) {
      msg = "Match sliders to → targets. Gold dashed line = ideal wave shape";
    } else {
      msg = messages[Math.floor(Math.random() * messages.length)];
    }
    document.getElementById('message-display').textContent = msg;
  }
  
  updatePhysics(dt);
  updateUI();
  draw();
  
  // Update music system
  if (typeof updateMusic === 'function') updateMusic();
  
  requestAnimationFrame(gameLoop);
}

// Initialize on page load
window.addEventListener('resize', () => {
  if (canvas) resizeCanvas();
  if (tutorialCanvas) resizeTutorialCanvas();
});

// Initialize music and settings
window.addEventListener('load', () => {
  loadGame();
  if (typeof loadSettings === 'function') loadSettings();
  if (typeof initMusic === 'function') {
    initMusic();
    
    // Handle user interaction to start music after autoplay block
    const tryPlayMusicOnInteraction = () => {
      console.log('User interaction detected, attempting to play music...');
      // Try to play current track if it exists
      if (typeof window.currentTrack !== 'undefined' && window.currentTrack) {
        const track = window.currentTrack;
        // Reset the track to the beginning if needed
        if (track.ended) {
          track.currentTime = 0;
        }
        // Try to play - this should work now that we have user interaction
        track.play().then(() => {
          console.log('✓ Music started playing after user interaction!');
          // Update volume in case it changed
          track.volume = settings.musicVolume || 0.7;
        }).catch((e) => {
          console.error('Failed to play after interaction:', e);
          // If direct play fails, try starting fresh
          if (typeof startMusic === 'function') {
            console.log('Trying startMusic() instead...');
            startMusic().then(() => {
              console.log('Music started via startMusic()');
            }).catch((err) => console.error('Failed:', err));
          }
        });
        return;
      }
      // No current track, try starting fresh
      console.log('No current track found, starting music fresh...');
      if (typeof startMusic === 'function') {
        startMusic().then(() => {
          console.log('Music started after user interaction');
        }).catch((e) => {
          console.error('Failed to start music on interaction:', e);
        });
      }
    };
    
    // Try to start immediately after a delay to let tracks load
    setTimeout(() => {
      if (typeof startMusic === 'function') {
        console.log('Attempting to start music automatically...');
        startMusic().then(() => {
          console.log('Music started successfully');
        }).catch((e) => {
          console.log('Music autoplay blocked - click anywhere or press a key to start music');
          // If autoplay fails, wait for user interaction
          document.addEventListener('click', tryPlayMusicOnInteraction, { once: true });
          document.addEventListener('keydown', tryPlayMusicOnInteraction, { once: true });
          document.addEventListener('touchstart', tryPlayMusicOnInteraction, { once: true });
        });
      } else {
        console.error('startMusic function not found!');
      }
    }, 1500);
  } else {
    console.error('initMusic function not found!');
  }
});

loadGame();

