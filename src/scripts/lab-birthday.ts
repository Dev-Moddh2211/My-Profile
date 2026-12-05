import {
  formatDayOfYear,
  runBirthdayTrial,
  simulateBirthdayTrials,
  theoreticalBirthdayProb,
} from '../lib/lab/birthday';

export function initBirthdayWidget(root: HTMLElement): void {
  const guessForm = root.querySelector<HTMLFormElement>('[data-bday-guess-form]');
  const guessInput = root.querySelector<HTMLInputElement>('[data-bday-guess-input]');
  const feedbackEl = root.querySelector<HTMLElement>('[data-bday-feedback]');
  const explorer = root.querySelector<HTMLElement>('[data-bday-explorer]');

  const nInput = root.querySelector<HTMLInputElement>('[data-bday-n]');
  const nValEl = root.querySelector<HTMLElement>('[data-bday-n-val]');
  const theoryEl = root.querySelector<HTMLElement>('[data-bday-theory]');
  const simRateEl = root.querySelector<HTMLElement>('[data-bday-sim-rate]');
  const trialsEl = root.querySelector<HTMLElement>('[data-bday-trials]');
  const lastEl = root.querySelector<HTMLElement>('[data-bday-last]');
  const peopleGrid = root.querySelector<HTMLElement>('[data-bday-people]');

  const curvePath = root.querySelector<SVGPathElement>('[data-bday-curve]');
  const dot23 = root.querySelector<SVGCircleElement>('[data-bday-dot-23]');
  const dotCur = root.querySelector<SVGCircleElement>('[data-bday-dot-cur]');

  const runBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-bday-run]'));
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-bday-reset]');

  if (!nInput || !peopleGrid || !explorer) return;

  let totalTrials = 0;
  let totalMatches = 0;

  const markExplored = () => {
    window.dispatchEvent(new CustomEvent('lab:explored', { detail: { id: 'exp-03' } }));
  };

  // Map n in [2..100] -> SVG x in [30..405], prob in [0..1] -> y in [125..15]
  const mapX = (n: number) => 30 + ((n - 2) / 98) * 375;
  const mapY = (p: number) => 125 - p * 110;

  const drawCurve = (currentN: number) => {
    if (curvePath) {
      const pts: string[] = [];
      for (let k = 2; k <= 100; k += 2) {
        const x = mapX(k).toFixed(1);
        const y = mapY(theoreticalBirthdayProb(k)).toFixed(1);
        pts.push(`${k === 2 ? 'M' : 'L'}${x},${y}`);
      }
      curvePath.setAttribute('d', pts.join(' '));
    }
    if (dot23) {
      dot23.setAttribute('cx', mapX(23).toFixed(1));
      dot23.setAttribute('cy', mapY(theoreticalBirthdayProb(23)).toFixed(1));
    }
    if (dotCur) {
      dotCur.setAttribute('cx', mapX(currentN).toFixed(1));
      dotCur.setAttribute('cy', mapY(theoreticalBirthdayProb(currentN)).toFixed(1));
    }
  };

  const renderPeople = (n: number, trial?: ReturnType<typeof runBirthdayTrial>) => {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < n; i++) {
      const dot = document.createElement('span');
      dot.className = 'person-dot';
      if (trial?.matchingIndices.has(i)) {
        dot.classList.add('is-match');
        dot.textContent = '★';
        dot.title = `Person ${i + 1}: ${formatDayOfYear(trial.birthdays[i])} (match!)`;
      } else if (trial) {
        dot.title = `Person ${i + 1}: ${formatDayOfYear(trial.birthdays[i])}`;
      }
      frag.appendChild(dot);
    }
    peopleGrid.replaceChildren(frag);
  };

  const updateTheory = (n: number) => {
    if (nValEl) nValEl.textContent = `${n} people`;
    if (theoryEl)
      theoryEl.textContent = `${(theoreticalBirthdayProb(n) * 100).toFixed(2)}%`;
    drawCurve(n);
  };

  guessForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const g = Number(guessInput?.value);
    if (feedbackEl) {
      feedbackEl.textContent =
        g === 23
          ? 'Exact! Only 23 people are needed (50.73%).'
          : `You guessed ${g}. The surprising answer is just 23 people (50.73%)!`;
    }
    explorer.hidden = false;
    markExplored();
    const t = runBirthdayTrial(Number(nInput.value));
    totalTrials += 1;
    if (t.hasMatch) totalMatches += 1;
    renderPeople(Number(nInput.value), t);
    if (trialsEl) trialsEl.textContent = '1';
    if (simRateEl) simRateEl.textContent = t.hasMatch ? '100.0%' : '0.0%';
    if (lastEl) {
      lastEl.textContent = t.hasMatch
        ? `Match (${formatDayOfYear(t.matchingDays[0])})`
        : 'No match';
    }
  });

  nInput.addEventListener('input', () => {
    const n = Number(nInput.value);
    totalTrials = 0;
    totalMatches = 0;
    if (trialsEl) trialsEl.textContent = '0';
    if (simRateEl) simRateEl.textContent = '—';
    if (lastEl) lastEl.textContent = 'Ready';
    updateTheory(n);
    renderPeople(n);
  });

  runBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const count = Number(btn.dataset.bdayRun) || 1;
      const n = Number(nInput.value);
      const lastTrial = runBirthdayTrial(n);
      if (count === 1) {
        totalTrials += 1;
        if (lastTrial.hasMatch) totalMatches += 1;
      } else {
        const sim = simulateBirthdayTrials(n, count);
        totalTrials += sim.trials;
        totalMatches += sim.matches;
      }
      renderPeople(n, lastTrial);
      if (trialsEl) trialsEl.textContent = totalTrials.toLocaleString();
      if (simRateEl) {
        simRateEl.textContent = `${((totalMatches / totalTrials) * 100).toFixed(1)}%`;
      }
      if (lastEl) {
        lastEl.textContent = lastTrial.hasMatch
          ? `Match (${formatDayOfYear(lastTrial.matchingDays[0])})`
          : 'No match';
      }
      markExplored();
    });
  });

  resetBtn?.addEventListener('click', () => {
    nInput.value = '23';
    totalTrials = 0;
    totalMatches = 0;
    if (trialsEl) trialsEl.textContent = '0';
    if (simRateEl) simRateEl.textContent = '—';
    if (lastEl) lastEl.textContent = 'Ready';
    updateTheory(23);
    renderPeople(23);
  });

  updateTheory(23);
  renderPeople(23);
}
