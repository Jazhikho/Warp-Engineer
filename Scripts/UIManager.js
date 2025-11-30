// ============== UI MANAGEMENT ==============
function createGeneratorUI() {
  const container = document.getElementById('generators');
  container.innerHTML = '';
  generators.forEach((gen, i) => {
    const card = document.createElement('div');
    card.className = 'generator-card';
    card.id = `gen-card-${i}`;
    card.innerHTML = `
      <div class="gen-header">
        <div><span class="gen-title" style="color:${gen.color}">${gen.icon} ${gen.name}</span><div class="gen-desc">${gen.desc}</div></div>
        <span class="gen-status locked" id="gen-status-${i}">LOCKED</span>
      </div>
      <div class="control-row">
        <span class="control-label">Phase φ</span>
        <input type="range" class="control-slider" id="phase-${i}" min="0" max="6.28" step="0.01" value="${gen.targetPhase}">
        <span class="control-value" id="phase-val-${i}">${gen.phase.toFixed(2)}</span>
        <span class="target-indicator" id="target-${i}">→${gen.idealPhase.toFixed(2)}</span>
        ${gameState.upgrades.driftIndicator ? `<span class="drift-indicator" id="drift-${i}">⇄0</span>` : ''}
      </div>
      <div class="control-input-group">
        <input type="number" class="control-input" id="phase-input-${i}" min="0" max="6.28" step="0.01" value="${gen.targetPhase.toFixed(2)}" placeholder="0.00">
        <div class="control-btn-group">
          <button class="control-btn" id="phase-dec-gross-${i}" title="Gross decrease">−−</button>
          <button class="control-btn fine" id="phase-dec-fine-${i}" title="Fine decrease">−</button>
          <button class="control-btn fine" id="phase-inc-fine-${i}" title="Fine increase">+</button>
          <button class="control-btn" id="phase-inc-gross-${i}" title="Gross increase">++</button>
        </div>
      </div>
      <div class="control-row">
        <span class="control-label">Amp</span>
        <input type="range" class="control-slider" id="amp-${i}" min="0.1" max="1.2" step="0.01" value="${gen.amplitude}">
        <span class="control-value" id="amp-val-${i}">${gen.amplitude.toFixed(2)}</span>
      </div>
      <div class="control-input-group">
        <input type="number" class="control-input" id="amp-input-${i}" min="0.1" max="1.2" step="0.01" value="${gen.amplitude.toFixed(2)}" placeholder="0.00">
        <div class="control-btn-group">
          <button class="control-btn" id="amp-dec-gross-${i}" title="Gross decrease">−−</button>
          <button class="control-btn fine" id="amp-dec-fine-${i}" title="Fine decrease">−</button>
          <button class="control-btn fine" id="amp-inc-fine-${i}" title="Fine increase">+</button>
          <button class="control-btn" id="amp-inc-gross-${i}" title="Gross increase">++</button>
        </div>
      </div>
      <div class="control-row">
        <span class="control-label">Freq</span>
        <input type="range" class="control-slider" id="freq-${i}" min="0.5" max="3.0" step="0.01" value="${gen.targetFrequency || gen.frequency}">
        <span class="control-value" id="freq-val-${i}">${gen.frequency.toFixed(2)}</span>
        <span class="target-indicator" id="target-freq-${i}">→${gen.idealFrequency.toFixed(2)}</span>
      </div>
      <div class="control-input-group">
        <input type="number" class="control-input" id="freq-input-${i}" min="0.5" max="3.0" step="0.01" value="${(gen.targetFrequency || gen.frequency).toFixed(2)}" placeholder="1.00">
        <div class="control-btn-group">
          <button class="control-btn" id="freq-dec-gross-${i}" title="Gross decrease">−−</button>
          <button class="control-btn fine" id="freq-dec-fine-${i}" title="Fine decrease">−</button>
          <button class="control-btn fine" id="freq-inc-fine-${i}" title="Fine increase">+</button>
          <button class="control-btn" id="freq-inc-gross-${i}" title="Gross increase">++</button>
        </div>
      </div>
    `;
    container.appendChild(card);
    
    // Phase slider
    document.getElementById(`phase-${i}`).addEventListener('input', e => {
      const val = parseFloat(e.target.value);
      gen.targetPhase = val;
      document.getElementById(`phase-input-${i}`).value = val.toFixed(2);
      playTone(200+gen.id*100, 0.05, 'sine', 0.05);
    });
    
    // Phase input field
    const phaseInput = document.getElementById(`phase-input-${i}`);
    phaseInput.addEventListener('change', e => {
      const val = Math.max(0, Math.min(6.28, parseFloat(e.target.value) || 0));
      gen.targetPhase = val;
      document.getElementById(`phase-${i}`).value = val;
      phaseInput.value = val.toFixed(2);
      playTone(200+gen.id*100, 0.05, 'sine', 0.05);
    });
    phaseInput.addEventListener('keypress', e => {
      if (e.key === 'Enter') {
        e.target.blur();
        phaseInput.dispatchEvent(new Event('change'));
      }
    });
    
    // Phase increment buttons
    document.getElementById(`phase-inc-fine-${i}`).addEventListener('click', () => {
      gen.targetPhase = Math.min(6.28, gen.targetPhase + 0.05);
      document.getElementById(`phase-${i}`).value = gen.targetPhase;
      document.getElementById(`phase-input-${i}`).value = gen.targetPhase.toFixed(2);
      playTone(200+gen.id*100, 0.03, 'sine', 0.03);
    });
    document.getElementById(`phase-dec-fine-${i}`).addEventListener('click', () => {
      gen.targetPhase = Math.max(0, gen.targetPhase - 0.05);
      document.getElementById(`phase-${i}`).value = gen.targetPhase;
      document.getElementById(`phase-input-${i}`).value = gen.targetPhase.toFixed(2);
      playTone(200+gen.id*100, 0.03, 'sine', 0.03);
    });
    document.getElementById(`phase-inc-gross-${i}`).addEventListener('click', () => {
      gen.targetPhase = Math.min(6.28, gen.targetPhase + 0.5);
      document.getElementById(`phase-${i}`).value = gen.targetPhase;
      document.getElementById(`phase-input-${i}`).value = gen.targetPhase.toFixed(2);
      playTone(200+gen.id*100, 0.05, 'sine', 0.05);
    });
    document.getElementById(`phase-dec-gross-${i}`).addEventListener('click', () => {
      gen.targetPhase = Math.max(0, gen.targetPhase - 0.5);
      document.getElementById(`phase-${i}`).value = gen.targetPhase;
      document.getElementById(`phase-input-${i}`).value = gen.targetPhase.toFixed(2);
      playTone(200+gen.id*100, 0.05, 'sine', 0.05);
    });
    
    // Amplitude slider
    document.getElementById(`amp-${i}`).addEventListener('input', e => {
      const val = parseFloat(e.target.value);
      gen.amplitude = val;
      document.getElementById(`amp-input-${i}`).value = val.toFixed(2);
    });
    
    // Amplitude input field
    const ampInput = document.getElementById(`amp-input-${i}`);
    ampInput.addEventListener('change', e => {
      const val = Math.max(0.1, Math.min(1.2, parseFloat(e.target.value) || 0.1));
      gen.amplitude = val;
      document.getElementById(`amp-${i}`).value = val;
      ampInput.value = val.toFixed(2);
    });
    ampInput.addEventListener('keypress', e => {
      if (e.key === 'Enter') {
        e.target.blur();
        ampInput.dispatchEvent(new Event('change'));
      }
    });
    
    // Amplitude increment buttons
    document.getElementById(`amp-inc-fine-${i}`).addEventListener('click', () => {
      gen.amplitude = Math.min(1.2, gen.amplitude + 0.05);
      document.getElementById(`amp-${i}`).value = gen.amplitude;
      document.getElementById(`amp-input-${i}`).value = gen.amplitude.toFixed(2);
    });
    document.getElementById(`amp-dec-fine-${i}`).addEventListener('click', () => {
      gen.amplitude = Math.max(0.1, gen.amplitude - 0.05);
      document.getElementById(`amp-${i}`).value = gen.amplitude;
      document.getElementById(`amp-input-${i}`).value = gen.amplitude.toFixed(2);
    });
    document.getElementById(`amp-inc-gross-${i}`).addEventListener('click', () => {
      gen.amplitude = Math.min(1.2, gen.amplitude + 0.2);
      document.getElementById(`amp-${i}`).value = gen.amplitude;
      document.getElementById(`amp-input-${i}`).value = gen.amplitude.toFixed(2);
    });
    document.getElementById(`amp-dec-gross-${i}`).addEventListener('click', () => {
      gen.amplitude = Math.max(0.1, gen.amplitude - 0.2);
      document.getElementById(`amp-${i}`).value = gen.amplitude;
      document.getElementById(`amp-input-${i}`).value = gen.amplitude.toFixed(2);
    });
    
    // Frequency slider
    document.getElementById(`freq-${i}`).addEventListener('input', e => {
      const val = parseFloat(e.target.value);
      gen.targetFrequency = val;
      document.getElementById(`freq-input-${i}`).value = val.toFixed(2);
      playTone(300+gen.id*50, 0.05, 'sine', 0.05);
    });
    
    // Frequency input field
    const freqInput = document.getElementById(`freq-input-${i}`);
    freqInput.addEventListener('change', e => {
      const val = Math.max(0.5, Math.min(3.0, parseFloat(e.target.value) || gen.frequency));
      gen.targetFrequency = val;
      document.getElementById(`freq-${i}`).value = val;
      freqInput.value = val.toFixed(2);
      playTone(300+gen.id*50, 0.05, 'sine', 0.05);
    });
    freqInput.addEventListener('keypress', e => {
      if (e.key === 'Enter') {
        e.target.blur();
        freqInput.dispatchEvent(new Event('change'));
      }
    });
    
    // Frequency increment buttons
    document.getElementById(`freq-inc-fine-${i}`).addEventListener('click', () => {
      gen.targetFrequency = Math.min(3.0, gen.targetFrequency + 0.05);
      document.getElementById(`freq-${i}`).value = gen.targetFrequency;
      document.getElementById(`freq-input-${i}`).value = gen.targetFrequency.toFixed(2);
      playTone(300+gen.id*50, 0.03, 'sine', 0.03);
    });
    document.getElementById(`freq-dec-fine-${i}`).addEventListener('click', () => {
      gen.targetFrequency = Math.max(0.5, gen.targetFrequency - 0.05);
      document.getElementById(`freq-${i}`).value = gen.targetFrequency;
      document.getElementById(`freq-input-${i}`).value = gen.targetFrequency.toFixed(2);
      playTone(300+gen.id*50, 0.03, 'sine', 0.03);
    });
    document.getElementById(`freq-inc-gross-${i}`).addEventListener('click', () => {
      gen.targetFrequency = Math.min(3.0, gen.targetFrequency + 0.2);
      document.getElementById(`freq-${i}`).value = gen.targetFrequency;
      document.getElementById(`freq-input-${i}`).value = gen.targetFrequency.toFixed(2);
      playTone(300+gen.id*50, 0.05, 'sine', 0.05);
    });
    document.getElementById(`freq-dec-gross-${i}`).addEventListener('click', () => {
      gen.targetFrequency = Math.max(0.5, gen.targetFrequency - 0.2);
      document.getElementById(`freq-${i}`).value = gen.targetFrequency;
      document.getElementById(`freq-input-${i}`).value = gen.targetFrequency.toFixed(2);
      playTone(300+gen.id*50, 0.05, 'sine', 0.05);
    });
  });
}

