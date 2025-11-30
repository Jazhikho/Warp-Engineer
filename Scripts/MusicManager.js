// ============== MUSIC SYSTEM ==============
// Note: WAV files are supported but OGG format is recommended for:
// - Better compression (smaller file sizes)
// - Better browser compatibility
// - Faster loading times
// To convert WAV to OGG, use tools like Audacity or online converters

let musicTracks = [];
let currentTrackIndex = -1;
let shuffledTrackOrder = [];
let currentTrack = null;
let nextTrack = null;
let musicStarted = false;
let crossfadeStartTime = 0;
let crossfadeDuration = 10000; // 10 seconds total (5s fade out + 5s fade in)

const musicFiles = [
  'Audio/Music/Coasting.ogg',
  'Audio/Music/LikeWavesOfLightInAnOceanOfSpacetime.ogg',
  'Audio/Music/StarJourney.ogg',
  'Audio/Music/StarsAlign.ogg',
  'Audio/Music/WavesAlign.ogg'
];

function initMusic() {
  if (musicTracks.length > 0) {
    console.log('Music already initialized with', musicTracks.length, 'tracks');
    return; // Already initialized
  }
  
  console.log('Initializing music with', musicFiles.length, 'tracks');
  
  musicFiles.forEach((file, index) => {
    const audio = new Audio(file);
    audio.loop = false;
    audio.preload = 'auto';
    audio.volume = 0;
    
    audio.addEventListener('loadeddata', () => {
      console.log('Track loaded:', file, 'Duration:', audio.duration);
    }, { once: true });
    
    audio.addEventListener('error', (e) => {
      console.error('Error loading track:', file);
      console.error('Audio error:', audio.error);
      console.error('Note: WAV files should work, but OGG format is recommended for better compression and compatibility');
    }, { once: true });
    
    musicTracks.push({ audio, file, index });
  });
  
  shuffleTracks();
  console.log('Music initialization complete. Tracks:', musicTracks.length);
}

function shuffleTracks() {
  shuffledTrackOrder = [...Array(musicTracks.length).keys()];
  for (let i = shuffledTrackOrder.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledTrackOrder[i], shuffledTrackOrder[j]] = [shuffledTrackOrder[j], shuffledTrackOrder[i]];
  }
}

function startMusic() {
  if (musicTracks.length === 0) {
    console.log('Music tracks not initialized yet');
    return Promise.resolve();
  }
  if (!settings.audio) {
    console.log('Audio disabled in settings');
    return Promise.resolve();
  }
  
  // If already started and playing, don't restart
  if (musicStarted && currentTrack && !currentTrack.paused && !currentTrack.ended) {
    console.log('Music already playing');
    return Promise.resolve();
  }
  
  // Allow restart if music was started but isn't actually playing (autoplay blocked)
  if (musicStarted && (!currentTrack || currentTrack.paused || currentTrack.ended)) {
    console.log('Music was started but not playing, restarting...');
    musicStarted = false;
    if (currentTrack) {
      currentTrack.pause();
      currentTrack.currentTime = 0;
    }
    currentTrack = null;
    nextTrack = null;
  }
  
  musicStarted = true;
  currentTrackIndex = -1;
  
  // Return a promise that resolves when first track starts playing
  return new Promise((resolve, reject) => {
    // Play the next track first
    playNextTrack();
    
    // Wait a moment for currentTrack to be set
    setTimeout(() => {
      if (currentTrack) {
        const onCanPlay = () => {
          console.log('Music track ready to play:', currentTrack.src);
          // Try to play now that we have user interaction
          currentTrack.play().then(() => {
            console.log('Music playing successfully');
            resolve();
          }).catch((e) => {
            console.error('Failed to play after canplay:', e);
            reject(e);
          });
        };
        
        const onError = (e) => {
          console.error('Music playback error:', e);
          console.error('Track file:', currentTrack.src);
          console.error('Error code:', currentTrack.error ? currentTrack.error.code : 'unknown');
          reject(new Error('Failed to load music track: ' + (currentTrack.error ? currentTrack.error.message : 'unknown error')));
        };
        
        if (currentTrack.readyState >= 2) { // HAVE_CURRENT_DATA
          // Already loaded, try to play
          currentTrack.play().then(() => {
            console.log('Music playing (already loaded)');
            resolve();
          }).catch((e) => {
            console.error('Failed to play (already loaded):', e);
            reject(e);
          });
        } else {
          currentTrack.addEventListener('canplay', onCanPlay, { once: true });
          currentTrack.addEventListener('error', onError, { once: true });
          
          // Timeout after 5 seconds
          setTimeout(() => {
            if (currentTrack.readyState < 2) {
              console.error('Music track loading timeout');
              reject(new Error('Music track loading timeout'));
            }
          }, 5000);
        }
      } else {
        console.error('No current track set after playNextTrack()');
        reject(new Error('Failed to set current track'));
      }
    }, 100);
  });
}

