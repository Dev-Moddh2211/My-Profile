function scheduleIdle(fn: () => void): void {
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(fn, { timeout: 1500 });
  } else {
    globalThis.setTimeout(fn, 150);
  }
}

export function bootEnhancements(): void {
  const start = () => {
    scheduleIdle(() => {
      void import('./sound').then((m) => m.initSoundDelegation());
      void import('./hover-preview').then((m) => m.initHoverPreviews());
      void import('./moments-board').then((m) => m.initMomentsBoard());
      void import('./pet').then((m) => m.initPet());
      void import('./easter-eggs').then((m) => m.initEasterEggs());
    });
  };

  if (document.readyState === 'complete') {
    start();
  } else {
    window.addEventListener('load', start, { once: true });
  }
}
