// ============== AUDIO ==============
let audioCtx = null;

function initAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
}

function playSoundEffect(freq, duration, type='sine', vol=0.1) {
  if (!settings.audio || !audioCtx) return;
  const soundVolume = (settings.soundVolume !== undefined ? settings.soundVolume : 1.0);
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol * soundVolume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

// Backward compatibility
function playTone(freq, duration, type='sine', vol=0.1) {
  playSoundEffect(freq, duration, type, vol);
}

function setSoundVolume(volume) {
  const clampedVolume = Math.max(0, Math.min(1, volume));
  settings.soundVolume = clampedVolume;
  saveSettings();
}

