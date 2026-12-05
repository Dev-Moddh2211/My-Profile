import { playSound } from './sound';

export function initNavChip(): void {
  const list = document.querySelector<HTMLElement>('.pill-list');
  const chip = document.querySelector<HTMLElement>('.nav-sliding-chip');
  const active = list?.querySelector<HTMLElement>('.pill-item.is-active');
  if (!list || !chip || !active) return;

  const position = (target: HTMLElement, animate = true) => {
    const lr = list.getBoundingClientRect();
    const tr = target.getBoundingClientRect();
    const x = tr.left - lr.left;
    const w = tr.width;
    if (!animate) {
      chip.style.transition = 'none';
    } else {
      chip.style.transition = '';
    }
    chip.style.width = `${w}px`;
    chip.style.transform = `translate3d(${x}px, 0, 0)`;
    chip.style.opacity = '1';
    if (!animate) {
      void chip.offsetWidth;
      chip.style.transition = '';
    }
  };

  position(active, false);

  let resizeTimer: number | undefined;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => position(active, false), 100);
  });

  list.querySelectorAll<HTMLElement>('.pill-item').forEach((item) => {
    item.addEventListener('pointerenter', () => {
      position(item, true);
      playSound('tick');
    });
  });

  list.addEventListener('pointerleave', () => position(active, true));
}
