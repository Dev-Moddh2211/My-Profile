export function initMagneticButtons(): void {
  if (
    !window.matchMedia('(pointer: fine)').matches ||
    document.documentElement.dataset.motion === 'reduced'
  )
    return;
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((button) => {
    button.addEventListener(
      'pointermove',
      (event) => {
        const rect = button.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
        const y = ((event.clientY - rect.top) / rect.height - 0.5) * 12;
        button.style.setProperty('--mag-x', `${Math.max(-6, Math.min(6, x))}px`);
        button.style.setProperty('--mag-y', `${Math.max(-6, Math.min(6, y))}px`);
      },
      { passive: true }
    );
    button.addEventListener('pointerleave', () => {
      button.style.setProperty('--mag-x', '0px');
      button.style.setProperty('--mag-y', '0px');
    });
  });
}
