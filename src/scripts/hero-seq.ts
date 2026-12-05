import { getSettings } from './settings';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789/·';

export function initHeroSequence(): void {
  const hero = document.querySelector<HTMLElement>('.hero');
  if (!hero) return;

  const navEntry = performance.getEntriesByType?.('navigation')?.[0] as
    PerformanceNavigationTiming | undefined;
  const isBackForward = navEntry?.type === 'back_forward';

  let alreadyPlayed = false;
  try {
    alreadyPlayed = sessionStorage.getItem('hero-played') === '1';
  } catch {
    alreadyPlayed = false;
  }

  if (getSettings().reducedEffects || isBackForward || alreadyPlayed) {
    document.documentElement.dataset.heroStage = 'p64';
    hero.classList.add('hero-anim-play');
    return;
  }

  try {
    sessionStorage.setItem('hero-played', '1');
  } catch {
    // Ignore storage errors
  }

  hero.classList.add('hero-anim-pending');

  // 1. Progressive de-pixelation: 16 -> 34 -> 64 cells
  window.setTimeout(() => {
    document.documentElement.dataset.heroStage = 'p34';
  }, 300);
  window.setTimeout(() => {
    document.documentElement.dataset.heroStage = 'p64';
  }, 600);

  // 2. Role glyph scramble (600ms left-to-right)
  const roleEl = hero.querySelector<HTMLElement>('[data-role-scramble]');
  if (roleEl) {
    const final = roleEl.textContent ?? '';
    roleEl.style.display = 'inline-block';
    roleEl.style.minWidth = `${roleEl.getBoundingClientRect().width.toFixed(0)}px`;
    const start = performance.now();
    const dur = 600;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const locked = Math.floor(t * final.length);
      let out = '';
      for (let i = 0; i < final.length; i++) {
        const ch = final[i];
        if (i < locked || ch === ' ' || ch === '/') out += ch;
        else out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      roleEl.textContent = out;
      if (t < 1) requestAnimationFrame(step);
      else roleEl.textContent = final;
    };
    requestAnimationFrame(step);
  }

  // 3. Staggered highlights
  requestAnimationFrame(() => {
    hero.classList.remove('hero-anim-pending');
    hero.classList.add('hero-anim-play');
  });
}
