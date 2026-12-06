export function initCursorSpotlight(): void {
  if (!window.matchMedia('(pointer: fine)').matches) return;
  const targets = document.querySelectorAll<HTMLElement>(
    '[data-spotlight], [data-project-option]'
  );
  targets.forEach((target) => {
    target.dataset.spotlightReady = 'true';
    target.addEventListener(
      'pointermove',
      (event) => {
        const rect = target.getBoundingClientRect();
        target.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
        target.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
      },
      { passive: true }
    );
  });
}