function updateUI() {
  document.getElementById('warp-factor-display').textContent = currentWarp.toFixed(1);
  document.getElementById('warp-factor-display').style.color = currentWarp > maxWarp - 0.5 ? '#ffcc00' : '#00ffcc';
  
  const progress = Math.min(100, (distance / targetDistance) * 100);
  document.getElementById('distance-progress').textContent = progress.toFixed(0) + '%';
  document.getElementById('mission-progress-bar').style.width = progress + '%';
  document.getElementById('distance-traveled').textContent = distance.toFixed(2);
  
  const speed = getSpeedAtWarp(currentWarp);
  document.getElementById('speed-display').textContent = speed.toFixed(1);
  
  const remaining = targetDistance - distance;
  const etaSec = remaining / speed * 60;
  const etaMin = Math.floor(etaSec / 60);
  const etaS = Math.floor(etaSec % 60);
  document.getElementById('eta-display').textContent = remaining > 0 ? `${etaMin}:${etaS.toString().padStart(2,'0')}` : '0:00';
  
  const mins = Math.floor(realTime / 60000);
  const secs = Math.floor((realTime % 60000) / 1000);
  document.getElementById('mission-time').textContent = `${mins}:${secs.toString().padStart(2,'0')}`;
  
  document.getElementById('coherence-val').textContent = coherence.toFixed(0) + '%';
  document.getElementById('coherence-val').className = 'status-value ' + (coherence < 30 ? 'critical' : coherence < 60 ? 'warning' : 'good');
  document.getElementById('coherence-bar').style.width = coherence + '%';
  
  document.getElementById('hull-stress').textContent = structuralStress.toFixed(0) + '%';
  document.getElementById('hull-stress').className = 'status-value ' + (structuralStress > 70 ? 'critical' : structuralStress > 40 ? 'warning' : 'good');
  document.getElementById('structural-bar').style.width = structuralStress + '%';
  
  const totalDamage = gameState.shipDamage + missionDamage;
  document.getElementById('ship-damage-display').textContent = totalDamage.toFixed(0) + '%';
  document.getElementById('ship-damage-display').className = 'status-value ' + (totalDamage > 70 ? 'critical' : totalDamage > 40 ? 'warning' : 'good');
  
  // Calculate efficiency as average speed / max possible speed
  const avgSpeed = speedSamples > 0 ? totalSpeed / speedSamples : 0;
  const maxPossibleSpeed = getSpeedAtWarp(maxWarp); // Speed at max warp with full multiplier
  const eff = speedSamples > 0 ? Math.max(0, Math.min(100, (avgSpeed / maxPossibleSpeed) * 100)) : 100;
  document.getElementById('efficiency').textContent = eff.toFixed(0) + '%';
  document.getElementById('efficiency').className = 'status-value ' + (eff > 80 ? 'good' : eff > 50 ? 'warning' : 'critical');
  
  generators.forEach((gen, i) => {
    document.getElementById(`phase-val-${i}`).textContent = gen.phase.toFixed(2);
    document.getElementById(`amp-val-${i}`).textContent = gen.amplitude.toFixed(2);
    document.getElementById(`freq-val-${i}`).textContent = gen.frequency.toFixed(2);
    document.getElementById(`target-${i}`).textContent = `→${gen.idealPhase.toFixed(2)}`;
    if (document.getElementById(`target-freq-${i}`)) {
      document.getElementById(`target-freq-${i}`).textContent = `→${gen.idealFrequency.toFixed(2)}`;
    }
    
    // Update slider and input to match targetPhase
    const phaseSlider = document.getElementById(`phase-${i}`);
    const phaseInput = document.getElementById(`phase-input-${i}`);
    if (phaseSlider && parseFloat(phaseSlider.value) !== gen.targetPhase) {
      phaseSlider.value = gen.targetPhase;
    }
    if (phaseInput && document.activeElement !== phaseInput) {
      phaseInput.value = gen.targetPhase.toFixed(2);
    }
    
    // Update amplitude slider and input
    const ampSlider = document.getElementById(`amp-${i}`);
    const ampInput = document.getElementById(`amp-input-${i}`);
    if (ampSlider && parseFloat(ampSlider.value) !== gen.amplitude) {
      ampSlider.value = gen.amplitude;
    }
    if (ampInput && document.activeElement !== ampInput) {
      ampInput.value = gen.amplitude.toFixed(2);
    }
    
    // Update frequency slider and input
    const freqSlider = document.getElementById(`freq-${i}`);
    const freqInput = document.getElementById(`freq-input-${i}`);
    if (freqSlider && parseFloat(freqSlider.value) !== gen.targetFrequency) {
      freqSlider.value = gen.targetFrequency;
    }
    if (freqInput && document.activeElement !== freqInput) {
      freqInput.value = gen.targetFrequency.toFixed(2);
    }
    
    if (gameState.upgrades.driftIndicator) {
      document.getElementById(`drift-${i}`).textContent = `⇄${gen.drift >= 0 ? '+' : ''}${(gen.drift*100).toFixed(1)}`;
    }
    
    let pd = Math.abs(gen.phase - gen.idealPhase);
    pd = Math.min(pd, 2*Math.PI - pd);
    const card = document.getElementById(`gen-card-${i}`);
    const status = document.getElementById(`gen-status-${i}`);
    if (pd > 0.8) { card.classList.add('desynced'); status.textContent = 'DRIFTING'; status.className = 'gen-status drifting'; }
    else if (pd > 0.3) { card.classList.remove('desynced'); status.textContent = 'UNSTABLE'; status.className = 'gen-status unstable'; }
    else { card.classList.remove('desynced'); status.textContent = 'LOCKED'; status.className = 'gen-status locked'; }
  });
}

function resizeTutorialCanvas() {
  const wrap = document.getElementById('tutorial-canvas-wrap');
  tutorialCanvas.width = wrap.offsetWidth * devicePixelRatio;
  tutorialCanvas.height = wrap.offsetHeight * devicePixelRatio;
  tutorialCtx.scale(devicePixelRatio, devicePixelRatio);
}

