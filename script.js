// Elements
const noBtn = document.getElementById('no');
const yesBtn = document.getElementById('yes');
const q = document.getElementById('question');
const msg = document.getElementById('message');

const confettiCanvas = document.getElementById('confetti-canvas');
const confettiCtx = confettiCanvas.getContext('2d');

const fwCanvas = document.getElementById('fireworks-canvas');
const fwCtx = fwCanvas.getContext('2d');

// State
let step = 1; // 1 = love question, 2 = marry question
let hoverCount = 0;

// Resize canvases
function resize(){
  confettiCanvas.width = innerWidth; confettiCanvas.height = innerHeight;
  fwCanvas.width = innerWidth; fwCanvas.height = innerHeight;
}
addEventListener('resize', resize); resize();

function random(min, max){ return Math.random() * (max - min) + min; }

/* ---------- Evasive "No" ---------- */
function moveNo(){
  const parent = noBtn.parentElement.getBoundingClientRect();
  const btn = noBtn.getBoundingClientRect();
  const pad = 8;
  const maxX = parent.width - btn.width - pad;
  const maxY = parent.height - btn.height - pad;
  const intensity = Math.min(1.8, 0.6 + hoverCount * 0.14);
  const x = Math.max(0, Math.min(maxX, random(0, maxX) * intensity));
  const y = Math.max(0, Math.min(maxY, random(0, maxY) * intensity));
  noBtn.style.transform = `translate(${x}px, ${y}px)`;
  hoverCount++;
}
noBtn.addEventListener('mouseenter', moveNo);
noBtn.addEventListener('touchstart', (e)=>{ e.preventDefault(); moveNo(); }, {passive:false});

/* ---------- Confetti (Step 1 "Yes") ---------- */
const confetti = [];
const confColors = ['#ff4d88','#ffcc00','#7c4dff','#00d2ff','#00e676','#ff6e40'];

function burstConfetti(x, y, count = 180){
  for(let i=0;i<count;i++){
    confetti.push({
      x, y,
      vx: random(-6,6),
      vy: random(-11,-5),
      size: random(2,5),
      color: confColors[(Math.random()*confColors.length)|0],
      life: random(70,130),
      angle: random(0,Math.PI*2),
      spin: random(-0.25,0.25),
      g: random(0.16,0.26),
      drag: random(0.985,0.995)
    });
  }
}

function drawConfetti(){
  confettiCtx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);
  for(let i=confetti.length-1;i>=0;i--){
    const p = confetti[i];
    p.vx *= p.drag; p.vy = p.vy * p.drag + p.g;
    p.x += p.vx; p.y += p.vy; p.angle += p.spin; p.life--;
    confettiCtx.save();
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate(p.angle);
    confettiCtx.fillStyle = p.color;
    confettiCtx.fillRect(-p.size/2, -p.size/2, p.size, p.size);
    confettiCtx.restore();
    if(p.life<=0 || p.y > confettiCanvas.height+40) confetti.splice(i,1);
  }
  requestAnimationFrame(drawConfetti);
}
drawConfetti();

/* ---------- Fireworks / Crackers (Step 2 "Yes") ---------- */
const rockets = [];
const sparks = [];
const fwColors = ['#ff477e','#ffd166','#06d6a0','#118ab2','#8338ec','#ef476f'];

function launchRocket(){
  const x = random(innerWidth*0.2, innerWidth*0.8);
  const y = innerHeight + 10;
  rockets.push({
    x, y,
    vx: random(-1,1),
    vy: random(-15,-11),
    color: fwColors[(Math.random()*fwColors.length)|0],
    exploded: false,
    peak: random(innerHeight*0.25, innerHeight*0.45)
  });
}

function explode(x,y,color){
  const count = 160;
  for(let i=0;i<count;i++){
    const angle = random(0, Math.PI*2);
    const speed = random(2, 7);
    sparks.push({
      x, y,
      vx: Math.cos(angle)*speed,
      vy: Math.sin(angle)*speed,
      life: random(50,100),
      size: random(1.5,3.5),
      color,
      drag: 0.985,
      g: 0.06
    });
  }
}

let fireworksRunning = false;
let fwTimer;

function drawFireworks(){
  fwCtx.fillStyle = 'rgba(0,0,0,0.2)';
  fwCtx.fillRect(0,0,fwCanvas.width,fwCanvas.height);

  // Update rockets
  for(let i=rockets.length-1;i>=0;i--){
    const r = rockets[i];
    r.x += r.vx; r.y += r.vy; r.vy += 0.18;
    fwCtx.fillStyle = r.color; fwCtx.fillRect(r.x, r.y, 2, 6);
    if(r.y <= r.peak){ explode(r.x, r.y, r.color); rockets.splice(i,1); }
    else if(r.y > innerHeight + 20){ rockets.splice(i,1); }
  }

  // Update sparks
  for(let i=sparks.length-1;i>=0;i--){
    const s = sparks[i];
    s.vx *= s.drag; s.vy = s.vy * s.drag + s.g;
    s.x += s.vx; s.y += s.vy; s.life--;
    fwCtx.fillStyle = s.color;
    fwCtx.globalAlpha = Math.max(0, s.life/100);
    fwCtx.fillRect(s.x, s.y, s.size, s.size);
    fwCtx.globalAlpha = 1;
    if(s.life<=0) sparks.splice(i,1);
  }

  if(fireworksRunning) requestAnimationFrame(drawFireworks);
}

function startFireworks(durationMs = 8000){
  if(fireworksRunning) return;
  fireworksRunning = true;
  // Launch rockets periodically
  fwTimer = setInterval(()=>{ for(let i=0;i<3;i++) launchRocket(); }, 400);
  drawFireworks();
  setTimeout(()=>stopFireworks(), durationMs);
}
function stopFireworks(){
  clearInterval(fwTimer);
  fireworksRunning = false;
}

/* ---------- Flow ---------- */
yesBtn.addEventListener('click', ()=>{
  const rect = yesBtn.getBoundingClientRect();
  const x = rect.left + rect.width/2;
  const y = rect.top + rect.height/2;

  if(step === 1){
    // Confetti and next question
    burstConfetti(x, y, 220);
    q.textContent = 'Will you marry me? 💍';
    msg.classList.add('hidden');
    hoverCount = 0; // reset evasiveness intensity
    step = 2;
  } else {
    // Final: fireworks/crackers + message
    startFireworks(10000);
    msg.textContent = 'Yesss! Nitin + Saniya forever 💞';
    msg.classList.remove('hidden');
  }
});

// If someone manages to click "No", give a playful response and keep it moving
noBtn.addEventListener('click', ()=>{
  msg.textContent = step === 1 ? 'Nice try 😜' : 'Think again, mister 😉';
  msg.classList.remove('hidden');
});
