// ============== TUTORIAL ==============
let tutorialStep = 0, tutorialCanvas, tutorialCtx, tutorialTime = 0;
let demoPhase = 0, demoPhase2 = Math.PI;
// Variables for "Reading the Waves" interactive demo
let demoIdealPhase = 2.0, demoIdealFreq = 1.0, demoIdealAmp = 0.75;
let demoActualPhase = 0.5, demoActualFreq = 0.8, demoActualAmp = 0.6;

const tutorialSteps = [
  { title: "The Warp Bubble", content: `Your ship travels by creating a <strong>warp bubble</strong> — distorted spacetime that moves faster than light.<br><br>Field generators produce waves that shape this bubble. Keep them in harmony.`, demo: 'bubble' },
  { title: "Wave Superposition", content: `Waves <strong>add together</strong>. Same phase = <strong style="color:#ff6666">constructive interference</strong> (dangerous peaks).<br>Opposite = <strong style="color:#66ff66">destructive interference</strong> (cancel out).<br><br>Try the sliders!`, demo: 'superposition', interactive: true },
  { title: "Reading the Waves", content: `The <strong style="color:#ffcc00">gold dashed line</strong> shows the <strong>ideal wave pattern</strong> you're aiming for.<br><br>The <strong style="color:#fff">white solid line</strong> is your <strong>actual wave</strong>.<br><br>Match them by adjusting <strong>Phase</strong>, <strong>Frequency</strong>, and <strong>Amplitude</strong> sliders to the <strong style="color:#ffcc00">→ target values</strong> shown.`, demo: 'reading', interactive: true },
  { title: "Speed & Stability System", content: `• <strong style="color:#00ff88">Optimal (80%+ coherence)</strong> = Full speed, no stress<br>• <strong style="color:#ffaa22">Stable (50-80% coherence)</strong> = Slower speed, but safe (no stress)<br>• <strong style="color:#ff6666">Unstable (&lt;50% coherence)</strong> = Stress + speed penalty<br><br>If unstable too long, you'll drop out of warp (late fee applies, but mission continues)`, demo: 'corridor' },
  { title: "Controls & Events", content: `Each generator has:<br>• <strong>Phase</strong> slider/input/buttons (match → target)<br>• <strong>Amplitude</strong> slider/input/buttons<br>• <strong>Frequency</strong> slider/input/buttons (new!)<br><br>Events shift targets gradually - adjust sliders to match. If you don't respond, drift slows down to help.`, demo: 'drift' },
  { title: "Upgrades & Progression", content: `• <strong>Warp Boost upgrades</strong> add +1 generator each (plus max warp)<br>• Start with 2 generators, unlock more via rank or upgrades<br>• Complete contracts to earn credits & points<br>• <strong>Repair ship</strong> between missions<br>• <strong>Get promoted</strong> for higher pay & more generators<br><br>Good luck, Engineer!`, demo: 'ready' }
];

function startTutorial() {
  tutorialStep = 0;
  // Reset demo values - start with mismatched values for "Reading the Waves"
  demoIdealPhase = 2.0;
  demoIdealFreq = 1.0;
  demoIdealAmp = 0.75;
  demoActualPhase = 0.5; // Start mismatched
  demoActualFreq = 0.8; // Start mismatched
  demoActualAmp = 0.6; // Start mismatched
  showScreen('tutorial-screen');
  tutorialCanvas = document.getElementById('tutorial-canvas');
  tutorialCtx = tutorialCanvas.getContext('2d');
  resizeTutorialCanvas();
  showTutorialStep();
  requestAnimationFrame(tutorialLoop);
}

