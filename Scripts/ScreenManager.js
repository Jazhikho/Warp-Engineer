// ============== SCREEN MANAGEMENT ==============
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function showMenu() {
  gameRunning = false;
  document.getElementById('game-over').style.display = 'none';
  document.getElementById('mission-complete').style.display = 'none';
  showScreen('menu-screen');
}

let previousScreenForSettings = null;

function showSettings() {
  // Check if we're coming from pause menu
  const pauseMenu = document.getElementById('pause-menu');
  if (pauseMenu && pauseMenu.classList.contains('active')) {
    previousScreenForSettings = 'game-screen-paused';
    if (typeof hidePauseMenu === 'function') hidePauseMenu();
  } else {
    previousScreenForSettings = document.querySelector('.screen.active')?.id || 'menu-screen';
    // Pause game if we're in game screen
    if (previousScreenForSettings === 'game-screen' && gameRunning) {
      if (typeof showPauseMenu === 'function' && typeof isPaused !== 'undefined' && !isPaused) {
        // Just set paused state without showing pause menu
        isPaused = true;
      }
    }
  }
  showScreen('settings-screen');
}

function showCareer() {
  // Hide mission complete and game over overlays
  if (document.getElementById('mission-complete')) {
    document.getElementById('mission-complete').style.display = 'none';
  }
  if (document.getElementById('game-over')) {
    document.getElementById('game-over').style.display = 'none';
  }
  updateCareerUI();
  showScreen('career-screen');
}

function showContracts() {
  // Hide mission complete and game over overlays
  if (document.getElementById('mission-complete')) {
    document.getElementById('mission-complete').style.display = 'none';
  }
  if (document.getElementById('game-over')) {
    document.getElementById('game-over').style.display = 'none';
  }
  updateContractsUI();
  showScreen('contracts-screen');
}

function showCredits() {
  if (typeof previousScreenBeforeCredits === 'undefined') {
    previousScreenBeforeCredits = document.querySelector('.screen.active')?.id || 'menu-screen';
  }
  showScreen('credits-screen');
}

