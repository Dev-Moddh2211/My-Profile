export interface SiteSettings {
  pet: boolean;
  sound: boolean;
  hoverPreviews: boolean;
  dock: boolean;
  reducedEffects: boolean;
}

type Listener = (settings: SiteSettings) => void;

const KEY = 'site-settings';
const listeners = new Set<Listener>();

function osPrefersReduced(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function loadSettings(): SiteSettings {
  const defaults: SiteSettings = {
    pet: true,
    sound: false,
    hoverPreviews: true,
    dock: true,
    reducedEffects: osPrefersReduced(),
  };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<SiteSettings>;
    return {
      pet: typeof parsed.pet === 'boolean' ? parsed.pet : defaults.pet,
      sound: typeof parsed.sound === 'boolean' ? parsed.sound : defaults.sound,
      hoverPreviews:
        typeof parsed.hoverPreviews === 'boolean'
          ? parsed.hoverPreviews
          : defaults.hoverPreviews,
      dock: typeof parsed.dock === 'boolean' ? parsed.dock : defaults.dock,
      reducedEffects:
        typeof parsed.reducedEffects === 'boolean'
          ? parsed.reducedEffects
          : defaults.reducedEffects,
    };
  } catch {
    return defaults;
  }
}

let state: SiteSettings = loadSettings();

function applySideEffects(next: SiteSettings): void {
  if (next.reducedEffects) {
    document.documentElement.dataset.motion = 'reduced';
  } else {
    delete document.documentElement.dataset.motion;
  }
}

applySideEffects(state);

export function getSettings(): SiteSettings {
  return { ...state };
}

export function updateSettings(patch: Partial<SiteSettings>): SiteSettings {
  state = { ...state, ...patch };
  applySideEffects(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
  for (const fn of listeners) fn(getSettings());
  return getSettings();
}

export function subscribeSettings(fn: Listener): () => void {
  listeners.add(fn);
  fn(getSettings());
  return () => listeners.delete(fn);
}
