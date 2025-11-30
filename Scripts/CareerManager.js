// ============== CAREER ==============
function updateCareerUI() {
  const rank = ranks[gameState.rank];
  const nextRank = ranks[Math.min(gameState.rank + 1, ranks.length - 1)];
  
  document.getElementById('career-rank').textContent = rank.name;
  document.getElementById('missions-completed').textContent = gameState.missionsCompleted;
  document.getElementById('max-warp-display').textContent = getMaxWarp().toFixed(1);
  document.getElementById('total-credits').textContent = gameState.credits + ' ¢';
  document.getElementById('active-generators').textContent = rank.generators;
  
  const avgEff = gameState.missionsCompleted > 0 ? (gameState.totalEfficiency / gameState.missionsCompleted).toFixed(0) + '%' : '--';
  document.getElementById('avg-efficiency').textContent = avgEff;
  
  document.getElementById('career-points').textContent = gameState.points;
  document.getElementById('career-next').textContent = nextRank.pointsNeeded;
  
  const progress = gameState.rank === ranks.length - 1 ? 100 : 
    ((gameState.points - rank.pointsNeeded) / (nextRank.pointsNeeded - rank.pointsNeeded)) * 100;
  document.getElementById('career-progress').style.width = Math.max(0, Math.min(100, progress)) + '%';
  
  // Ship damage display
  document.getElementById('career-damage-bar').style.width = gameState.shipDamage + '%';
  document.getElementById('career-damage-text').textContent = gameState.shipDamage.toFixed(0) + '%';
  
  let warningText = 'Ship in excellent condition';
  if (gameState.shipDamage > 80) warningText = '⚠ CRITICAL DAMAGE - Repair immediately!';
  else if (gameState.shipDamage > 60) warningText = '⚠ SEVERE DAMAGE - High failure risk';
  else if (gameState.shipDamage > 40) warningText = 'MODERATE DAMAGE - Repair recommended';
  else if (gameState.shipDamage > 20) warningText = 'Minor damage detected';
  document.getElementById('damage-warning-text').textContent = warningText;
  
  const repairCost = Math.ceil(gameState.shipDamage * 5);
  document.getElementById('repair-cost').textContent = repairCost;
  const repairBtn = document.getElementById('repair-btn');
  repairBtn.disabled = gameState.shipDamage < 1 || gameState.credits < repairCost;
  
  const upgradesList = document.getElementById('upgrades-list');
  upgradesList.innerHTML = '';
  upgrades.forEach(upgrade => {
    const owned = gameState.upgrades[upgrade.id];
    const canAfford = gameState.credits >= upgrade.cost;
    const meetsReq = !upgrade.requires || gameState.upgrades[upgrade.requires];
    const div = document.createElement('div');
    div.className = 'upgrade-item' + (owned ? ' owned' : '');
    div.innerHTML = `
      <div class="upgrade-info">
        <div class="upgrade-name">${upgrade.name}</div>
        <div class="upgrade-desc">${upgrade.desc}${!meetsReq ? ' (Requires: ' + upgrades.find(u => u.id === upgrade.requires).name + ')' : ''}</div>
      </div>
      ${owned ? '<span class="owned-badge">OWNED</span>' : 
        `<button class="upgrade-btn" ${!canAfford || !meetsReq ? 'disabled' : ''} onclick="buyUpgrade('${upgrade.id}')">${upgrade.cost} ¢</button>`}
    `;
    upgradesList.appendChild(div);
  });
}

function updateContractsUI() {
  const rank = ranks[gameState.rank];
  const grid = document.getElementById('contracts-grid');
  grid.innerHTML = '';
  selectedContract = null;
  
  contractTypes.forEach(ct => {
    const locked = gameState.rank < ct.minRank;
    const dist = locked ? '?' : (ct.minDist + Math.floor(Math.random() * (ct.maxDist - ct.minDist + 1)));
    const basePay = locked ? '?' : Math.floor(rank.basePay * ct.payMult);
    
    const card = document.createElement('div');
    card.className = 'contract-card' + (locked ? ' locked' : '');
    card.innerHTML = `
      <div class="contract-name">${ct.name}</div>
      <div class="contract-desc">${ct.desc}</div>
      <div class="contract-stats">
        <div class="contract-stat">
          <div class="contract-stat-label">Distance</div>
          <div class="contract-stat-value">${locked ? '???' : dist + ' LY'}</div>
        </div>
        <div class="contract-stat">
          <div class="contract-stat-label">Base Pay</div>
          <div class="contract-stat-value">${locked ? '???' : basePay + ' ¢'}</div>
        </div>
        <div class="contract-stat">
          <div class="contract-stat-label">Est. Time</div>
          <div class="contract-stat-value">${locked ? '???' : '~' + Math.ceil(dist / 5) + ' min'}</div>
        </div>
      </div>
      ${locked ? `<div class="contract-warning">Requires: ${ranks[ct.minRank].name}</div>` : ''}
      ${ct.timeBonus ? '<div class="contract-bonus">★ Speed bonus for fast completion!</div>' : ''}
      ${ct.hazard ? '<div class="contract-warning">⚠ High anomaly frequency</div>' : ''}
    `;
    
    if (!locked) {
      card.onclick = () => {
        document.querySelectorAll('.contract-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        selectedContract = { ...ct, distance: dist, basePay: basePay };
        playTone(300, 0.05);
      };
    }
    grid.appendChild(card);
  });
}

function repairShip() {
  const cost = Math.ceil(gameState.shipDamage * 5);
  if (gameState.credits >= cost && gameState.shipDamage > 0) {
    gameState.credits -= cost;
    gameState.shipDamage = 0;
    playTone(500, 0.2);
    updateCareerUI();
    saveGame();
  }
}

function buyUpgrade(id) {
  const upgrade = upgrades.find(u => u.id === id);
  if (!upgrade || gameState.upgrades[id] || gameState.credits < upgrade.cost) return;
  if (upgrade.requires && !gameState.upgrades[upgrade.requires]) return;
  
  gameState.credits -= upgrade.cost;
  gameState.upgrades[id] = true;
  playTone(600, 0.1);
  updateCareerUI();
  saveGame();
}

function saveGame() {
  localStorage.setItem('warpCorridorSave', JSON.stringify(gameState));
}

function loadGame() {
  const saved = localStorage.getItem('warpCorridorSave');
  if (saved) Object.assign(gameState, JSON.parse(saved));
}

