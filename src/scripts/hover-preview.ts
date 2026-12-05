import { registerRaf } from './raf';
import { getSettings } from './settings';

let cardEl: HTMLDivElement | null = null;
let unregRaf: (() => void) | null = null;
let targetX = 0;
let targetY = 0;
let curX = 0;
let curY = 0;
let active = false;

function ensureCard(): HTMLDivElement {
  if (cardEl) return cardEl;
  const el = document.createElement('div');
  el.id = 'hover-preview-card';
  el.setAttribute('aria-hidden', 'true');
  Object.assign(el.style, {
    position: 'fixed',
    top: '0',
    left: '0',
    zIndex: '70',
    pointerEvents: 'none',
    opacity: '0',
    transform: 'translate3d(-9999px,-9999px,0) scale(0.96)',
    transition: 'opacity 150ms cubic-bezier(0.2,0,0,1)',
    width: '240px',
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid var(--border-strong)',
    backgroundColor: 'var(--bg-elevated)',
    color: 'var(--text)',
    boxShadow: 'var(--shadow-lg)',
    fontSize: '12px',
  });
  document.body.appendChild(el);
  cardEl = el;
  return el;
}

function clampPos(x: number, y: number, w: number, h: number): [number, number] {
  const pad = 16;
  const nx = Math.min(Math.max(pad, x + pad), window.innerWidth - w - pad);
  const ny = Math.min(Math.max(pad, y + pad), window.innerHeight - h - pad);
  return [nx, ny];
}

function startLoop(): void {
  if (unregRaf) return;
  unregRaf = registerRaf(() => {
    if (!cardEl || !active) return;
    curX += (targetX - curX) * 0.18;
    curY += (targetY - curY) * 0.18;
    cardEl.style.transform = `translate3d(${curX.toFixed(1)}px,${curY.toFixed(1)}px,0) scale(1)`;
  });
}

function stopLoop(): void {
  if (unregRaf) {
    unregRaf();
    unregRaf = null;
  }
}

export function initHoverPreviews(): void {
  if (window.matchMedia('(hover: none)').matches) return;

  const show = (trigger: HTMLElement, e: PointerEvent) => {
    const s = getSettings();
    if (!s.hoverPreviews || s.reducedEffects) return;

    const el = ensureCard();
    const src = trigger.dataset.hoverSrc;
    const title = trigger.dataset.hoverTitle ?? trigger.textContent?.trim() ?? '';
    const metric = trigger.dataset.hoverMetric ?? '';
    const tag = trigger.dataset.hoverTag ?? 'PREVIEW';

    if (src) {
      const pre = new Image();
      pre.src = src;
      el.innerHTML = `<img src="${src}" alt="" style="width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:4px;margin-bottom:8px;"/><div class="mono" style="font-size:11px;color:var(--text-secondary)">${title}</div>`;
    } else {
      el.innerHTML = `<div class="mono" style="font-size:10px;letter-spacing:0.06em;color:var(--accent);margin-bottom:4px;">${tag}</div><div style="font-weight:600;margin-bottom:4px;">${title}</div>${metric ? `<div class="mono" style="font-size:11px;color:var(--text-secondary);">${metric}</div>` : ''}`;
    }

    const [nx, ny] = clampPos(e.clientX, e.clientY, 240, 110);
    targetX = nx;
    targetY = ny;
    if (!active) {
      curX = nx;
      curY = ny;
    }
    active = true;
    el.style.opacity = '1';
    startLoop();
  };

  const hide = () => {
    active = false;
    if (cardEl) {
      cardEl.style.opacity = '0';
    }
    stopLoop();
  };

  document.addEventListener(
    'pointerenter',
    (e) => {
      const target =
        e.target instanceof Element
          ? e.target.closest<HTMLElement>('[data-hover-card], [data-hover-src]')
          : null;
      if (target) show(target, e as PointerEvent);
    },
    true
  );

  document.addEventListener(
    'pointermove',
    (e) => {
      if (!active) return;
      const [nx, ny] = clampPos(e.clientX, e.clientY, 240, 110);
      targetX = nx;
      targetY = ny;
    },
    { passive: true }
  );

  document.addEventListener(
    'pointerleave',
    (e) => {
      const target =
        e.target instanceof Element
          ? e.target.closest<HTMLElement>('[data-hover-card], [data-hover-src]')
          : null;
      if (target) hide();
    },
    true
  );
}
