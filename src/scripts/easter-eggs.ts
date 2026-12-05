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

  // 2. Top-left peel-back corner (desktop, pointer: fine)
  if (!window.matchMedia('(hover: none)').matches && window.innerWidth >= 768) {
    const peel = document.createElement('button');
    peel.type = 'button';
    peel.setAttribute('aria-label', 'Reveal build stats');
    Object.assign(peel.style, {
      position: 'fixed',
      top: '0',
      left: '0',
      width: '28px',
      height: '28px',
      zIndex: '75',
      background:
        'linear-gradient(135deg, var(--bg-subtle) 50%, var(--border-strong) 50%)',
      clipPath: 'polygon(0 0, 100% 0, 0 100%)',
      cursor: 'grab',
      opacity: '0.65',
      transition: 'transform 180ms ease, opacity 180ms ease',
    });

    const panel = document.createElement('div');
    panel.hidden = true;
    panel.className = 'mono';
    Object.assign(panel.style, {
      position: 'fixed',
      top: '12px',
      left: '12px',
      zIndex: '76',
      padding: '12px 14px',
      borderRadius: '8px',
      border: '1px solid var(--border-strong)',
      backgroundColor: 'var(--bg-elevated)',
      color: 'var(--text)',
      fontSize: '11px',
      boxShadow: 'var(--shadow-lg)',
      maxWidth: '240px',
    });
    const stats = document.documentElement.dataset.buildStats ?? 'static build';
    panel.innerHTML = `<div style="color:var(--accent);margin-bottom:4px;">// you found it</div><div>${stats}</div><button type="button" class="mono" style="margin-top:8px;text-decoration:underline;font-size:11px;">close</button>`;
    panel.querySelector('button')?.addEventListener('click', () => {
      panel.hidden = true;
    });

    let startY = 0;
    let dragging = false;
    peel.addEventListener('pointerdown', (e) => {
      dragging = true;
      startY = e.clientY;
      peel.setPointerCapture(e.pointerId);
    });
    peel.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dy = Math.max(0, Math.min(40, e.clientY - startY));
      peel.style.transform = `translate3d(0,${dy}px,0)`;
      if (dy > 24) {
        panel.hidden = false;
      }
    });
    peel.addEventListener('pointerup', () => {
      dragging = false;
      peel.style.transform = 'translate3d(0,0,0)';
    });
    peel.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
    });

    document.body.appendChild(peel);
    document.body.appendChild(panel);
  }

  // 3. Optional hero greeting cycle (static final text in HTML for SEO)
  const greeting = document.querySelector<HTMLElement>('[data-greeting-scramble]');
  if (greeting && !getSettings().reducedEffects) {
    const phrases = ['Hello', 'નમસ્તે', 'नमस्ते', 'Hello / નમસ્તે / नमस्ते'];
    let step = 0;
    const timer = window.setInterval(() => {
      step++;
      if (step >= phrases.length) {
        window.clearInterval(timer);
        return;
      }
      greeting.textContent = phrases[step];
    }, 650);
  }
}
