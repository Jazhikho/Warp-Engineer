// ============== PAUSE MENU ==============
let isPaused = false;
let previousScreen = null;

function togglePause() {
  if (!gameRunning) return;
  
  if (isPaused) {
    hidePauseMenu();
  } else {
    showPauseMenu();
  }
}

function showPauseMenu() {
  if (!gameRunning) return;
  isPaused = true;
  previousScreen = document.querySelector('.screen.active')?.id || 'game-screen';
  document.getElementById('pause-menu').classList.add('active');
}

function hidePauseMenu() {
  isPaused = false;
  document.getElementById('pause-menu').classList.remove('active');
}

function resumeFromPause() {
  hidePauseMenu();
}

function quitFromPause() {
  if (confirm('Are you sure you want to quit? Your progress will be saved.')) {
    gameRunning = false;
    hidePauseMenu();
    showMenu();
  }
}

function openSettingsFromPause() {
  previousScreen = 'game-screen';
  hidePauseMenu();
  showSettings();
}

function openCreditsFromPause() {
  previousScreen = 'game-screen';
  hidePauseMenu();
  showCredits();
}

// ESC key handler
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && gameRunning) {
    const pauseMenu = document.getElementById('pause-menu');
    const gameOver = document.getElementById('game-over');
    const missionComplete = document.getElementById('mission-complete');
    
    // Only toggle pause if no other overlays are open
    if (pauseMenu && !pauseMenu.classList.contains('active') && 
        gameOver && gameOver.style.display === 'none' &&
        missionComplete && missionComplete.style.display === 'none') {
      togglePause();
    } else if (pauseMenu && pauseMenu.classList.contains('active')) {
      hidePauseMenu();
    }
  }
});

