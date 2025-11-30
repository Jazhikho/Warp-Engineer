// ============== RENDERING ==============
function resizeCanvas() {
  canvas.width = canvas.offsetWidth * devicePixelRatio;
  canvas.height = canvas.offsetHeight * devicePixelRatio;
  ctx.scale(devicePixelRatio, devicePixelRatio);
}

function draw() {
  const w = canvas.offsetWidth, h = canvas.offsetHeight;
  ctx.fillStyle = '#050510';
  ctx.fillRect(0, 0, w, h);
  
  const corridorTop = h * 0.2, corridorBot = h * 0.8, corridorCtr = h * 0.5;
  
  ctx.strokeStyle = 'rgba(0,100,150,0.12)';
  ctx.lineWidth = 1;
  for (let row = 0; row < 15; row++) {
    ctx.beginPath();
    const baseY = h * 0.1 + row * h * 0.06;
    for (let x = 0; x < w; x += 4) {
      const warp = getSuperposedWave(x, time) * 12;
      const d = Math.abs(baseY - corridorCtr) / (h * 0.4);
      ctx.lineTo(x, baseY + warp * (1 - d));
    }
    ctx.stroke();
  }
  for (let i = 0; i < 20; i++) {
    const baseX = (i * w / 10 + time * 2.5) % (w * 1.3) - w * 0.15;
    ctx.beginPath();
    for (let y = 0; y < h; y += 6) {
      const warp = getSuperposedWave(baseX, time) * 6;
      ctx.lineTo(baseX + warp * (1 - Math.abs(y - corridorCtr) / (h * 0.5)), y);
    }
    ctx.stroke();
  }
  
  const bubbleGrad = ctx.createRadialGradient(w * 0.15, corridorCtr, 0, w * 0.15, corridorCtr, 180);
  bubbleGrad.addColorStop(0, 'rgba(0,100,150,0.15)');
  bubbleGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = bubbleGrad;
  ctx.fillRect(0, 0, w, h);
  
  const boundaryColor = coherence > 60 ? '#00ffcc' : coherence > 30 ? '#ffaa22' : '#ff4466';
  ctx.strokeStyle = boundaryColor;
  ctx.lineWidth = 2;
  ctx.shadowColor = boundaryColor;
  ctx.shadowBlur = 8;
  ctx.setLineDash([8, 12]);
  ctx.beginPath(); ctx.moveTo(0, corridorTop); ctx.lineTo(w, corridorTop); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, corridorBot); ctx.lineTo(w, corridorBot); ctx.stroke();
  ctx.setLineDash([]);
  ctx.shadowBlur = 0;
  
  // Draw ideal wave pattern guide (what the wave SHOULD look like) - ALWAYS visible
  // This helps players understand what they're aiming for
  ctx.strokeStyle = 'rgba(255, 204, 0, 0.5)'; // Gold/yellow for ideal - more visible
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 4]);
  ctx.shadowColor = 'rgba(255, 204, 0, 0.4)';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  for (let x = 0; x < w; x += 2) {
    const y = corridorCtr + getIdealWave(x, time) * 90;
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.shadowBlur = 0;
  
  // Draw individual generator waves if enabled (current waves only, no ideal targets)
  if (settings.showWaves) {
    generators.forEach(gen => {
      // Current wave (faint)
      ctx.strokeStyle = gen.color + '25';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const amp = gen.id === 3 && gameState.upgrades.dampenerBoost ? gen.amplitude * 1.5 : gen.amplitude;
        const y = corridorCtr + amp * Math.sin(gen.frequency * x * 0.05 + gen.phase + time * 0.02) * 70;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
  }
  
  // Draw current actual wave (white, bold)
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;
  ctx.shadowColor = '#00ccff';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  for (let x = 0; x < w; x++) {
    const y = corridorCtr + getSuperposedWave(x, time) * 90;
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
  
  // Visual alignment indicator - show green highlights when wave is close to ideal
  const alignmentScore = Math.max(0, Math.min(1, coherence / 100));
  if (alignmentScore > 0.7) {
    ctx.fillStyle = `rgba(0, 255, 136, ${(alignmentScore - 0.7) * 0.4})`;
    for (let x = 0; x < w; x += 5) {
      const idealY = corridorCtr + getIdealWave(x, time) * 90;
      const actualY = corridorCtr + getSuperposedWave(x, time) * 90;
      const diff = Math.abs(idealY - actualY);
      if (diff < 20) {
        ctx.beginPath();
        ctx.arc(x, (idealY + actualY) / 2, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  
  for (let x = 0; x < w; x += 10) {
    const waveY = getSuperposedWave(x, time) * 90;
    const threshold = (corridorBot - corridorCtr) * 0.85;
    if (Math.abs(waveY) > threshold) {
      const sev = (Math.abs(waveY) - threshold) / 20;
      ctx.fillStyle = `rgba(255,68,102,${Math.min(0.7, sev)})`;
      ctx.beginPath();
      ctx.arc(x, corridorCtr + waveY, 3 + sev * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  
  const shipX = w * 0.15;
  const shipY = corridorCtr + getSuperposedWave(shipX, time) * 90;
  
  const engGrad = ctx.createRadialGradient(shipX - 18, shipY, 0, shipX - 18, shipY, 35);
  engGrad.addColorStop(0, 'rgba(0,200,255,0.4)');
  engGrad.addColorStop(1, 'rgba(0,100,200,0)');
  ctx.fillStyle = engGrad;
  ctx.fillRect(shipX - 55, shipY - 35, 70, 70);
  
  ctx.fillStyle = '#00ccff';
  ctx.shadowColor = '#00ccff';
  ctx.shadowBlur = 15;
  ctx.beginPath();
  ctx.moveTo(shipX + 22, shipY);
  ctx.lineTo(shipX - 10, shipY - 9);
  ctx.lineTo(shipX - 4, shipY);
  ctx.lineTo(shipX - 10, shipY + 9);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  
  ctx.fillStyle = 'rgba(0,200,255,0.35)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(shipX - 18 - i * 9 - Math.random() * 6, shipY + (Math.random() - 0.5) * 12, 2 + Math.random() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

