const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789/·';

export function initHeroSequence(): void {
  const hero = document.querySelector<HTMLElement>('.hero');
  if (!hero) return;

  if (document.documentElement.dataset.intro !== 'play') return;

  // 2. Role glyph scramble (600ms left-to-right)
  const roleEl = hero.querySelector<HTMLElement>('[data-role-scramble]');
  if (roleEl && !window.matchMedia('(max-width: 560px)').matches) {
    const final = roleEl.textContent ?? '';
    const speed =
      Number.parseFloat(document.documentElement.dataset.introSpeed ?? '1') || 1;
    const start = performance.now() + 200 * speed;
    const dur = 600 * speed;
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
    window.setTimeout(() => requestAnimationFrame(step), 200 * speed);
  }
}
