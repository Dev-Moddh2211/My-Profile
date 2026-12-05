import {
  evaluateMake24Expression,
  generateSolvableMake24Puzzle,
} from '../lib/lab/make24';

export function initMake24Widget(root: HTMLElement): void {
  const tilesEl = root.querySelector<HTMLElement>('[data-m24-tiles]');
  const opBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-m24-op]'));
  const undoBtn = root.querySelector<HTMLButtonElement>('[data-m24-undo]');
  const clearBtn = root.querySelector<HTMLButtonElement>('[data-m24-clear]');
  const form = root.querySelector<HTMLFormElement>('[data-m24-form]');
  const input = root.querySelector<HTMLInputElement>('[data-m24-input]');
  const feedbackEl = root.querySelector<HTMLElement>('[data-m24-feedback]');
  const hintBtn = root.querySelector<HTMLButtonElement>('[data-m24-hint]');
  const hintText = root.querySelector<HTMLElement>('[data-m24-hint-text]');
  const newBtn = root.querySelector<HTMLButtonElement>('[data-m24-new]');
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-m24-reset]');

  const attemptedEl = root.querySelector<HTMLElement>('[data-m24-attempted]');
  const solvedEl = root.querySelector<HTMLElement>('[data-m24-solved]');
  const streakEl = root.querySelector<HTMLElement>('[data-m24-streak]');

  if (!tilesEl || !input || !form) return;

  let numbers = [3, 3, 8, 8];
  let solution = '8 / (3 - 8 / 3)';
  let tokens: Array<{ label: string; tileIndex?: number }> = [];
  const usedTiles = new Set<number>();
  let hintLevel = 0;

  let attempted = 0;
  let solved = 0;
  let streak = 0;
  let currentSolved = false;

  const markExplored = () => {
    window.dispatchEvent(new CustomEvent('lab:explored', { detail: { id: 'exp-05' } }));
  };

  const updateScore = () => {
    if (attemptedEl) attemptedEl.textContent = String(attempted);
    if (solvedEl) solvedEl.textContent = String(solved);
    if (streakEl) streakEl.textContent = String(streak);
  };

  const syncInputFromTokens = () => {
    input.value = tokens.map((t) => t.label).join(' ');
  };

  const renderTiles = () => {
    const frag = document.createDocumentFragment();
    numbers.forEach((n, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'm24-tile';
      btn.textContent = String(n);
      btn.disabled = usedTiles.has(idx);
      btn.setAttribute('aria-label', `Number tile ${n}`);
      btn.addEventListener('click', () => {
        usedTiles.add(idx);
        tokens.push({ label: String(n), tileIndex: idx });
        syncInputFromTokens();
        renderTiles();
        markExplored();
      });
      frag.appendChild(btn);
    });
    tilesEl.replaceChildren(frag);
  };

  const loadPuzzle = (nextNums: number[], nextSol: string) => {
    numbers = nextNums;
    solution = nextSol;
    tokens = [];
    usedTiles.clear();
    hintLevel = 0;
    currentSolved = false;
    input.value = '';
    if (feedbackEl) {
      feedbackEl.textContent = '';
      feedbackEl.style.color = '';
    }
    if (hintBtn) hintBtn.textContent = 'Hint (0/3)';
    if (hintText) {
      hintText.hidden = true;
      hintText.textContent = '';
    }
    renderTiles();
  };

  opBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const op = btn.dataset.m24Op ?? '';
      tokens.push({ label: op });
      syncInputFromTokens();
      markExplored();
    });
  });

  undoBtn?.addEventListener('click', () => {
    const popped = tokens.pop();
    if (popped?.tileIndex !== undefined) {
      usedTiles.delete(popped.tileIndex);
      renderTiles();
    }
    syncInputFromTokens();
  });

  clearBtn?.addEventListener('click', () => {
    tokens = [];
    usedTiles.clear();
    input.value = '';
    renderTiles();
    if (feedbackEl) feedbackEl.textContent = '';
  });

  input.addEventListener('input', () => {
    // Allow direct typing without losing focus
    markExplored();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    markExplored();
    const res = evaluateMake24Expression(input.value, numbers);
    attempted += 1;
    if (res.valid) {
      if (!currentSolved) {
        solved += 1;
        streak += 1;
        currentSolved = true;
      }
      if (feedbackEl) {
        feedbackEl.textContent = `Exact! ${input.value.trim()} = 24`;
        feedbackEl.style.color = 'var(--accent)';
      }
    } else {
      streak = 0;
      if (feedbackEl) {
        feedbackEl.textContent = res.reason ?? 'Not quite 24.';
        feedbackEl.style.color = '#dc2626';
      }
    }
    updateScore();
  });

  hintBtn?.addEventListener('click', () => {
    markExplored();
    hintLevel = Math.min(3, hintLevel + 1);
    hintBtn.textContent = `Hint (${hintLevel}/3)`;
    if (!hintText) return;
    hintText.hidden = false;
    if (hintLevel === 1) {
      hintText.textContent = `Hint 1: Try pairing ${numbers[0]} and ${numbers[1]} or looking for a fraction / factor of 24.`;
    } else if (hintLevel === 2) {
      const firstOp = solution.match(/[+\-*/]/)?.[0] ?? '/';
      hintText.textContent = `Hint 2: One valid solution uses "${firstOp}" in its outer structure.`;
    } else {
      hintText.textContent = `Hint 3 (Solution): ${solution} = 24`;
    }
  });

  newBtn?.addEventListener('click', () => {
    const p = generateSolvableMake24Puzzle();
    loadPuzzle(p.numbers, p.solution);
  });

  resetBtn?.addEventListener('click', () => {
    attempted = 0;
    solved = 0;
    streak = 0;
    updateScore();
    loadPuzzle([3, 3, 8, 8], '8 / (3 - 8 / 3)');
  });

  loadPuzzle([3, 3, 8, 8], '8 / (3 - 8 / 3)');
  updateScore();
}
