import { releaseBalloons, showVerdictToast } from './balloons';
import { getSettings } from './settings';

const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

export function initEasterEggs(): void {
  // 1. Konami code
  let idx = 0;
  document.addEventListener('keydown', (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === KONAMI[idx]) {
      idx++;
      if (idx === KONAMI.length) {
        idx = 0;
        releaseBalloons();
        showVerdictToast('Accepted ✓', true);
      }
    } else {
      idx = key === KONAMI[0] ? 1 : 0;
    }
  });

  // 2. Peel-back top-left corner wired to PeelCorner.astro
  const peelBtn = document.querySelector<HTMLButtonElement>('[data-peel-btn]');
  const peelPanel = document.querySelector<HTMLElement>('[data-peel-panel]');
  const peelClose = document.querySelector<HTMLButtonElement>('[data-peel-close]');
  const peelStats = document.querySelector<HTMLElement>('[data-peel-stats]');

  if (peelStats && document.documentElement.dataset.buildStats) {
    peelStats.textContent = document.documentElement.dataset.buildStats;
  }

  if (peelBtn && peelPanel) {
    const setOpen = (open: boolean) => {
      peelPanel.hidden = !open;
      peelBtn.setAttribute('aria-expanded', String(open));
    };

    peelBtn.addEventListener('click', () => setOpen(peelPanel.hidden));
    peelClose?.addEventListener('click', () => {
      setOpen(false);
      peelBtn.focus();
    });

    let startY = 0;
    let dragging = false;
    peelBtn.addEventListener('pointerdown', (e) => {
      dragging = true;
      startY = e.clientY;
      peelBtn.setPointerCapture(e.pointerId);
    });
    peelBtn.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dy = Math.max(0, Math.min(44, e.clientY - startY));
      peelBtn.style.transform = `translate3d(0,${dy}px,0)`;
      if (dy > 22) setOpen(true);
    });
    peelBtn.addEventListener('pointerup', () => {
      dragging = false;
      peelBtn.style.transform = 'translate3d(0,0,0)';
    });
  }

  // 3. Optional hero greeting cycle (static final text in HTML for SEO)
  const greeting = document.querySelector<HTMLElement>('[data-greeting-scramble]');
  if (greeting && !getSettings().reducedEffects) {
    const initialHtml = greeting.innerHTML;
    const phrases = [
      'Hello',
      '<span lang="gu">નમસ્તે</span>',
      '<span lang="hi">नमस्ते</span>',
      initialHtml,
    ];
    let step = 0;
    const timer = window.setInterval(() => {
      step++;
      if (step >= phrases.length) {
        window.clearInterval(timer);
        return;
      }
      greeting.innerHTML = phrases[step];
    }, 650);
  }
}