function showTutorialStep() {
  const step = tutorialSteps[tutorialStep];
  document.getElementById('tutorial-title').textContent = step.title;
  document.getElementById('tutorial-content').innerHTML = step.content;
  document.getElementById('tutorial-next-btn').textContent = tutorialStep === tutorialSteps.length - 1 ? 'START CAREER →' : 'NEXT →';
  
  const demoCtrl = document.getElementById('tutorial-demo-controls');
  if (step.interactive) {
    demoCtrl.style.display = 'block';
    if (step.demo === 'superposition') {
      demoCtrl.innerHTML = `
        <div class="demo-slider-row"><label style="color:#00ffcc">Wave 1 Phase</label>
          <input type="range" min="0" max="6.28" step="0.01" value="${demoPhase}" oninput="demoPhase=parseFloat(this.value);this.nextElementSibling.textContent=demoPhase.toFixed(2)">
          <span>${demoPhase.toFixed(2)}</span></div>
        <div class="demo-slider-row"><label style="color:#ff66aa">Wave 2 Phase</label>
          <input type="range" min="0" max="6.28" step="0.01" value="${demoPhase2}" oninput="demoPhase2=parseFloat(this.value);this.nextElementSibling.textContent=demoPhase2.toFixed(2)">
          <span>${demoPhase2.toFixed(2)}</span></div>`;
    } else if (step.demo === 'reading') {
      demoCtrl.innerHTML = `
        <div class="demo-slider-row">
          <label style="color:#00ffcc">Phase</label>
          <input type="range" min="0" max="6.28" step="0.01" value="${demoActualPhase}" oninput="demoActualPhase=parseFloat(this.value);this.nextElementSibling.nextElementSibling.textContent=demoActualPhase.toFixed(2)">
          <span>${demoActualPhase.toFixed(2)}</span>
          <span style="color:#ffcc00;margin-left:10px;">→${demoIdealPhase.toFixed(2)}</span>
        </div>
        <div class="demo-slider-row">
          <label style="color:#00ffcc">Frequency</label>
          <input type="range" min="0.5" max="3.0" step="0.01" value="${demoActualFreq}" oninput="demoActualFreq=parseFloat(this.value);this.nextElementSibling.nextElementSibling.textContent=demoActualFreq.toFixed(2)">
          <span>${demoActualFreq.toFixed(2)}</span>
          <span style="color:#ffcc00;margin-left:10px;">→${demoIdealFreq.toFixed(2)}</span>
        </div>
        <div class="demo-slider-row">
          <label style="color:#00ffcc">Amplitude</label>
          <input type="range" min="0.1" max="1.2" step="0.01" value="${demoActualAmp}" oninput="demoActualAmp=parseFloat(this.value);this.nextElementSibling.nextElementSibling.textContent=demoActualAmp.toFixed(2)">
          <span>${demoActualAmp.toFixed(2)}</span>
          <span style="color:#ffcc00;margin-left:10px;">→${demoIdealAmp.toFixed(2)}</span>
        </div>`;
    }
  } else demoCtrl.style.display = 'none';
}

function nextTutorialStep() {
  if (++tutorialStep >= tutorialSteps.length) showCareer();
  else showTutorialStep();
}

function tutorialLoop() {
  if (!document.getElementById('tutorial-screen').classList.contains('active')) return;
  tutorialTime++;
  drawTutorialDemo();
  requestAnimationFrame(tutorialLoop);
}

