// ============== MISSION STATE ==============
let gameRunning = false;
let time = 0, realTime = 0, distance = 0, targetDistance = 15;
let coherence = 100, structuralStress = 0, missionDamage = 0;
let currentWarp = 5.0, maxWarp = 7.0, baseMaxWarp = 7.0;
let currentEvent = null, eventTimer = 0, eventProgress = 0; // Track gradual event progression
let totalWarpSpeed = 0, warpSpeedSamples = 0;
let totalSpeed = 0, speedSamples = 0; // Track actual speed for efficiency calculation
let currentContractData = null;
let eventTargetPhases = {}; // Store target phases that events are moving toward
let eventTargetFrequencies = {}; // Store target frequencies that events are moving toward
let unstableTime = 0; // Track time spent in unstable state
let warpDroppedOut = false; // Track if warp was dropped
let lateFee = 0; // Late fee for dropping out of warp
let dropoutDistance = 0; // Distance when warp dropped
let highCoherenceTime = 0; // Track time spent at 90%+ coherence (for event triggering)
let emergencyResetUsed = 0; // Track how many times emergency reset was used (for point penalty)
let pointPenalty = 0; // Track total point penalties (emergency reset + warp dropout)

let canvas, ctx, lastTime = 0, messageTimer = 0;

// Track coherence changes for rapid stability change detection
let previousCoherence = 100;
let coherenceChangeHistory = []; // Store recent coherence changes
const coherenceChangeWindow = 10; // Number of samples to track

const messages = ["Field harmonics nominal", "Watch drift indicators", "Match phases to targets", "Subspace stable", "Maintain coherence"];

