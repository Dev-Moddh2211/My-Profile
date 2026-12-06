import { subscribeSettings } from './settings';
import { playSound } from './sound';
import cpStats from '../data/cp-stats.json';

const ITEMS = [
  `${cpStats[0].rank} · Codeforces ${cpStats[0].maxRating}`,
  `3★ · CodeChef ${cpStats[1].rating}${cpStats[1].status === 'pending' ? ' · pending' : ''}`,
  'ICPC Amritapuri Regionalist',
  'CGPA 8.74 · IIIT Sonepat',
];

export function initBottomDock(): void {
  if (window.innerWidth < 800) return;

  const dock = document.createElement('div');
  dock.id = 'bottom-dock';
  dock.className = 'mono';
  dock.setAttribute('role', 'region');
  dock.setAttribute('aria-label', 'Confirmed highlights ticker');
  Object.assign(dock.style, {
    position: 'fixed',
    left: '50%',
    bottom: '14px',
    transform: 'translateX(-50%)',
    zIndex: '68',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    height: '32px',
    padding: '0 10px',
    borderRadius: '9999px',
    border: '1px solid var(--border-strong)',
    backgroundColor: 'var(--bg-translucent)',
    backdropFilter: 'blur(10px)',
    fontSize: '11.5px',
    color: 'var(--text)',
    boxShadow: 'var(--shadow-md)',
    transition: 'transform 220ms cubic-bezier(0.2,0,0,1), opacity 220ms ease',
  });

  const prev = document.createElement('button');
  prev.type = 'button';
  prev.textContent = '‹';
  prev.setAttribute('aria-label', 'Previous highlight');

  const label = document.createElement('span');
  label.style.minWidth = '24ch';
  label.style.textAlign = 'center';
  label.style.transition = 'opacity 140ms ease, transform 140ms ease';

  const next = document.createElement('button');
  next.type = 'button';
  next.textContent = '›';
  next.setAttribute('aria-label', 'Next highlight');

  dock.append(prev, label, next);
  document.body.appendChild(dock);

  let idx = 0;
  let paused = false;

  const render = (step = 0) => {
    idx = (idx + step + ITEMS.length) % ITEMS.length;
    label.style.opacity = '0';
    label.style.transform = 'translateY(4px)';
    window.setTimeout(() => {
      label.textContent = ITEMS[idx];
      label.style.opacity = '1';
      label.style.transform = 'translateY(0)';
    }, 110);
  };

  label.textContent = ITEMS[0];

  prev.addEventListener('click', () => {
    playSound('tick');
    render(-1);
  });
  next.addEventListener('click', () => {
    playSound('tick');
    render(1);
  });

  dock.addEventListener('pointerenter', () => {
    paused = true;
  });
  dock.addEventListener('pointerleave', () => {
    paused = false;
  });
  dock.addEventListener('focusin', () => {
    paused = true;
  });
  dock.addEventListener('focusout', () => {
    paused = false;
  });

  let timer: number | undefined;
  const startTimer = () => {
    window.clearInterval(timer);
    timer = window.setInterval(() => {
      if (!paused && !document.hidden) render(1);
    }, 4000);
  };

  const mo = new MutationObserver(() => {
    const hide = document.documentElement.dataset.boardExpanded === 'true';
    dock.style.transform = hide ? 'translate(-50%, 72px)' : 'translate(-50%, 0)';
    dock.style.opacity = hide ? '0' : '1';
  });
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-board-expanded'],
  });

  subscribeSettings((s) => {
    dock.hidden = !s.dock;
    if (s.dock) startTimer();
    else window.clearInterval(timer);
  });
}
