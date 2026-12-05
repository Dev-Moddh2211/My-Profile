function scheduleIdle(fn: () => void): void {
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(fn, { timeout: 1200 });
  } else {
    globalThis.setTimeout(fn, 120);
  }
}

export function bootEnhancements(): void {
  void import('./hero-seq').then((m) => m.initHeroSequence());
  void import('./nav-chip').then((m) => m.initNavChip());

  const start = () => {
    scheduleIdle(() => {
      void import('./sound').then((m) => m.initSoundDelegation());
      void import('./portrait-lens').then((m) => m.initPortraitLens());
      void import('./hover-preview').then((m) => m.initHoverPreviews());
      void import('./moments-board').then((m) => m.initMomentsBoard());
      void import('./pet').then((m) => m.initPet());
      void import('./dock').then((m) => m.initBottomDock());
      void import('./easter-eggs').then((m) => m.initEasterEggs());
    });
  };

  if (document.readyState === 'complete') {
    start();
  } else {
    window.addEventListener('load', start, { once: true });
  }
}
