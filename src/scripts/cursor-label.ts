import { registerRaf } from './raf';

const LABEL_SELECTOR = '[data-cursor-label]';

export function initCursorLabel(): void {
  if (
    !window.matchMedia('(pointer: fine)').matches ||
    document.documentElement.dataset.motion === 'reduced'
  )
    return;
  const label = document.createElement('div');
  label.className = 'cursor-label';
  label.setAttribute('aria-hidden', 'true');
  document.body.append(label);
  const css = document.createElement('style');
  css.textContent =
    '.cursor-label{position:fixed;left:0;top:0;z-index:78;pointer-events:none;opacity:0;transform:translate3d(-100px,-100px,0);padding:4px 7px;border:1px solid var(--border-strong);border-radius:999px;background:var(--bg-elevated);color:var(--text);font:10px var(--font-mono);transition:opacity 120ms ease;white-space:nowrap}.cursor-label.is-visible{opacity:1}';
  document.head.append(css);
  let x = -100;
  let y = -100;
  let tx = x;
  let ty = y;
  let visible = false;
  const unreg = registerRaf(() => {
    x += (tx - x) * 0.2;
    y += (ty - y) * 0.2;
    label.style.transform = `translate3d(${x + 14}px,${y + 16}px,0)`;
  });
  document.addEventListener(
    'pointermove',
    (event) => {
      tx = event.clientX;
      ty = event.clientY;
    },
    { passive: true }
  );
  document.addEventListener('pointerover', (event) => {
    const target = (event.target as Element | null)?.closest<HTMLElement>(LABEL_SELECTOR);
    if (!target) return;
    label.textContent = target.dataset.cursorLabel ?? 'Open';
    label.classList.add('is-visible');
    visible = true;
  });
  document.addEventListener('pointerout', (event) => {
    const from = (event.target as Element | null)?.closest<HTMLElement>(LABEL_SELECTOR);
    const to = (event.relatedTarget as Element | null)?.closest<HTMLElement>(
      LABEL_SELECTOR
    );
    if (from && from !== to) {
      label.classList.remove('is-visible');
      visible = false;
    }
  });
  window.addEventListener('blur', () => {
    label.classList.remove('is-visible');
    visible = false;
  });
  window.addEventListener('pagehide', unreg, { once: true });
  void visible;
}
