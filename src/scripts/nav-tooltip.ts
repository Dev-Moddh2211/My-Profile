export function initNavTooltips(): void {
  const nav = document.querySelector<HTMLElement>('.pill-nav');
  if (!nav || !window.matchMedia('(pointer: fine)').matches) return;
  const tooltip = document.createElement('div');
  tooltip.className = 'nav-tooltip mono';
  tooltip.setAttribute('aria-hidden', 'true');
  document.body.append(tooltip);
  const style = document.createElement('style');
  style.textContent =
    '.nav-tooltip{position:fixed;z-index:70;pointer-events:none;opacity:0;transform:translate(-50%,4px);padding:5px 8px;border:1px solid var(--border);background:var(--bg-elevated);color:var(--text-secondary);font-size:10px;transition:opacity 140ms ease,transform 140ms ease}.nav-tooltip.is-visible{opacity:1;transform:translate(-50%,0)}';
  document.head.append(style);
  let timer = 0;
  let lastLeave = 0;
  let current: HTMLElement | null = null;
  const show = (target: HTMLElement, delay: number) => {
    window.clearTimeout(timer);
    current = target;
    timer = window.setTimeout(() => {
      const label =
        target.querySelector('span')?.textContent?.trim() ??
        target.textContent?.trim() ??
        '';
      const shortcut = target.querySelector('kbd')?.textContent?.trim();
      tooltip.textContent = shortcut ? `${label} · ${shortcut}` : label;
      const rect = target.getBoundingClientRect();
      tooltip.style.left = `${rect.left + rect.width / 2}px`;
      tooltip.style.top = `${rect.bottom + 8}px`;
      tooltip.classList.add('is-visible');
    }, delay);
  };
  nav.addEventListener('pointerover', (event) => {
    const target = (event.target as Element | null)?.closest<HTMLElement>('.pill-item');
    if (target) show(target, Date.now() - lastLeave < 300 ? 0 : 400);
  });
  nav.addEventListener('pointerout', (event) => {
    const from = (event.target as Element | null)?.closest<HTMLElement>('.pill-item');
    const to = (event.relatedTarget as Element | null)?.closest<HTMLElement>(
      '.pill-item'
    );
    if (from && from !== to) {
      lastLeave = Date.now();
      window.clearTimeout(timer);
      tooltip.classList.remove('is-visible');
    }
  });
  nav.addEventListener('focusin', (event) => {
    const target = (event.target as Element | null)?.closest<HTMLElement>('.pill-item');
    if (target) show(target, 400);
  });
  nav.addEventListener('focusout', () => {
    window.clearTimeout(timer);
    tooltip.classList.remove('is-visible');
  });
  window.addEventListener(
    'resize',
    () => {
      if (current?.matches(':hover')) show(current, 0);
    },
    { passive: true }
  );
}
