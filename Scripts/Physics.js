// ============== WARP PHYSICS - CALIBRATED FOR ~3 MIN AVG ==============
function getSpeedAtWarp(warp) {
  // Calibrated so 15 LY at avg warp 7-8 = ~3 minutes
  const base = 2.5; // LY/min at warp 5
  const linear = (warp - 5) * 0.8;
  const exponential = warp > 7 ? Math.pow(warp - 7, 2.8) * 1.2 : 0;
  return base + linear + exponential;
}

function getTargetWarp(coh) {
  const minWarp = 5;
  const warpRange = maxWarp - minWarp;
  return minWarp + (coh / 100) * warpRange;
}

function getMaxWarp() {
  let max = baseMaxWarp;
  if (gameState.upgrades.warpBoost1) max += 1.0;
  if (gameState.upgrades.warpBoost2) max += 1.0;
  if (gameState.upgrades.warpBoost3) max += 0.5;
  return Math.min(9.9, max);
}

function getSuperposedWave(x, t) {
  let sum = 0;
  generators.forEach(gen => {
    const amp = gen.id === 3 && gameState.upgrades.dampenerBoost ? gen.amplitude * 1.5 : gen.amplitude;
    sum += amp * Math.sin(gen.frequency * x * 0.05 + gen.phase + t * 0.02);
  });
  return sum / 2;
}

function getIdealWave(x, t) {
  // Calculate what the wave SHOULD look like using BASE ideal values (doesn't change until events)
  // Use baseIdealPhase and baseIdealFrequency from generator definitions
  let sum = 0;
  generators.forEach(gen => {
    const def = generatorDefs[gen.id];
    const baseIdealPhase = def?.baseIdealPhase ?? def?.idealPhase ?? 0;
    const baseIdealFreq = def?.baseIdealFrequency ?? def?.idealFrequency ?? 1.0;
    const amp = gen.id === 3 && gameState.upgrades.dampenerBoost ? gen.amplitude * 1.5 : gen.amplitude;
    sum += amp * Math.sin(baseIdealFreq * x * 0.05 + baseIdealPhase + t * 0.02);
  });
  return sum / 2;
}

function calculateCoherence() {
  // Stability zones - if all generators are within these, player gets stable (50-80%) coherence
  const STABILITY_ZONE_PHASE = 0.5; // ±0.5 radians from ideal
  const STABILITY_ZONE_FREQ = 0.2; // ±0.2 from ideal frequency
  const STABILITY_ZONE_AMP = 0.15; // ±0.15 from ideal amplitude
  
  let allInStabilityZone = true;
  let dev = 0;
  
  generators.forEach(gen => {
    let pd = Math.abs(gen.phase - gen.idealPhase);
    pd = Math.min(pd, 2*Math.PI - pd);
    const freqDev = Math.abs(gen.frequency - gen.idealFrequency);
    // Get ideal amplitude from generator definition (default starting value)
    const idealAmp = generatorDefs[gen.id]?.amplitude || (gen.id === 3 ? 0.25 : 0.75);
    const ampDev = Math.abs(gen.amplitude - idealAmp);
    
    // Check if this generator is in stability zone
    const inPhaseZone = pd <= STABILITY_ZONE_PHASE;
    const inFreqZone = freqDev <= STABILITY_ZONE_FREQ;
    const inAmpZone = ampDev <= STABILITY_ZONE_AMP;
    
    if (!(inPhaseZone && inFreqZone && inAmpZone)) {
      allInStabilityZone = false;
    }
    
    // Calculate deviation (for optimal coherence calculation)
    dev += pd * (gen.id === 3 ? 0.5 : 1);
    dev += freqDev * (gen.id === 3 ? 0.3 : 0.8);
    dev += ampDev * 0.5; // Amplitude deviation also matters
  });
  
  let maxAmp = 0;
  for (let x = 0; x < 100; x++) maxAmp = Math.max(maxAmp, Math.abs(getSuperposedWave(x, time)));
  const ampPen = Math.max(0, (maxAmp - 1.2) * 25);
  
  let coh;
  if (allInStabilityZone) {
    // In stability zone - guaranteed stable but suboptimal (50-80%)
    // Calculate how close to ideal within the zone
    const zoneDev = dev; // Deviation within zones
    const maxZoneDev = generators.length * (STABILITY_ZONE_PHASE + STABILITY_ZONE_FREQ * 0.8 + STABILITY_ZONE_AMP * 0.5);
    const zoneProgress = Math.min(1, zoneDev / maxZoneDev);
    coh = 50 + (30 * (1 - zoneProgress)); // 50-80% range
    coh = Math.max(50, Math.min(80, coh - ampPen * 0.3)); // Still apply some amplitude penalty
  } else {
    // Outside stability zone - normal calculation
    coh = Math.max(0, Math.min(100, 100 - dev * 12 - ampPen));
  }
  
  if (gameState.upgrades.coherenceBoost) coh = Math.min(100, coh * 1.1);
  return coh;
}