function drawTutorialDemo() {
  const w = tutorialCanvas.offsetWidth, h = tutorialCanvas.offsetHeight;
  const step = tutorialSteps[tutorialStep], cy = h * 0.5;
  
  tutorialCtx.fillStyle = '#0a0a15';
  tutorialCtx.fillRect(0, 0, w, h);
  tutorialCtx.strokeStyle = 'rgba(0,100,150,0.2)';
  for (let i = 0; i < 10; i++) { tutorialCtx.beginPath(); tutorialCtx.moveTo(0, i*h/10); tutorialCtx.lineTo(w, i*h/10); tutorialCtx.stroke(); }
  
  if (step.demo === 'bubble') {
    const bx = w * 0.5;
    for (let i = -5; i <= 5; i++) {
      tutorialCtx.strokeStyle = 'rgba(0,200,255,0.3)';
      tutorialCtx.beginPath();
      for (let x = 0; x < w; x += 5) {
        const d = Math.abs(x - bx), dist = d < 150 ? Math.sin((150-d)/150*Math.PI)*30 : 0;
        if (x === 0) tutorialCtx.moveTo(x, cy + i*30 + (x<bx?-dist:dist));
        else tutorialCtx.lineTo(x, cy + i*30 + (x<bx?-dist:dist));
      }
      tutorialCtx.stroke();
    }
    tutorialCtx.fillStyle = '#00ccff';
    tutorialCtx.beginPath();
    tutorialCtx.moveTo(bx+25, cy); tutorialCtx.lineTo(bx-15, cy-10); tutorialCtx.lineTo(bx-5, cy); tutorialCtx.lineTo(bx-15, cy+10);
    tutorialCtx.closePath(); tutorialCtx.fill();
  }
  else if (step.demo === 'superposition') {
    tutorialCtx.strokeStyle = '#00ffcc44'; tutorialCtx.lineWidth = 2;
    tutorialCtx.beginPath();
    for (let x = 0; x < w; x++) { const y = cy + Math.sin(x*0.03+demoPhase)*50; x===0?tutorialCtx.moveTo(x,y):tutorialCtx.lineTo(x,y); }
    tutorialCtx.stroke();
    tutorialCtx.strokeStyle = '#ff66aa44';
    tutorialCtx.beginPath();
    for (let x = 0; x < w; x++) { const y = cy + Math.sin(x*0.03+demoPhase2)*50; x===0?tutorialCtx.moveTo(x,y):tutorialCtx.lineTo(x,y); }
    tutorialCtx.stroke();
    tutorialCtx.strokeStyle = '#fff'; tutorialCtx.lineWidth = 3;
    tutorialCtx.beginPath();
    for (let x = 0; x < w; x++) { const y = cy + Math.sin(x*0.03+demoPhase)*50 + Math.sin(x*0.03+demoPhase2)*50; x===0?tutorialCtx.moveTo(x,y):tutorialCtx.lineTo(x,y); }
    tutorialCtx.stroke();
    const pd = Math.abs(demoPhase - demoPhase2);
    const int = pd < 1 || pd > 5.28 ? 'CONSTRUCTIVE' : pd > 2.5 && pd < 3.8 ? 'DESTRUCTIVE' : 'PARTIAL';
    tutorialCtx.fillStyle = int==='CONSTRUCTIVE'?'#ff6666':int==='DESTRUCTIVE'?'#66ff66':'#ffcc00';
    tutorialCtx.font = '14px monospace';
    tutorialCtx.fillText(int + ' INTERFERENCE', 15, 25);
  }
  else if (step.demo === 'reading') {
    // Draw ideal wave (gold dashed line)
    tutorialCtx.strokeStyle = 'rgba(255, 204, 0, 0.6)';
    tutorialCtx.lineWidth = 2.5;
    tutorialCtx.setLineDash([6, 4]);
    tutorialCtx.shadowColor = 'rgba(255, 204, 0, 0.4)';
    tutorialCtx.shadowBlur = 6;
    tutorialCtx.beginPath();
    for (let x = 0; x < w; x++) {
      const y = cy + demoIdealAmp * Math.sin(demoIdealFreq * x * 0.05 + demoIdealPhase + tutorialTime * 0.02) * 80;
      x === 0 ? tutorialCtx.moveTo(x, y) : tutorialCtx.lineTo(x, y);
    }
    tutorialCtx.stroke();
    tutorialCtx.setLineDash([]);
    tutorialCtx.shadowBlur = 0;
    
    // Draw actual wave (white solid line)
    tutorialCtx.strokeStyle = '#fff';
    tutorialCtx.lineWidth = 3;
    tutorialCtx.shadowColor = '#00ccff';
    tutorialCtx.shadowBlur = 8;
    tutorialCtx.beginPath();
    for (let x = 0; x < w; x++) {
      const y = cy + demoActualAmp * Math.sin(demoActualFreq * x * 0.05 + demoActualPhase + tutorialTime * 0.02) * 80;
      x === 0 ? tutorialCtx.moveTo(x, y) : tutorialCtx.lineTo(x, y);
    }
    tutorialCtx.stroke();
    tutorialCtx.shadowBlur = 0;
    
    // Calculate coherence
    const phaseDiff = Math.abs(demoActualPhase - demoIdealPhase);
    const phaseDiffWrapped = Math.min(phaseDiff, 2*Math.PI - phaseDiff);
    const freqDiff = Math.abs(demoActualFreq - demoIdealFreq);
    const ampDiff = Math.abs(demoActualAmp - demoIdealAmp);
    const dev = phaseDiffWrapped + freqDiff * 0.8 + ampDiff * 0.5;
    const coh = Math.max(0, Math.min(100, 100 - dev * 15));
    
    tutorialCtx.fillStyle = coh > 70 ? '#00ff88' : coh > 40 ? '#ffaa22' : '#ff4466';
    tutorialCtx.font = '14px monospace';
    tutorialCtx.fillText(`Coherence: ${coh.toFixed(0)}%`, 15, 25);
  }
  else {
    const top = cy - 80, bot = cy + 80;
    tutorialCtx.strokeStyle = '#00ffcc'; tutorialCtx.lineWidth = 2; tutorialCtx.setLineDash([5,10]);
    tutorialCtx.beginPath(); tutorialCtx.moveTo(0,top); tutorialCtx.lineTo(w,top); tutorialCtx.moveTo(0,bot); tutorialCtx.lineTo(w,bot); tutorialCtx.stroke();
    tutorialCtx.setLineDash([]);
    const drift = step.demo === 'drift' ? Math.sin(tutorialTime*0.02)*1.5 : 0;
    tutorialCtx.strokeStyle = '#fff'; tutorialCtx.lineWidth = 3;
    tutorialCtx.beginPath();
    for (let x = 0; x < w; x++) {
      let sum = Math.sin(x*0.03+drift+tutorialTime*0.02)*0.7 + Math.sin(x*0.03+2.094+tutorialTime*0.02)*0.7;
      x===0?tutorialCtx.moveTo(x, cy+sum/2*100):tutorialCtx.lineTo(x, cy+sum/2*100);
    }
    tutorialCtx.stroke();
    const coh = Math.max(0, 100 - Math.abs(drift)*30);
    tutorialCtx.fillStyle = coh > 70 ? '#00ff88' : coh > 40 ? '#ffaa22' : '#ff4466';
    tutorialCtx.font = '14px monospace';
    tutorialCtx.fillText(`Coherence: ${coh.toFixed(0)}%`, 15, 25);
  }
}

