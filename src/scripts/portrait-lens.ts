import { registerRaf } from './raf';
import { getSettings } from './settings';
import { playSound } from './sound';

export function initPortraitLens(): void {
  const fig = document.querySelector<HTMLElement>('[data-portrait]');
  if (!fig) return;

  const isFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!isFine) {
    fig.addEventListener('click', () => {
      fig.classList.toggle('is-clean');
    });
    return;
  }

  if (getSettings().reducedEffects) return;

  const ring = fig.querySelector<HTMLElement>('.portrait-lens-ring');
  fig.classList.add('has-lens');

  let tx = 96;
  let ty = 96;
  let cx = 96;
  let cy = 96;
  let cr = 0;
  let tr = 0;
  let hovered = false;
  let locked = false;
  let unreg: (() => void) | null = null;

  const baseR = () =>
    parseFloat(getComputedStyle(fig).getPropertyValue('--lens-radius')) || 72;

  const stopLoop = () => {
    if (unreg) {
      unreg();
      unreg = null;
    }
  };

  const step = () => {
    cx += (tx - cx) * 0.22;
    cy += (ty - cy) * 0.22;
    cr += (tr - cr) * (tr > cr ? 0.22 : 0.26);

    fig.style.setProperty('--x', `${cx.toFixed(1)}px`);
    fig.style.setProperty('--y', `${cy.toFixed(1)}px`);
    fig.style.setProperty('--r', `${cr.toFixed(1)}px`);

    if (ring) {
      const s = cr / 72;
      ring.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
    }

    if (!hovered && cr < 0.4) {
      cr = 0;
      fig.style.setProperty('--r', '0px');
      fig.classList.remove('is-lens-on');
      fig.style.willChange = 'auto';
      stopLoop();
    }
  };

  const startLoop = () => {
    if (!unreg) unreg = registerRaf(step);
  };

  const updatePointer = (e: PointerEvent) => {
    const r = fig.getBoundingClientRect();
    tx = Math.max(0, Math.min(r.width, e.clientX - r.left));
    ty = Math.max(0, Math.min(r.height, e.clientY - r.top));
    const nx = (tx / r.width - 0.5) * 2; // -1..1
    const ny = (ty / r.height - 0.5) * 2;
    fig.style.transform = `perspective(700px) rotateX(${(-ny * 5).toFixed(2)}deg) rotateY(${(nx * 5).toFixed(2)}deg)`;
    fig.style.setProperty('--px-shift', `${(-nx * 3).toFixed(2)}px`);
    fig.style.setProperty('--py-shift', `${(-ny * 3).toFixed(2)}px`);
  };

  fig.addEventListener('pointerenter', (e) => {
    if (getSettings().reducedEffects) return;
    hovered = true;
    fig.style.willChange = 'transform';
    fig.classList.add('is-lens-on');
    updatePointer(e);
    cx = tx;
    cy = ty;
    tr = locked ? 180 : baseR();
    startLoop();
  });

  fig.addEventListener('pointermove', (e) => {
    if (!hovered) return;
    updatePointer(e);
    startLoop();
  });

  fig.addEventListener('click', () => {
    if (getSettings().reducedEffects) return;
    locked = !locked;
    tr = locked ? 180 : baseR();
    playSound('tick');
    startLoop();
  });

  fig.addEventListener('pointerleave', () => {
    hovered = false;
    locked = false;
    tr = 0;
    fig.style.transform = '';
    fig.style.setProperty('--px-shift', '0px');
    fig.style.setProperty('--py-shift', '0px');
    startLoop();
  });
}
