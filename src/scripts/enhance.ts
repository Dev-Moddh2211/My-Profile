function scheduleIdle(fn: () => void): void {
  if (typeof window.requestIdleCallback === 'function')
    window.requestIdleCallback(fn, { timeout: 1200 });
  else globalThis.setTimeout(fn, 120);
}

export function bootEnhancements(): void {
  const loadPalette = () => {
    void import('./command-palette').then((module) => {
      module.initCommandPalette();
      module.openCommandPalette();
    });
  };
  document.querySelectorAll('[data-command-trigger]').forEach((button) => {
    button.addEventListener('click', loadPalette, { once: true });
  });
  document.addEventListener('keydown', (event) => {
    const target = event.target;
    const editable =
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
    if (editable) return;
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      loadPalette();
    } else if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      loadPalette();
    }
  });

  const start = () => {
    if (
      !document.documentElement.dataset.motion?.includes('reduced') &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      document.documentElement.dataset.motionReady = 'true';
    }
    scheduleIdle(() => {
      void import('./hero-seq').then((module) => module.initHeroSequence());
      void import('./nav-chip').then((module) => module.initNavChip());
      void import('./sound').then((module) => module.initSoundDelegation());
      void import('./portrait-lens').then((module) => module.initPortraitLens());
      void import('./hover-preview').then((module) => module.initHoverPreviews());
      void import('./moments-board').then((module) => module.initMomentsBoard());
      void import('./pet').then((module) => module.initPet());
      void import('./dock').then((module) => module.initBottomDock());
      void import('./easter-eggs').then((module) => module.initEasterEggs());
      void import('./cursor-spotlight').then((module) => module.initCursorSpotlight());
      void import('./cursor-label').then((module) => module.initCursorLabel());
      void import('./nav-tooltip').then((module) => module.initNavTooltips());
      void import('./text-decode').then((module) => module.initTextDecode());
      void import('./magnetic-buttons').then((module) => module.initMagneticButtons());
      void import('./image-loading').then((module) => module.initImageLoading());
    });

    const switcher = document.querySelector<HTMLElement>('[data-project-switcher]');
    if (switcher) {
      let loaded = false;
      const load = () => {
        if (loaded) return;
        loaded = true;
        void import('./project-switcher').then((module) => module.initProjectSwitcher());
      };
      switcher.addEventListener('pointerenter', load, { once: true });
      switcher.addEventListener('focusin', load, { once: true });
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              load();
              observer.disconnect();
            }
          },
          { rootMargin: '700px 0px' }
        );
        observer.observe(switcher);
      } else load();
    }
  };

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
}
