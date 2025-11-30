// ============== MISSION MANAGEMENT ==============
function startMission() {
  if (!selectedContract) { alert('Select a contract first!'); return; }
  if (gameState.shipDamage > 90) {
    alert('Ship damage too high! Repair before accepting missions.');
    return;
  }
  
  initAudio();
  showScreen('game-screen');
  
  const rank = ranks[gameState.rank];
  baseMaxWarp = 7.0;
  maxWarp = getMaxWarp();
  targetDistance = selectedContract.distance;
  currentContractData = selectedContract;
  
  canvas = document.getElementById('corridor-canvas');
  ctx = canvas.getContext('2d');
  resizeCanvas();
  
  gameRunning = true;
  time = 0; realTime = 0; distance = 0;
  coherence = 100; structuralStress = 0; missionDamage = 0;
  previousCoherence = 100;
  coherenceChangeHistory = [];
  currentWarp = 5.0;
  currentEvent = null; eventTimer = 0; eventProgress = 0;
      eventTargetPhases = {};
      eventTargetFrequencies = {};
      unstableTime = 0; // Reset unstable time
      warpDroppedOut = false; // Reset warp dropout status
      lateFee = 0; // Reset late fee
      dropoutDistance = 0; // Reset dropout distance
      highCoherenceTime = 0; // Reset high coherence time
      emergencyResetUsed = 0; // Reset emergency reset usage counter
      pointPenalty = 0; // Reset point penalties
      totalWarpSpeed = 0; warpSpeedSamples = 0;
      totalSpeed = 0; speedSamples = 0;
  
  // Calculate total generators: base from rank + upgrades
  let totalGenerators = rank.generators;
  if (gameState.upgrades.warpBoost1) totalGenerators += 1;
  if (gameState.upgrades.warpBoost2) totalGenerators += 1;
  if (gameState.upgrades.warpBoost3) totalGenerators += 1;
  totalGenerators = Math.min(totalGenerators, generatorDefs.length); // Cap at available generators
  
  generators = [];
  for (let i = 0; i < totalGenerators; i++) {
    const def = generatorDefs[i];
    generators.push({ 
      ...def, 
      phase: def.baseIdealPhase || def.idealPhase, 
      targetPhase: def.baseIdealPhase || def.idealPhase,
      frequency: def.baseIdealFrequency || def.idealFrequency,
      targetFrequency: def.baseIdealFrequency || def.idealFrequency,
      idealPhase: def.baseIdealPhase || def.idealPhase, // Start with base ideal
      idealFrequency: def.baseIdealFrequency || def.idealFrequency, // Start with base ideal
      drift: def.baseDrift 
    });
  }
  
  createGeneratorUI();
  document.getElementById('corridor-display').classList.remove('shake');
  document.getElementById('event-banner').style.display = 'none';
  document.getElementById('game-over').style.display = 'none';
  document.getElementById('mission-complete').style.display = 'none';
  if (document.getElementById('warp-dropout')) {
    document.getElementById('warp-dropout').style.display = 'none';
  }
  
  document.getElementById('mission-title').textContent = `${currentContractData.name}`;
  document.getElementById('mission-distance-display').textContent = targetDistance.toFixed(1);
  document.getElementById('warp-max-val').textContent = maxWarp.toFixed(1);
  
  lastTime = performance.now();
  requestAnimationFrame(gameLoop);
}

function retryMission() {
  startMission();
}

function showWarpDropout() {
  // Calculate late fee (10% of base pay per dropout)
  lateFee += Math.floor(currentContractData.basePay * 0.1);
  
  // Apply point penalty for warp dropout (slows promotion progress)
  const dropoutPenalty = 25; // Points deducted per dropout
  pointPenalty += dropoutPenalty;
  
  // Show random tip
  const tips = [
    'Match the <strong style="color:#ffcc00">gold dashed line</strong> (ideal wave) with the <strong style="color:#fff">white line</strong> (actual wave)',
    'Adjust <strong>Phase</strong> sliders to match the <strong>→ target values</strong>',
    'Adjust <strong>Frequency</strong> to fine-tune wave shape',
    'Keep coherence above 50% to avoid stress - above 80% for optimal speed',
    'Stable but suboptimal (50-80%) = slower but safe',
    'Unstable (&lt;50%) = stress and speed penalty',
    'Watch for event banners and adjust sliders quickly when they appear',
    'Use the target indicators (→) to see where each generator should be',
    'Amplitude affects wave height - keep it close to ideal values',
    'Frequency alignment is just as important as phase alignment'
  ];
  const randomTip = tips[Math.floor(Math.random() * tips.length)];
  
  document.getElementById('late-fee-amount').textContent = lateFee;
  document.getElementById('warp-dropout-tip').innerHTML = randomTip;
  document.getElementById('warp-dropout').style.display = 'flex';
  playTone(80, 0.5, 'sawtooth', 0.2);
}

function resumeFromDropout() {
  document.getElementById('warp-dropout').style.display = 'none';
  // Reset unstable time and allow continuation
  unstableTime = 0;
  warpDroppedOut = false;
  isPaused = false;
  // Resume from where we dropped out
  distance = dropoutDistance;
  // Continue mission
}

// Make globally accessible
window.resumeFromDropout = resumeFromDropout;

