export function initListControls(): void {
  document.querySelectorAll<HTMLElement>('[data-list-controls]').forEach((wrap) => {
    const targetId = wrap.dataset.target;
    const container = targetId ? document.getElementById(targetId) : null;
    if (!container) return;

    const extras = Array.from(
      container.querySelectorAll<HTMLElement>('[data-extra="true"]')
    );
    const showBtn = wrap.querySelector<HTMLButtonElement>('[data-show-more]');
    const expandBtn = wrap.querySelector<HTMLButtonElement>('[data-expand-all]');

    if (extras.length > 0 && showBtn) {
      extras.forEach((el) => {
        el.hidden = true;
      });
      showBtn.hidden = false;
      showBtn.addEventListener('click', () => {
        extras.forEach((el) => {
          el.hidden = false;
        });
        showBtn.hidden = true;
      });
    }

    const details = Array.from(container.querySelectorAll<HTMLDetailsElement>('details'));
    if (details.length > 0 && expandBtn) {
      expandBtn.hidden = false;
      expandBtn.addEventListener('click', () => {
        const anyClosed = details.some((d) => !d.open);
        details.forEach((d) => {
          d.open = anyClosed;
        });
        expandBtn.textContent = anyClosed ? 'Collapse all' : 'Expand all';
        expandBtn.setAttribute('aria-pressed', String(anyClosed));
      });
    }
  });
}
