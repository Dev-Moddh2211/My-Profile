const ROUTE_MAP: Record<string, string> = {
  h: '/',
  p: '/projects',
  b: '/blog',
  l: '/lab',
  r: '/resume',
};

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

function depressKbd(key: string, then: () => void): void {
  const kbd = Array.from(document.querySelectorAll<HTMLElement>('.kbd')).find(
    (el) => el.textContent?.trim().toLowerCase() === key
  );
  if (!kbd) {
    then();
    return;
  }
  kbd.classList.add('is-depressed');
  window.setTimeout(() => {
    kbd.classList.remove('is-depressed');
    then();
  }, 120);
}

export function initShortcuts(onToggleTheme: () => void): void {
  document.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (isEditableTarget(event.target)) return;

    if (event.key === '?') {
      const dialog = document.getElementById(
        'shortcuts-dialog'
      ) as HTMLDialogElement | null;
      if (dialog) {
        event.preventDefault();
        if (dialog.open) dialog.close();
        else dialog.showModal();
      }
      return;
    }

    if (event.key === ',') {
      const settingsPopover = document.getElementById('settings-popover') as
        (HTMLElement & { togglePopover?: () => void }) | null;
      if (settingsPopover?.togglePopover) {
        event.preventDefault();
        settingsPopover.togglePopover();
      }
      return;
    }

    const key = event.key.toLowerCase();

    if (key === 't') {
      event.preventDefault();
      onToggleTheme();
      return;
    }

    if (key === 's') {
      const socialsPopover = document.getElementById('socials-popover') as
        (HTMLElement & { togglePopover?: () => void }) | null;
      if (socialsPopover?.togglePopover) {
        event.preventDefault();
        depressKbd('s', () => socialsPopover.togglePopover?.());
      }
      return;
    }

    const destination = ROUTE_MAP[key];
    if (destination && window.location.pathname !== destination) {
      event.preventDefault();
      depressKbd(key, () => window.location.assign(destination));
    }
  });
}
