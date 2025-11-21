
const dateInput = document.getElementById('ramadanDate');
const setBtn = document.getElementById('setBtn');
const targetLabel = document.getElementById('targetLabel');
const localNow = document.getElementById('localNow');

const monthsEl = document.getElementById('months');
const weeksEl = document.getElementById('weeks');
const daysEl = document.getElementById('days');
const hoursEl = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');

const mubarakWrap = document.getElementById('mubarakWrap');
const card = document.getElementById('card');
const confettiCanvas = document.getElementById('confetti');

let targetDate = null; // Ramadan start (midnight local)
let rafId = null;

// Resize confetti canvas to fill card
function resizeCanvas() {
  confettiCanvas.width = card.clientWidth;
  confettiCanvas.height = card.clientHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// ----------------- Confetti -----------------
const ctx = confettiCanvas.getContext('2d');
const confetti = [];
function spawnConfetti(amount = 120) {
  for (let i = 0; i < amount; i++) {
    confetti.push({
      x: Math.random() * confettiCanvas.width,
      y: -Math.random() * confettiCanvas.height,
      w: 6 + Math.random() * 8,
      h: 6 + Math.random() * 8,
      dx: -2 + Math.random() * 4,
      dy: 2 + Math.random() * 5,
      rot: Math.random() * Math.PI,
      speed: 0.5 + Math.random() * 2,
      col: ['#f6c85f', '#ffd59a', '#ffffff', '#ffd1a8'][Math.floor(Math.random() * 4)]
    });
  }
}

function animateConfetti() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  for (let i = confetti.length - 1; i >= 0; i--) {
    const p = confetti[i];
    p.x += p.dx * p.speed;
    p.y += p.dy * p.speed;
    p.rot += 0.03;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.col;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();

    if (p.y > confettiCanvas.height + 20) confetti.splice(i, 1);
  }
  if (confetti.length > 0) rafId = requestAnimationFrame(animateConfetti);
}

function celebrate() {
  spawnConfetti(180);
  if (rafId) cancelAnimationFrame(rafId);
  animateConfetti();
  // stop confetti after 8 seconds
  setTimeout(() => {
    confetti.length = 0;
    if (rafId) cancelAnimationFrame(rafId);
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }, 8000);
}

// ----------------- Helpers -----------------
function pad(n){ return String(n).padStart(2, '0'); }

function monthsDiff(today, target) {
  let years = target.getFullYear() - today.getFullYear();
  let months = target.getMonth() - today.getMonth();
  let total = years * 12 + months;
  if (target.getDate() < today.getDate()) total -= 1;
  return total;
}

// ----------------- Set / Input -----------------
setBtn.addEventListener('click', () => {
  if (!dateInput.value) return alert('Ramadan ki start date select karen.');
  // Interpret user date as local midnight of that day
  const [y, m, d] = dateInput.value.split('-').map(Number);
  targetDate = new Date(y, m - 1, d, 0, 0, 0, 0);
  targetLabel.textContent = 'Target: ' + targetDate.toLocaleDateString();
  mubarakWrap.style.display = 'none';
});

// Also allow Enter key
dateInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') setBtn.click(); });

// Prefill with an estimated next Ramadan if user wants quick start (do not auto-set)
(function prefill() {
  const now = new Date();
  const year = now.getFullYear() + (now.getMonth() > 3 ? 1 : 0); // simple heuristic
  const est = new Date(year, 3, 2); // April 2 of that year as placeholder
  dateInput.value = `${est.getFullYear()}-${String(est.getMonth()+1).padStart(2,'0')}-${String(est.getDate()).padStart(2,'0')}`;
})();

// ----------------- Core Countdown -----------------
function update() {
  const now = new Date();
  localNow.textContent = 'Now: ' + now.toLocaleString();

  if (!targetDate) return requestAnimationFrame(update);

  const diff = targetDate - now; // ms until Ramadan start

  if (diff <= 0) {
    // Ramadan has started today. Show Mubarak + day info
    showRamadanStarted(now, targetDate);
    return;
  }

  const totalSeconds = Math.floor(diff / 1000);
  const sec = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const min = totalMinutes % 60;
  const totalHours = Math.floor(totalMinutes / 60);
  const hr = totalHours % 24;
  const totalDays = Math.floor(totalHours / 24);

  const months = monthsDiff(now, targetDate);
  const weeks = Math.floor(totalDays / 7);

  monthsEl.textContent = months >= 0 ? months : 0;
  weeksEl.textContent = weeks;
  daysEl.textContent = totalDays;
  hoursEl.textContent = pad(hr);
  minutesEl.textContent = pad(min);
  secondsEl.textContent = pad(sec);

  requestAnimationFrame(update);
}

function showRamadanStarted(now, startDate) {
  mubarakWrap.style.display = 'flex';

  // Celebrate once
  celebrate();

  // Calculate which day of Ramadan it is (day 1 = startDate)
  const startOfDay = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
  const passedMs = now - startOfDay;
  const dayIndex = Math.floor(passedMs / (1000 * 60 * 60 * 24)) + 1; // 1-based

  // Assume Ramadan length possibilities
  const length29 = 29;
  const length30 = 30;

  const remainingIf29 = Math.max(0, length29 - dayIndex);
  const remainingIf30 = Math.max(0, length30 - dayIndex);

  // Replace countdown tiles with Ramadan-day info
  monthsEl.textContent = '-';
  weeksEl.textContent = '-';
  daysEl.textContent = dayIndex + ' (روز)';
  hoursEl.textContent = '-';
  minutesEl.textContent = '-';
  secondsEl.textContent = '-';

  // Show extra info under mubarakWrap
  let info = document.getElementById('ramadanInfo');
  if (!info) {
    info = document.createElement('div');
    info.id = 'ramadanInfo';
    info.className = 'subtle';
    info.style.marginTop = '8px';
    mubarakWrap.appendChild(info);
  }
  info.innerHTML = `Aaj Ramadan ka <strong>din ${dayIndex}</strong> hai.<br>
    Andaza: Agar mahina <strong>${length29}</strong> din ka hua to <strong>${remainingIf29}</strong> din baqi rahenge.<br>
    Agar <strong>${length30}</strong> din ka hua to <strong>${remainingIf30}</strong> din baqi rahenge.`;

  // Keep updating day count every minute while Ramadan is ongoing
  setTimeout(() => requestAnimationFrame(() => {
    // After showing started state, we still want to update the day count if user keeps page open
    showRamadanStarted(new Date(), startDate);
  }), 60 * 1000);
}

// Start loop
requestAnimationFrame(update);