function playNextTrack() {
  if (!musicStarted || !settings.audio) return;
  
  currentTrackIndex = (currentTrackIndex + 1) % shuffledTrackOrder.length;
  if (currentTrackIndex === 0 && shuffledTrackOrder.length > 1) {
    shuffleTracks(); // Reshuffle when loop completes
  }
  
  const trackIndex = shuffledTrackOrder[currentTrackIndex];
  const trackData = musicTracks[trackIndex];
  
  if (!trackData || !trackData.audio) {
    console.error('Invalid track data at index:', trackIndex);
    return;
  }
  
  if (currentTrack && currentTrack.duration > 0 && !isNaN(currentTrack.duration)) {
    // Start crossfade 5 seconds before current track ends
    nextTrack = trackData.audio;
    nextTrack.currentTime = 0;
    nextTrack.volume = 0;
    
    const currentTime = currentTrack.currentTime;
    const remaining = currentTrack.duration - currentTime;
    
    if (remaining <= 5) {
      // Start crossfade now
      nextTrack.play().catch(e => {
        console.error('Music play error:', e);
        console.error('Track file:', trackData.file);
      });
      crossfadeStartTime = performance.now();
      if (!nextTrack.volume || nextTrack.volume === 0) {
        requestAnimationFrame(() => crossfade());
      }
    }
  } else {
    // First track, just play it
    currentTrack = trackData.audio;
    currentTrack.volume = settings.musicVolume || 0.7;
    
    // Make currentTrack accessible globally for interaction handler
    window.currentTrack = currentTrack;
    
    // Add error handling
    currentTrack.addEventListener('error', (e) => {
      console.error('Music track error:', e);
      console.error('Failed to load:', trackData.file);
      console.error('Error details:', currentTrack.error);
      // Try next track
      setTimeout(() => {
        if (musicStarted) playNextTrack();
      }, 1000);
    }, { once: true });
    
    // Try to play - if autoplay is blocked, this will fail but that's okay
    // The startMusic promise will handle retrying on user interaction
    currentTrack.play().catch(e => {
      // This is expected if autoplay is blocked
      // The error will be caught by startMusic's promise handler
    });
    
    currentTrack.addEventListener('ended', () => {
      if (musicStarted) playNextTrack();
    }, { once: true });
  }
}

function crossfade() {
  if (!currentTrack || !nextTrack) {
    if (nextTrack && !currentTrack) {
      // No current track, just start next
      currentTrack = nextTrack;
      nextTrack = null;
      currentTrack.volume = settings.musicVolume || 0.7;
      currentTrack.addEventListener('ended', () => {
        if (musicStarted) playNextTrack();
      });
    }
    return;
  }
  
  const elapsed = performance.now() - crossfadeStartTime;
  const progress = Math.min(elapsed / (crossfadeDuration * 0.5), 1); // 5 seconds total
  
  if (progress < 1) {
    // Fade out current over 5 seconds, fade in next over 5 seconds (overlapping)
    const currentVolume = (1 - progress) * (settings.musicVolume || 0.7);
    const nextVolume = progress * (settings.musicVolume || 0.7);
    
    currentTrack.volume = Math.max(0, currentVolume);
    if (nextTrack) {
      nextTrack.volume = Math.min(settings.musicVolume || 0.7, nextVolume);
      if (nextTrack.paused && nextVolume > 0) {
        nextTrack.play().catch(e => console.log('Music play error:', e));
      }
    }
    
    requestAnimationFrame(() => crossfade());
  } else {
    // Crossfade complete - switch tracks
    if (currentTrack) {
      currentTrack.pause();
      currentTrack.currentTime = 0;
      currentTrack.volume = 0;
    }
    currentTrack = nextTrack;
    nextTrack = null;
    if (currentTrack) {
      currentTrack.volume = settings.musicVolume || 0.7;
      currentTrack.addEventListener('ended', () => {
        if (musicStarted) playNextTrack();
      });
    }
  }
}

function updateMusic() {
  if (!musicStarted || !settings.audio) return;
  
  if (!currentTrack) {
    playNextTrack();
    return;
  }
  
  // Handle track ending
  if (currentTrack.ended || (currentTrack.paused && currentTrack.currentTime >= currentTrack.duration - 0.1)) {
    if (nextTrack) {
      // Switch to next track
      currentTrack.pause();
      currentTrack.currentTime = 0;
      currentTrack = nextTrack;
      nextTrack = null;
      currentTrack.addEventListener('ended', () => {
        if (musicStarted) playNextTrack();
      });
    } else {
      playNextTrack();
    }
    return;
  }
  
  // Check if we need to start crossfade (5 seconds before end)
  if (currentTrack.duration > 0 && !isNaN(currentTrack.duration) && !nextTrack) {
    const remaining = currentTrack.duration - currentTrack.currentTime;
    if (remaining <= 5.1) {
      playNextTrack();
    }
  }
  
  // Apply volume if changed and not crossfading
  if (currentTrack && !nextTrack && !currentTrack.paused) {
    currentTrack.volume = settings.musicVolume || 0.7;
  }
}

function setMusicVolume(volume) {
  const clampedVolume = Math.max(0, Math.min(1, volume));
  settings.musicVolume = clampedVolume;
  
  if (currentTrack && !nextTrack) {
    currentTrack.volume = clampedVolume;
  }
  if (nextTrack) {
    const fadeProgress = Math.min(1, Math.max(0, (performance.now() - crossfadeStartTime) / (crossfadeDuration * 0.5)));
    nextTrack.volume = fadeProgress * clampedVolume;
  }
  
  if (typeof saveSettings === 'function') saveSettings();
}

// Make functions available globally (override SettingsManager version)
window.setMusicVolumeInternal = setMusicVolume;

function stopMusic() {
  musicStarted = false;
  if (currentTrack) {
    currentTrack.pause();
    currentTrack.currentTime = 0;
    currentTrack.volume = 0;
  }
  if (nextTrack) {
    nextTrack.pause();
    nextTrack.currentTime = 0;
    nextTrack.volume = 0;
  }
  currentTrack = null;
  nextTrack = null;
}

function muteMusic(mute) {
  if (!currentTrack) return;
  
  if (mute) {
    currentTrack.volume = 0;
    if (nextTrack) nextTrack.volume = 0;
  } else {
    currentTrack.volume = settings.musicVolume || 0.7;
    if (nextTrack) {
      const fadeProgress = Math.min(1, (performance.now() - crossfadeStartTime) / (crossfadeDuration * 0.5));
      nextTrack.volume = fadeProgress * (settings.musicVolume || 0.7);
    }
  }
}

