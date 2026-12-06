import { COMMAND_INDEX, type CommandIndexItem } from '../data/command-index';
import { getSettings, updateSettings } from './settings';

let initialized = false;
let selected = 0;
let filtered = COMMAND_INDEX;
let recent: string[] = [];

export function initCommandPalette(): void {
  if (initialized) return;
  const dialog = document.querySelector<HTMLDialogElement>('[data-command-dialog]');
  const input = document.querySelector<HTMLInputElement>('[data-command-input]');
  const results = document.querySelector<HTMLElement>('[data-command-results]');
  const empty = document.querySelector<HTMLElement>('[data-command-empty]');
  if (!dialog || !input || !results || !empty) return;
  let projectCommands: CommandIndexItem[] = [];
  try {
    projectCommands = JSON.parse(
      dialog.querySelector('[data-command-projects]')?.textContent ?? '[]'
    ) as CommandIndexItem[];
  } catch {
    projectCommands = [];
  }
  const commands = [...projectCommands, ...COMMAND_INDEX];
  initialized = true;
  try {
    recent = JSON.parse(localStorage.getItem('command-recent') ?? '[]') as string[];
  } catch {
    recent = [];
  }

  const render = (query = '') => {
    const q = query.trim().toLowerCase();
    const scored = commands
      .map((item, index) => {
        const haystack = `${item.title} ${item.detail} ${item.group}`.toLowerCase();
        const score = !q
          ? recent.includes(item.title)
            ? 0
            : index + 1
          : haystack.includes(q)
            ? haystack.indexOf(q)
            : (() => {
                let at = 0;
                for (const ch of q) {
                  at = haystack.indexOf(ch, at);
                  if (at < 0) return Infinity;
                  at++;
                }
                return at + 20;
              })();
        return { item, score };
      })
      .filter(({ score }) => Number.isFinite(score))
      .sort((a, b) => a.score - b.score)
      .slice(0, 12);
    filtered = scored.map(({ item }) => item);
    selected = Math.min(selected, Math.max(0, filtered.length - 1));
    results.replaceChildren();
    empty.hidden = filtered.length > 0;
    let group = '';
    filtered.forEach((item, index) => {
      if (item.group !== group) {
        group = item.group;
        const heading = document.createElement('div');
        heading.className = 'command-group-label';
        heading.textContent = group;
        results.append(heading);
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'command-option';
      button.setAttribute('role', 'option');
      button.setAttribute('aria-selected', String(index === selected));
      const title = document.createElement('span');
      title.textContent = item.title;
      const detail = document.createElement('small');
      detail.textContent = item.detail;
      button.append(title, detail);
      button.addEventListener('pointerenter', () => {
        selected = index;
        updateSelection();
      });
      button.addEventListener('click', () => execute(item));
      results.append(button);
    });
  };
  const updateSelection = () =>
    results
      .querySelectorAll('[role=option]')
      .forEach((option, i) =>
        option.setAttribute('aria-selected', String(i === selected))
      );
  const execute = async (item: CommandIndexItem) => {
    recent = [item.title, ...recent.filter((entry) => entry !== item.title)].slice(0, 5);
    try {
      localStorage.setItem('command-recent', JSON.stringify(recent));
    } catch {
      /* Storage may be blocked. */
    }
    dialog.close();
    if (item.action === 'theme')
      document.querySelector<HTMLButtonElement>('[data-theme-toggle]')?.click();
    else if (item.action === 'sound') updateSettings({ sound: !getSettings().sound });
    else if (item.action === 'pet') updateSettings({ pet: !getSettings().pet });
    else if (item.action === 'copy-email') {
      try {
        await navigator.clipboard.writeText(item.detail);
      } catch {
        window.location.href = `mailto:${item.detail}`;
      }
    } else if (item.href) window.location.href = item.href;
  };
  input.addEventListener('input', () => {
    selected = 0;
    render(input.value);
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      selected = Math.min(selected + 1, filtered.length - 1);
      updateSelection();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      selected = Math.max(0, selected - 1);
      updateSelection();
    } else if (event.key === 'Enter' && filtered[selected]) {
      event.preventDefault();
      void execute(filtered[selected]);
    }
  });
  dialog.addEventListener('close', () => {
    input.value = '';
    render();
  });
  render();
}

export function openCommandPalette(): void {
  const dialog = document.querySelector<HTMLDialogElement>('[data-command-dialog]');
  const input = document.querySelector<HTMLInputElement>('[data-command-input]');
  if (!dialog?.open) dialog?.showModal();
  input?.focus();
}
