if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');

const pad = (n, l = 2) => String(n).padStart(l, '0');
const fmt = () => {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
};

const clock = document.getElementById('clock');
const target = document.getElementById('target');
const pulse = document.getElementById('pulse');
const timeInput = document.getElementById('timeInput');
const xInput = document.getElementById('xInput');
const yInput = document.getElementById('yInput');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const statusEl = document.getElementById('status');
const demoBtn = document.getElementById('demoBtn');
const demoArea = document.getElementById('demoArea');

let armed = false;
let fired = false;
let dragging = false;
let dragOffsetX = 0;
let dragOffsetY = 0;

function centerOfTarget() {
  const r = target.getBoundingClientRect();
  return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
}

function updateInputs() {
  const c = centerOfTarget();
  xInput.value = c.x;
  yInput.value = c.y;
}

function setTargetCenter(x, y) {
  const size = target.offsetWidth || 72;
  const left = Math.max(0, Math.min(window.innerWidth - size, x - size / 2));
  const top = Math.max(0, Math.min(window.innerHeight - size, y - size / 2));
  target.style.left = `${left}px`;
  target.style.top = `${top}px`;
  updateInputs();
}

function fireClickAtTarget() {
  const c = centerOfTarget();

  pulse.style.left = `${c.x - 37}px`;
  pulse.style.top = `${c.y - 37}px`;
  pulse.style.animation = 'none';
  pulse.offsetHeight;
  pulse.style.animation = 'pop .55s ease-out';

  // Sembunyikan target sesaat agar elementFromPoint mengambil elemen di bawah target.
  target.style.display = 'none';
  const el = document.elementFromPoint(c.x, c.y);
  target.style.display = 'grid';

  if (el) {
    el.click();
    statusEl.textContent = `Klik dieksekusi di X:${c.x} Y:${c.y} pada ${fmt()}`;
    statusEl.className = 'status ok';
  } else {
    statusEl.textContent = `Tidak ada elemen di X:${c.x} Y:${c.y}`;
    statusEl.className = 'status warn';
  }
}

target.addEventListener('pointerdown', (e) => {
  dragging = true;
  target.setPointerCapture(e.pointerId);
  const r = target.getBoundingClientRect();
  dragOffsetX = e.clientX - r.left;
  dragOffsetY = e.clientY - r.top;
});

target.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const size = target.offsetWidth || 72;
  const left = Math.max(0, Math.min(window.innerWidth - size, e.clientX - dragOffsetX));
  const top = Math.max(0, Math.min(window.innerHeight - size, e.clientY - dragOffsetY));
  target.style.left = `${left}px`;
  target.style.top = `${top}px`;
  updateInputs();
});

target.addEventListener('pointerup', (e) => {
  dragging = false;
  target.releasePointerCapture(e.pointerId);
});

target.addEventListener('pointercancel', () => dragging = false);

xInput.addEventListener('change', () => setTargetCenter(Number(xInput.value || 0), Number(yInput.value || 0)));
yInput.addEventListener('change', () => setTargetCenter(Number(xInput.value || 0), Number(yInput.value || 0)));

startBtn.onclick = () => {
  armed = true;
  fired = false;
  statusEl.textContent = `Menunggu target ${timeInput.value}...`;
  statusEl.className = 'status';
};

stopBtn.onclick = () => {
  armed = false;
  fired = false;
  statusEl.textContent = 'Stop';
  statusEl.className = 'status';
};

demoBtn.onclick = () => {
  demoBtn.textContent = `Terklick ${fmt()}`;
};

demoArea.onclick = () => {
  demoArea.textContent = `Area diklik ${fmt()}`;
};

setInterval(() => {
  const now = fmt();
  clock.textContent = now;
  if (armed && !fired && now >= timeInput.value) {
    fired = true;
    armed = false;
    fireClickAtTarget();
  }
}, 16);

setTargetCenter(window.innerWidth / 2, Math.min(window.innerHeight - 120, 620));
