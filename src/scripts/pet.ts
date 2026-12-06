import { registerRaf } from './raf';
import { getSettings, subscribeSettings } from './settings';
import { playSound } from './sound';
import { showVerdictToast } from './balloons';

type PetState = 'idle' | 'wander' | 'sleep' | 'curious' | 'startled' | 'happy';

const VERDICTS: Array<[string, boolean]> = [
  ['AC · Accepted', true],
  ['WA · Wrong Answer on test 7', false],
  ['TLE · Time Limit Exceeded', false],
  ['MLE · Memory Limit Exceeded', false],
  ['RE · Runtime Error', false],
  ['CE · Compilation Error', false],
];

const BUG_SVG = `<svg width="28" height="24" viewBox="0 0 14 12" shape-rendering="crispEdges" aria-hidden="true">
  <rect x="4" y="1" width="1" height="2" fill="currentColor"/>
  <rect x="9" y="1" width="1" height="2" fill="currentColor"/>
  <rect x="3" y="3" width="8" height="7" fill="#2563EB"/>
  <rect x="4" y="4" width="2" height="2" fill="#FAFAF8"/>
  <rect x="8" y="4" width="2" height="2" fill="#FAFAF8"/>
  <rect x="1" y="5" width="2" height="1" fill="currentColor"/>
  <rect x="11" y="5" width="2" height="1" fill="currentColor"/>
  <rect x="1" y="8" width="2" height="1" fill="currentColor"/>
  <rect x="11" y="8" width="2" height="1" fill="currentColor"/>
</svg>`;

export function initPet(): void {
  if (window.innerWidth < 768) return;

  const host = document.createElement('div');
  host.id = 'pixel-pet';
  Object.assign(host.style, {
    position: 'fixed',
    left: '0',
    bottom: '8px',
    zIndex: '65',
    pointerEvents: 'none',
    willChange: 'transform',
  });

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Pixel bug pet — click for a judge verdict');
  btn.innerHTML = BUG_SVG;
  Object.assign(btn.style, {
    pointerEvents: 'auto',
    padding: '4px',
    color: 'var(--text)',
    cursor: 'pointer',
  });
  host.appendChild(btn);
  document.body.appendChild(host);

  let state: PetState = 'wander';
  let x = Math.min(window.innerWidth - 60, 180);
  let dir = 1;
  let stateUntil = performance.now() + 3000;
  let lastFrame = 0;
  let lastActivity = performance.now();
  let lastDockHop = 0;
  let mx = -999;
  let my = -999;
  let unreg: (() => void) | null = null;

  const onMove = (e: PointerEvent) => {
    mx = e.clientX;
    my = e.clientY;
    lastActivity = performance.now();
  };
  document.addEventListener('pointermove', onMove, { passive: true });

  btn.addEventListener('click', () => {
    lastActivity = performance.now();
    state = 'happy';
    stateUntil = performance.now() + 900;
    const [text, ok] = VERDICTS[Math.floor(Math.random() * VERDICTS.length)];
    playSound('squeak');
    playSound(ok ? 'ok' : 'bad');
    showVerdictToast(text, ok);
  });

  const step = (now: number) => {
    if (now - lastFrame < 33) return; // Cap at 30fps
    lastFrame = now;

    const s = getSettings();
    if (!s.pet || s.reducedEffects) {
      host.style.transform = `translate3d(${x.toFixed(0)}px,0,0)`;
      return;
    }

    const dx = mx - (x + 14);
    const dy = my - (window.innerHeight - 20);
    const dist = Math.hypot(dx, dy);

    if (now - lastActivity > 20_000 && state !== 'happy') {
      state = 'sleep';
    } else if (state !== 'happy') {
      if (dist < 90) {
        state = 'startled';
        dir = dx >= 0 ? -1 : 1;
        stateUntil = now + 700;
      } else if (dist < 220) {
        state = 'curious';
        dir = dx >= 0 ? 1 : -1;
      } else if (now > stateUntil) {
        const roll = Math.random();
        state = roll < 0.55 ? 'wander' : roll < 0.85 ? 'idle' : 'sleep';
        stateUntil = now + 2200 + Math.random() * 2200;
      }
    } else if (now > stateUntil) {
      state = 'wander';
      stateUntil = now + 2500;
    }

    if (state === 'wander') x += dir * 1.1;
    else if (state === 'startled') x += dir * 2.8;

    const maxX = Math.max(40, window.innerWidth - 48);
    if (x <= 16) {
      x = 16;
      dir = 1;
    } else if (x >= maxX) {
      x = maxX;
      dir = -1;
    }

    let dockHop = 0;
    const dock = document.getElementById('bottom-dock');
    if (dock && !dock.hidden) {
      const dr = dock.getBoundingClientRect();
      const overDock = dr.width > 0 && x + 28 > dr.left && x < dr.right;
      if (overDock) {
        if (now - lastDockHop > 1200) lastDockHop = now;
        const p = Math.min(1, (now - lastDockHop) / 600);
        dockHop = -Math.sin(p * Math.PI) * 42;
      }
    }

    const hop = state === 'happy' ? -6 : state === 'sleep' ? 2 : dockHop;
    btn.setAttribute(
      'aria-label',
      state === 'sleep'
        ? 'Pixel bug pet is sleeping — click for a judge verdict'
        : 'Pixel bug pet — click for a judge verdict'
    );
    host.style.transform = `translate3d(${x.toFixed(1)}px,${hop}px,0) scaleX(${dir})`;
  };

  subscribeSettings((s) => {
    host.hidden = !s.pet;
    if (s.pet && !unreg) {
      unreg = registerRaf(step);
    } else if (!s.pet && unreg) {
      unreg();
      unreg = null;
    }
  });
}
