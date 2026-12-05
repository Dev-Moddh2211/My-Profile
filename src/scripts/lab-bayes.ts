import { buildDeterministicGrid, computeBayes } from '../lib/lab/bayes';

const PRESETS: Record<string, { sens: number; spec: number; prev: number }> = {
  original: { sens: 90, spec: 90, prev: 100 },
  accurate: { sens: 99, spec: 99, prev: 100 },
  rare: { sens: 95, spec: 95, prev: 500 },
  common: { sens: 90, spec: 90, prev: 10 },
};

const PRESET_ORDER = ['original', 'accurate', 'rare', 'common'];

export function initBayesWidget(root: HTMLElement): void {
  const explorer = root.querySelector<HTMLElement>('[data-bayes-explorer]');
  const feedback = root.querySelector<HTMLElement>('[data-bayes-feedback]');
  const guessBtns = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-bayes-guess]')
  );

  const sensInput = root.querySelector<HTMLInputElement>('[data-bayes-sens]');
  const specInput = root.querySelector<HTMLInputElement>('[data-bayes-spec]');
  const prevInput = root.querySelector<HTMLInputElement>('[data-bayes-prev]');

  const sensVal = root.querySelector<HTMLElement>('[data-bayes-sens-val]');
  const specVal = root.querySelector<HTMLElement>('[data-bayes-spec-val]');
  const prevVal = root.querySelector<HTMLElement>('[data-bayes-prev-val]');

  const ppvEl = root.querySelector<HTMLElement>('[data-bayes-ppv]');
  const tpEl = root.querySelector<HTMLElement>('[data-bayes-tp]');
  const fpEl = root.querySelector<HTMLElement>('[data-bayes-fp]');
  const fnEl = root.querySelector<HTMLElement>('[data-bayes-fn]');
  const tnEl = root.querySelector<HTMLElement>('[data-bayes-tn]');

  const legTp = root.querySelector<HTMLElement>('[data-bayes-leg-tp]');
  const legFp = root.querySelector<HTMLElement>('[data-bayes-leg-fp]');
  const legFn = root.querySelector<HTMLElement>('[data-bayes-leg-fn]');
  const legTn = root.querySelector<HTMLElement>('[data-bayes-leg-tn]');

  const roundingNote = root.querySelector<HTMLElement>('[data-bayes-rounding]');
  const gridEl = root.querySelector<HTMLElement>('[data-bayes-grid]');
  const presetBtns = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-bayes-preset]')
  );
  const nextBtn = root.querySelector<HTMLButtonElement>('[data-bayes-next]');
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-bayes-reset]');

  if (!explorer || !gridEl || !sensInput || !specInput || !prevInput) return;

  let presetIdx = 0;

  // Build 1,000 cells once and update data-cat deterministically on change
  const cells: HTMLSpanElement[] = [];
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 1000; i++) {
    const cell = document.createElement('span');
    cell.className = 'pop-cell';
    cell.dataset.cat = 'tn';
    cells.push(cell);
    frag.appendChild(cell);
  }
  gridEl.appendChild(frag);

  const render = () => {
    const sens = Number(sensInput.value);
    const spec = Number(specInput.value);
    const prev = Number(prevInput.value);

    if (sensVal) sensVal.textContent = `${sens}%`;
    if (specVal) specVal.textContent = `${spec}%`;
    if (prevVal) prevVal.textContent = `1 in ${prev}`;

    const res = computeBayes({
      populationSize: 1000,
      prevalenceDenominator: prev,
      sensitivityPct: sens,
      specificityPct: spec,
    });

    if (ppvEl) ppvEl.textContent = `${res.ppvExactPct.toFixed(2)}%`;
    if (tpEl) tpEl.textContent = String(res.tp);
    if (fpEl) fpEl.textContent = String(res.fp);
    if (fnEl) fnEl.textContent = String(res.fn);
    if (tnEl) tnEl.textContent = String(res.tn);

    if (legTp) legTp.textContent = String(res.tp);
    if (legFp) legFp.textContent = String(res.fp);
    if (legFn) legFn.textContent = String(res.fn);
    if (legTn) legTn.textContent = String(res.tn);

    if (roundingNote) roundingNote.hidden = !res.hasFractionalRounding;

    const cats = buildDeterministicGrid(res);
    for (let i = 0; i < cells.length; i++) {
      const nextCat = cats[i] ?? 'tn';
      if (cells[i].dataset.cat !== nextCat) {
        cells[i].dataset.cat = nextCat;
      }
    }
  };

  const applyPreset = (name: string) => {
    const p = PRESETS[name] ?? PRESETS.original;
    sensInput.value = String(p.sens);
    specInput.value = String(p.spec);
    prevInput.value = String(p.prev);
    presetBtns.forEach((b) =>
      b.classList.toggle('is-active', b.dataset.bayesPreset === name)
    );
    render();
  };

  const revealExplorer = () => {
    explorer.hidden = false;
    window.dispatchEvent(new CustomEvent('lab:explored', { detail: { id: 'exp-01' } }));
  };

  guessBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.bayesGuess;
      guessBtns.forEach((b) => {
        b.classList.remove('is-correct', 'is-wrong');
        if (b.dataset.bayesGuess === '8.33') b.classList.add('is-correct');
        else if (b === btn) b.classList.add('is-wrong');
      });
      if (feedback) {
        feedback.textContent =
          val === '8.33'
            ? 'Spot on: 9 / (9 + 99) = 8.33%. Explore the 1,000-person grid below.'
            : `You guessed ${val}%. The exact answer is 8.33% — here is why:`;
      }
      revealExplorer();
    });
  });

  [sensInput, specInput, prevInput].forEach((inp) => {
    inp.addEventListener('input', () => {
      presetBtns.forEach((b) => b.classList.remove('is-active'));
      render();
      revealExplorer();
    });
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.bayesPreset ?? 'original';
      presetIdx = Math.max(0, PRESET_ORDER.indexOf(name));
      applyPreset(name);
      revealExplorer();
    });
  });

  nextBtn?.addEventListener('click', () => {
    presetIdx = (presetIdx + 1) % PRESET_ORDER.length;
    applyPreset(PRESET_ORDER[presetIdx]);
    revealExplorer();
  });

  resetBtn?.addEventListener('click', () => {
    presetIdx = 0;
    applyPreset('original');
  });

  render();
}
