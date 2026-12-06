const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/{}';

export function initTextDecode(): void {
  if (
    !window.matchMedia('(pointer: fine)').matches ||
    document.documentElement.dataset.motion === 'reduced'
  )
    return;
  document.addEventListener(
    'pointerover',
    (event) => {
      const target = (event.target as Element | null)?.closest<HTMLElement>(
        '.pill-kbd,.section-eyebrow,.section-eyebrow + h2,.mono-badge'
      );
      if (!target || target.dataset.decoded === 'true') return;
      target.dataset.decoded = 'true';
      const original = target.textContent ?? '';
      const start = performance.now();
      const scramble = (now: number) => {
        const p = Math.min(1, (now - start) / 280);
        const resolved = Math.floor(p * original.length);
        target.textContent = [...original]
          .map((char, index) => {
            if (index < resolved || char === ' ') return char;
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join('');
        if (p < 1) requestAnimationFrame(scramble);
        else target.textContent = original;
      };
      requestAnimationFrame(scramble);
    },
    { passive: true }
  );
}