function emergencyReset() {
  // Auto-stabilize all generators to ~75% coherence
  // Set generators to be within stability zone but not perfectly aligned
  generators.forEach((gen, i) => {
    const def = generatorDefs[gen.id];
    const baseIdealPhase = def?.baseIdealPhase ?? def?.idealPhase ?? 0;
    const baseIdealFreq = def?.baseIdealFrequency ?? def?.idealFrequency ?? 1.0;
    const idealAmp = def?.amplitude ?? (gen.id === 3 ? 0.25 : 0.75);
    
    // Vary offsets per generator to create a natural 75% coherence state
    // Phase: offset by ~0.25-0.35 radians (within 0.5 stability zone, targeting ~75%)
    const phaseOffset = 0.25 + (i * 0.1) % 0.1; // Slight variation per generator
    gen.targetPhase = ((baseIdealPhase + phaseOffset) % (Math.PI*2) + Math.PI*2) % (Math.PI*2);
    gen.phase = gen.targetPhase;
    
    // Frequency: offset by ~0.1-0.14 (within 0.2 stability zone)
    const freqOffset = 0.1 + (i * 0.02) % 0.04;
    gen.targetFrequency = Math.max(0.5, Math.min(3.0, baseIdealFreq + freqOffset));
    gen.frequency = gen.targetFrequency;
    
    // Amplitude: slight offset (within 0.15 stability zone)
    const ampOffset = 0.06 + (i * 0.02) % 0.04;
    gen.amplitude = Math.max(0.1, Math.min(1.2, idealAmp + ampOffset));
  });
  
  // Apply point penalty for using emergency reset (slows promotion progress)
  emergencyResetUsed++;
  const resetPenalty = 15; // Points deducted per use
  pointPenalty += resetPenalty;
  
  // Update UI to reflect changes
  createGeneratorUI();
  
  // Play sound feedback
  if (typeof playSoundEffect === 'function') {
    playSoundEffect(400, 0.2, 'sine', 0.1);
  } else if (typeof playTone === 'function') {
    playTone(400, 0.2, 'sine', 0.1);
  }
  
  // Show feedback message with penalty info
  document.getElementById('message-display').textContent = `Emergency stabilization engaged - waves stabilized to ~75% coherence (-${resetPenalty} points)`;
}

// Make globally accessible
window.emergencyReset = emergencyReset;

function endGame(success) {
  gameRunning = false;
  gameState.shipDamage = Math.min(100, gameState.shipDamage + missionDamage);
  
  if (!success) {
    playTone(100, 0.5, 'sawtooth', 0.2);
    saveGame();
    document.getElementById('game-over').style.display = 'flex';
    document.getElementById('final-distance').textContent = distance.toFixed(2) + ' LY';
    const m = Math.floor(realTime / 60000), s = Math.floor((realTime % 60000) / 1000);
    document.getElementById('final-time').textContent = `${m}m ${s}s`;
    document.getElementById('final-ship-damage').textContent = gameState.shipDamage.toFixed(0);
  } else completeMission();
}

function completeMission() {
  playTone(600, 0.3, 'sine', 0.15);
  
  const avgWarp = totalWarpSpeed / warpSpeedSamples;
  // Calculate efficiency as average speed / max possible speed
  const avgSpeed = speedSamples > 0 ? totalSpeed / speedSamples : 0;
  const maxPossibleSpeed = getSpeedAtWarp(maxWarp);
  const efficiency = speedSamples > 0 ? Math.max(0, Math.min(100, (avgSpeed / maxPossibleSpeed) * 100)) : 100;
  
  let grade = 'D', gradeClass = 'grade-D';
  if (efficiency >= 90) { grade = 'S'; gradeClass = 'grade-S'; }
  else if (efficiency >= 75) { grade = 'A'; gradeClass = 'grade-A'; }
  else if (efficiency >= 60) { grade = 'B'; gradeClass = 'grade-B'; }
  else if (efficiency >= 45) { grade = 'C'; gradeClass = 'grade-C'; }
  
  const payment = Math.floor(currentContractData.basePay * (efficiency / 100)) - lateFee;
  const basePoints = Math.floor(50 * (efficiency / 100) * currentContractData.payMult);
  const points = Math.max(0, basePoints - pointPenalty); // Apply point penalties
  
  gameState.credits += Math.max(0, payment); // Don't go negative
  gameState.points += points;
  gameState.missionsCompleted++;
  gameState.totalEfficiency += efficiency;
  
  const oldRank = gameState.rank;
  while (gameState.rank < ranks.length - 1 && gameState.points >= ranks[gameState.rank + 1].pointsNeeded) gameState.rank++;
  const promoted = gameState.rank > oldRank;
  
  saveGame();
  
  document.getElementById('report-distance').textContent = distance.toFixed(2);
  const m = Math.floor(realTime / 60000), s = Math.floor((realTime % 60000) / 1000);
  document.getElementById('report-time').textContent = `${m}:${s.toString().padStart(2, '0')}`;
  document.getElementById('report-warp').textContent = avgWarp.toFixed(1);
  document.getElementById('report-damage').textContent = gameState.shipDamage.toFixed(0);
  document.getElementById('report-grade').textContent = grade;
  document.getElementById('report-grade').className = 'grade-value ' + gradeClass;
  document.getElementById('report-reward').textContent = '+' + payment + ' ¢';
  // Show points with penalty breakdown if applicable
  if (pointPenalty > 0) {
    document.getElementById('report-points').textContent = `+${points} (${basePoints} - ${pointPenalty} penalty)`;
  } else {
    document.getElementById('report-points').textContent = '+' + points;
  }
  
  const promoBox = document.getElementById('promotion-box');
  if (promoted) {
    const newRank = ranks[gameState.rank];
    promoBox.innerHTML = `<div class="promotion-notice"><h2>★ PROMOTED ★</h2><div style="font-size:16px;color:#ffcc00;">${newRank.name}</div><div style="font-size:11px;color:#aab;margin-top:8px;">${newRank.generators} generators available</div></div>`;
  } else promoBox.innerHTML = '';
  
  document.getElementById('mission-complete').style.display = 'flex';
}

