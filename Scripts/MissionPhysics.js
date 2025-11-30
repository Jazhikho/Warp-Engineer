// ============== MISSION PHYSICS ==============
function updatePhysics(dt) {
  if (typeof isPaused !== 'undefined' && isPaused) return; // Skip physics when paused
  
  const timeScale = 1 + realTime * 0.00002;
  const warpDriftMult = 1 + (currentWarp - 5) * 0.15;
  let eventFreq = 0.0004 * generators.length * (currentContractData?.hazard ? 2.5 : 1);
  
  generators.forEach((gen, i) => {
    // Calculate if player is responding to event (adjusting sliders)
    const phaseDiff = Math.abs(gen.targetPhase - gen.idealPhase);
    const freqDiff = Math.abs(gen.targetFrequency - gen.idealFrequency);
    const isResponding = phaseDiff > 0.1 || freqDiff > 0.05; // Player adjusting controls
    
    // Event drift reduction - if not responding, drift slows down
    let driftMult = 1.0;
    if (currentEvent && !isResponding && eventProgress > 100) {
      // After event has been active for a while, reduce drift if player isn't responding
      driftMult = 0.5; // 50% slower drift
    }
    
    // Apply drift - stronger effect on wave
    gen.phase += gen.drift * dt * 60 * timeScale * warpDriftMult * 1.5 * driftMult;
    
    // Auto-correction - much weaker so players must actively adjust
    const correction = gen.targetPhase - gen.phase;
    let corrSpeed = 0.015 / timeScale; // Reduced from 0.06 to 0.015 (4x weaker)
    if (gameState.upgrades.autoCorrect) corrSpeed *= 1.5;
    gen.phase += correction * corrSpeed;
    gen.phase = ((gen.phase % (Math.PI*2)) + Math.PI*2) % (Math.PI*2);
    
    // Frequency interpolation toward target (similar to phase)
    const freqCorrection = gen.targetFrequency - gen.frequency;
    const freqSpeed = 0.08 / timeScale; // Smooth frequency changes
    gen.frequency += freqCorrection * freqSpeed;
    gen.frequency = Math.max(0.5, Math.min(3.0, gen.frequency));
    
    // Gradual event effects - ramp idealPhase and idealFrequency toward targets over time
    if (currentEvent && typeof eventTargetPhases[i] !== 'undefined') {
      eventProgress += dt * 60;
      const rampDuration = 200; // Frames to fully ramp (about 3-4 seconds)
      const progress = Math.min(1, eventProgress / rampDuration);
      // Smooth easing curve
      const eased = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      
      // Ramp phase
      const currentIdeal = generators[i].idealPhase;
      const targetIdeal = eventTargetPhases[i];
      // Find shortest path around circle
      let diff = targetIdeal - currentIdeal;
      if (diff > Math.PI) diff -= Math.PI * 2;
      if (diff < -Math.PI) diff += Math.PI * 2;
      
      generators[i].idealPhase = ((currentIdeal + diff * eased) % (Math.PI*2) + Math.PI*2) % (Math.PI*2);
      
      // Ramp frequency
      if (typeof eventTargetFrequencies[i] !== 'undefined') {
        const currentFreq = generators[i].idealFrequency;
        const targetFreq = eventTargetFrequencies[i];
        generators[i].idealFrequency = currentFreq + (targetFreq - currentFreq) * eased;
        generators[i].idealFrequency = Math.max(0.5, Math.min(3.0, generators[i].idealFrequency));
      }
    }
    
    if (Math.random() < 0.0015 * dt * 60 * warpDriftMult) {
      gen.drift += (Math.random() - 0.5) * 0.003; // Larger drift changes
      gen.drift = Math.max(-0.015, Math.min(0.015, gen.drift)); // Wider drift range
    }
  });
  
  // Only trigger events if player has been at 90%+ coherence for at least 3 seconds
  if (coherence >= 90) {
    highCoherenceTime += dt * 60;
  } else {
    highCoherenceTime = Math.max(0, highCoherenceTime - dt * 60 * 0.5); // Decay if below 90%
  }
  
  const minHighCoherenceTime = 180; // 3 seconds at 60fps
  if (Math.random() < eventFreq * dt * 60 * timeScale && !currentEvent && highCoherenceTime >= minHighCoherenceTime) {
    triggerEvent();
    highCoherenceTime = 0; // Reset after triggering
  }
  if (eventTimer > 0) {
    eventTimer--;
    if (eventTimer <= 0) {
      document.getElementById('event-banner').style.display = 'none';
      currentEvent = null;
      eventProgress = 0;
      eventTargetPhases = {};
    }
  }
  
  coherence = calculateCoherence();

  // Track rapid coherence changes for instability detection
  const coherenceChange = Math.abs(coherence - previousCoherence);
  coherenceChangeHistory.push(coherenceChange);
  if (coherenceChangeHistory.length > coherenceChangeWindow) {
    coherenceChangeHistory.shift();
  }

  // Calculate average change rate over the window
  const avgChangeRate = coherenceChangeHistory.reduce((a, b) => a + b, 0) / coherenceChangeHistory.length;

  // NEW SPEED/STRESS SYSTEM:
  // - Optimal (coherence > 80): Fast speed, no stress
  // - Stable but suboptimal (coherence 50-80): Slower speed, no stress
  // - Unstable (coherence < 50 OR rapid changes): Stress + speed reduction
  
  const isUnstable = coherence < 50 || avgChangeRate > 2.0;
  const isOptimal = coherence > 80 && avgChangeRate < 1.0;
  const isStable = coherence >= 50 && !isOptimal;

  // Track unstable time for warp dropout
  if (isUnstable) {
    unstableTime += dt * 60;
  } else {
    unstableTime = Math.max(0, unstableTime - dt * 60 * 0.5); // Recover slowly
  }

  // Warp dropout - if unstable for too long (15 seconds)
  if (!warpDroppedOut && unstableTime > 900) { // 900 frames ≈ 15 seconds at 60fps
    warpDroppedOut = true;
    dropoutDistance = distance;
    isPaused = true;
    showWarpDropout();
    return; // Stop physics updates
  }

  // Speed calculation based on coherence
  let speedMultiplier = 1.0;
  if (isOptimal) {
    speedMultiplier = 1.0; // Full speed
  } else if (isStable) {
    speedMultiplier = 0.5 + (coherence - 50) / 60; // 50-80% speed (0.5 to 1.0)
  } else {
    speedMultiplier = Math.max(0.2, coherence / 100); // 20-50% speed, scales with coherence
  }

  // Stress and damage only when unstable
  if (isUnstable) {
    let stressRate = (50 - Math.min(coherence, 50)) / 50 * 0.02 * dt * 60; // More stress at lower coherence
    if (avgChangeRate > 2.0) {
      stressRate += (avgChangeRate - 2.0) * 0.3 * dt * 60; // Extra stress for rapid changes
    }
    structuralStress = Math.min(100, structuralStress + stressRate);
    
    let damageRate = stressRate * 0.1;
    if (gameState.upgrades.reinforcedHull) damageRate *= 0.75;
    missionDamage += damageRate;
    
    if (coherence < 40 && Math.random() < 0.1) playTone(80+Math.random()*40, 0.1, 'sawtooth', 0.05);
  } else {
    // Recover stress when stable
    structuralStress = Math.max(0, structuralStress - 0.3*dt*60);
  }

  previousCoherence = coherence;

  // Warp speed - optimal coherence allows max warp, lower coherence reduces target warp
  const minWarp = 5;
  const targetWarp = isOptimal ? maxWarp : minWarp + (coherence / 100) * (maxWarp - minWarp);
  const warpAccel = isOptimal ? 0.2 : isStable ? 0.1 : 0.05;
  const warpDecel = gameState.upgrades.warpStabilizer ? 0.08 : 0.12;

  if (targetWarp > currentWarp) {
    currentWarp += (targetWarp - currentWarp) * warpAccel * dt * 60 * 0.016;
  } else {
    currentWarp -= (currentWarp - targetWarp) * warpDecel * dt * 60 * 0.016;
  }
  currentWarp = Math.max(5, Math.min(maxWarp, currentWarp));

  const baseSpeed = getSpeedAtWarp(currentWarp);
  const speed = baseSpeed * speedMultiplier;
  distance += speed / 60 * dt;
  
  // Track speed for efficiency calculation
  totalSpeed += speed;
  speedSamples++;
  
  totalWarpSpeed += currentWarp;
  warpSpeedSamples++;
  
  document.getElementById('corridor-display').classList.toggle('shake', coherence < 30);
  
  const totalDamage = gameState.shipDamage + missionDamage;
  if (structuralStress >= 100 || totalDamage >= 100) endGame(false);
  else if (distance >= targetDistance) endGame(true);
}

