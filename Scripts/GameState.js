// ============== GAME STATE ==============
const gameState = {
  credits: 500,
  rank: 0,
  points: 0,
  missionsCompleted: 0,
  shipDamage: 0, // Persistent damage
  totalEfficiency: 0,
  upgrades: {}
};

const ranks = [
  { name: "Junior Technician", pointsNeeded: 0, generators: 2, basePay: 200 },
  { name: "Technician", pointsNeeded: 100, generators: 2, basePay: 250 },
  { name: "Senior Technician", pointsNeeded: 250, generators: 3, basePay: 350 },
  { name: "Junior Engineer", pointsNeeded: 450, generators: 3, basePay: 500 },
  { name: "Engineer", pointsNeeded: 700, generators: 4, basePay: 700 },
  { name: "Senior Engineer", pointsNeeded: 1000, generators: 4, basePay: 900 },
  { name: "Chief Engineer", pointsNeeded: 1400, generators: 4, basePay: 1200 }
];

const contractTypes = [
  { id: 'local', name: 'Local Run', desc: 'Short haul, low risk', minDist: 8, maxDist: 12, payMult: 0.8, minRank: 0 },
  { id: 'standard', name: 'Standard Haul', desc: 'Routine transport mission', minDist: 12, maxDist: 18, payMult: 1.0, minRank: 0 },
  { id: 'deep', name: 'Deep Space', desc: 'Extended journey, higher pay', minDist: 20, maxDist: 30, payMult: 1.4, minRank: 2 },
  { id: 'express', name: 'Priority Express', desc: 'Speed bonus! Time-critical cargo', minDist: 10, maxDist: 15, payMult: 1.2, minRank: 1, timeBonus: true },
  { id: 'frontier', name: 'Frontier Expedition', desc: 'Maximum distance, maximum pay', minDist: 35, maxDist: 50, payMult: 2.0, minRank: 4 },
  { id: 'hazard', name: 'Hazard Zone', desc: 'Unstable region - high event rate', minDist: 15, maxDist: 22, payMult: 1.8, minRank: 3, hazard: true }
];

const upgrades = [
  { id: 'warpBoost1', name: 'Warp Boost I', desc: 'Max Warp +1.0, +1 Generator', cost: 400, warpBoost: 1.0 },
  { id: 'warpBoost2', name: 'Warp Boost II', desc: 'Max Warp +1.0, +1 Generator (requires Boost I)', cost: 800, warpBoost: 1.0, requires: 'warpBoost1' },
  { id: 'warpBoost3', name: 'Warp Boost III', desc: 'Max Warp +0.5, +1 Generator (requires Boost II)', cost: 1200, warpBoost: 0.5, requires: 'warpBoost2' },
  { id: 'driftIndicator', name: 'Drift Monitor', desc: 'Shows drift rate per generator', cost: 250 },
  { id: 'autoCorrect', name: 'Phase Assist', desc: '+50% auto-correction speed', cost: 900 },
  { id: 'dampenerBoost', name: 'Enhanced Dampener', desc: 'Dampener 50% more effective', cost: 700 },
  { id: 'warpStabilizer', name: 'Warp Stabilizer', desc: 'Slower warp decay when drifting', cost: 600 },
  { id: 'coherenceBoost', name: 'Field Amplifier', desc: '+10% coherence calculation', cost: 850 },
  { id: 'reinforcedHull', name: 'Reinforced Hull', desc: '-25% damage accumulation rate', cost: 500 }
];

let selectedContract = null;
const settings = { 
  audio: true, 
  showWaves: true,
  musicVolume: 0.7,
  soundVolume: 1.0
};

