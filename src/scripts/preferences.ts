export type Theme = 'light' | 'dark';

const THEME_COLORS: Record<Theme, string> = {
  light: '#FAFAF8',
  dark: '#101010',
};

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function applyTheme(theme: Theme, persist = true): void {
  document.documentElement.dataset.theme = theme;
  if (persist) {
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) {
    meta.content = THEME_COLORS[theme];
  }

  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(theme === 'dark'));
    btn.setAttribute(
      'aria-label',
      theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
    );
  });
}

export function toggleTheme(): Theme {
  const next: Theme = getTheme() === 'dark' ? 'light' : 'dark';
  applyTheme(next, true);
  return next;
}

export function getReducedMotionPref(): boolean {
  try {
    return localStorage.getItem('motion') === 'reduced';
  } catch {
    return false;
  }
}

export function setReducedMotionPref(reduced: boolean): void {
  if (reduced) {
    document.documentElement.dataset.motion = 'reduced';
  } else {
    delete document.documentElement.dataset.motion;
  }
  try {
    localStorage.setItem('motion', reduced ? 'reduced' : 'auto');
  } catch {
    // Ignore storage errors
  }
}
