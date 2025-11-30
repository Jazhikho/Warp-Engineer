// ============== EVENTS ==============
const events = [
  { name: "GRAVITATIONAL EDDY", affects: [0], shift: 1.5, freqShift: 0.15 },
  { name: "EXOTIC MATTER SPIKE", affects: [1], shift: -1.2, freqShift: -0.12 },
  { name: "SPATIAL SHEAR", affects: [2], shift: 1.3, freqShift: 0.13 },
  { name: "TEMPORAL RESONANCE", affects: [3], shift: -1.8, freqShift: -0.18 },
  { name: "SUBSPACE TURBULENCE", affects: [0, 1], shift: 0.8, freqShift: 0.08 }
];

function triggerEvent() {
  const event = events[Math.floor(Math.random() * Math.min(events.length, generators.length + 1))];
  currentEvent = event;
  eventProgress = 0;
  eventTargetPhases = {};
  
  // Calculate target phases and frequencies (where we want to end up after the event ramps)
  eventTargetFrequencies = {}; // Store target frequencies for gradual ramping
  event.affects.forEach(i => {
    if (i < generators.length) {
      const shiftAmount = (Math.random() - 0.5) * event.shift * 2.5; // Larger effect but ramped
      const targetPhase = generators[i].idealPhase + shiftAmount;
      eventTargetPhases[i] = ((targetPhase % (Math.PI*2)) + Math.PI*2) % (Math.PI*2);
      
      // Also shift ideal frequency
      const freqShiftAmount = (Math.random() - 0.5) * (event.freqShift || 0) * 2.0;
      const targetFreq = generators[i].idealFrequency + freqShiftAmount;
      eventTargetFrequencies[i] = Math.max(0.5, Math.min(3.0, targetFreq));
      
      // Also increase drift for the event
      generators[i].drift += (Math.random() - 0.5) * 0.005;
      generators[i].drift = Math.max(-0.015, Math.min(0.015, generators[i].drift));
    }
  });
  
  document.getElementById('event-banner').textContent = event.name;
  document.getElementById('event-banner').style.display = 'block';
  eventTimer = 300; // Longer duration to allow gradual ramping
  playTone(150, 0.3, 'sawtooth', 0.15);
}

