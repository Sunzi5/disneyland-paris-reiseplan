const track = document.querySelector('.hero-scroll');
const frame = track.querySelector('.hero-image');
const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
let pendingFrame = 0;
let lastProgress;

const clamp = (value) => Math.min(1, Math.max(0, value));

function renderScene() {
  pendingFrame = 0;
  if (!motion.matches) return;

  const bounds = track.getBoundingClientRect();
  const runway = bounds.height - frame.offsetHeight;
  const start = Math.min(280, window.innerHeight * .36);
  const progress = clamp((start - bounds.top) / (start + runway));
  if (progress === lastProgress) return;
  lastProgress = progress;

  const flight = clamp((progress - .12) / .78);
  const angle = flight * Math.PI;
  const x = 50 - Math.cos(angle) * 50;
  const y = 50 - Math.sin(angle) * 50;

  frame.style.setProperty('--hero-progress', progress);
  frame.style.setProperty('--star-opacity', clamp(flight * 8) * (1 - clamp((progress - .85) / .15)));
  frame.style.setProperty('--star-x', `${x}%`);
  frame.style.setProperty('--star-y', `${y}%`);
  frame.style.setProperty('--trail-cut', `${100 - x}%`);
}

function queueFrame() {
  if (motion.matches && !pendingFrame) pendingFrame = window.requestAnimationFrame(renderScene);
}

function updateMotionPreference() {
  track.classList.toggle('is-scroll-driven', motion.matches);
  queueFrame();
}

window.addEventListener('scroll', queueFrame, { passive: true });
window.addEventListener('resize', queueFrame);
motion.addEventListener('change', updateMotionPreference);
updateMotionPreference();
