// ============== CREDITS ==============
let previousScreenBeforeCredits = null;

function showCredits() {
  const pauseMenu = document.getElementById('pause-menu');
  if (pauseMenu && pauseMenu.classList.contains('active')) {
    // Coming from pause menu
    previousScreenBeforeCredits = 'game-screen-paused';
    if (typeof hidePauseMenu === 'function') hidePauseMenu();
  } else {
    previousScreenBeforeCredits = document.querySelector('.screen.active')?.id || 'menu-screen';
    // Pause game if we're in game screen
    if (previousScreenBeforeCredits === 'game-screen' && gameRunning) {
      if (typeof isPaused !== 'undefined' && !isPaused) {
        // Just set paused state without showing pause menu
        isPaused = true;
      }
    }
  }
  showScreen('credits-screen');
}

function backFromCredits() {
  // Unpause if we were in game
  if (typeof isPaused !== 'undefined' && isPaused && previousScreenBeforeCredits === 'game-screen') {
    isPaused = false;
  }
  
  if (previousScreenBeforeCredits === 'game-screen-paused') {
    // Return to pause menu
    showScreen('game-screen');
    if (typeof showPauseMenu === 'function') showPauseMenu();
  } else if (previousScreenBeforeCredits) {
    showScreen(previousScreenBeforeCredits);
  } else {
    showMenu();
  }
  previousScreenBeforeCredits = null;
}

