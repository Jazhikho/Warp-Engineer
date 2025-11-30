// ============== SETTINGS ==============
function toggleAudio() {
  settings.audio = !settings.audio;
  document.getElementById('audio-btn').textContent = settings.audio ? 'ON' : 'OFF';
  document.getElementById('audio-btn').classList.toggle('active', settings.audio);
  if (settings.audio) {
    initAudio();
    if (typeof muteMusic === 'function') muteMusic(false);
  } else {
    if (typeof muteMusic === 'function') muteMusic(true);
  }
  saveSettings();
}

function toggleWaveVis() {
  settings.showWaves = !settings.showWaves;
  document.getElementById('waves-btn').textContent = settings.showWaves ? 'ON' : 'OFF';
  document.getElementById('waves-btn').classList.toggle('active', settings.showWaves);
  saveSettings();
}

function setMusicVolume(volume) {
  const clampedVolume = Math.max(0, Math.min(1, volume));
  settings.musicVolume = clampedVolume;
  if (document.getElementById('music-volume-value')) {
    document.getElementById('music-volume-value').textContent = Math.round(clampedVolume * 100) + '%';
  }
  if (document.getElementById('music-volume-slider')) {
    document.getElementById('music-volume-slider').value = clampedVolume * 100;
  }
  // Call MusicManager's setMusicVolume
  if (window.setMusicVolumeInternal) {
    window.setMusicVolumeInternal(clampedVolume);
  }
  saveSettings();
}

function setSoundVolume(volume) {
  const clampedVolume = Math.max(0, Math.min(1, volume));
  settings.soundVolume = clampedVolume;
  if (document.getElementById('sound-volume-value')) {
    document.getElementById('sound-volume-value').textContent = Math.round(clampedVolume * 100) + '%';
  }
  if (document.getElementById('sound-volume-slider')) {
    document.getElementById('sound-volume-slider').value = clampedVolume * 100;
  }
  saveSettings();
}

// Make functions globally accessible
window.setMusicVolume = setMusicVolume;
window.setSoundVolume = setSoundVolume;

function saveSettings() {
  localStorage.setItem('warpCorridorSettings', JSON.stringify(settings));
}

function loadSettings() {
  const saved = localStorage.getItem('warpCorridorSettings');
  if (saved) {
    const savedSettings = JSON.parse(saved);
    Object.assign(settings, savedSettings);
    
    // Update UI if elements exist
    if (document.getElementById('audio-btn')) {
      document.getElementById('audio-btn').textContent = settings.audio ? 'ON' : 'OFF';
      document.getElementById('audio-btn').classList.toggle('active', settings.audio);
    }
    if (document.getElementById('waves-btn')) {
      document.getElementById('waves-btn').textContent = settings.showWaves ? 'ON' : 'OFF';
      document.getElementById('waves-btn').classList.toggle('active', settings.showWaves);
    }
    if (document.getElementById('music-volume-slider')) {
      document.getElementById('music-volume-slider').value = (settings.musicVolume || 0.7) * 100;
      document.getElementById('music-volume-value').textContent = Math.round((settings.musicVolume || 0.7) * 100) + '%';
    }
    if (document.getElementById('sound-volume-slider')) {
      document.getElementById('sound-volume-slider').value = (settings.soundVolume || 1.0) * 100;
      document.getElementById('sound-volume-value').textContent = Math.round((settings.soundVolume || 1.0) * 100) + '%';
    }
    
    // Apply music volume if music system is initialized
    if (typeof setMusicVolume === 'function') {
      window.setMusicVolume && window.setMusicVolume(settings.musicVolume || 0.7);
    }
  }
}

function resetCareer() {
  if (confirm('Reset all career progress?')) {
    localStorage.removeItem('warpCorridorSave');
    Object.assign(gameState, { credits: 500, rank: 0, points: 0, missionsCompleted: 0, shipDamage: 0, totalEfficiency: 0, upgrades: {} });
    updateCareerUI();
  }
}

function backFromSettings() {
  // Unpause if we were in game
  if (typeof isPaused !== 'undefined' && isPaused && previousScreenForSettings === 'game-screen') {
    isPaused = false;
  }
  
  if (typeof previousScreenForSettings !== 'undefined' && previousScreenForSettings === 'game-screen-paused') {
    // Return to pause menu
    showScreen('game-screen');
    if (typeof showPauseMenu === 'function') showPauseMenu();
  } else if (typeof previousScreenForSettings !== 'undefined' && previousScreenForSettings) {
    showScreen(previousScreenForSettings);
  } else {
    showMenu();
  }
  previousScreenForSettings = null;
}

