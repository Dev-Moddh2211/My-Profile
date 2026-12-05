import {
  getSwitchTarget,
  pickHostReveal,
  playMontyHallTrial,
  simulateMontyHall,
  type DoorIndex,
} from '../lib/lab/monty-hall';

export function initMontyWidget(root: HTMLElement): void {
  const promptEl = root.querySelector<HTMLElement>('[data-monty-prompt]');
  const doorBtns = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-monty-door]')
  );
  const decisionRow = root.querySelector<HTMLElement>('[data-monty-decision]');
  const stayBtn = root.querySelector<HTMLButtonElement>('[data-monty-stay]');
  const switchBtn = root.querySelector<HTMLButtonElement>('[data-monty-switch]');
  const stayNumEl = root.querySelector<HTMLElement>('[data-monty-stay-num]');
  const switchNumEl = root.querySelector<HTMLElement>('[data-monty-switch-num]');
  const replayBtn = root.querySelector<HTMLButtonElement>('[data-monty-replay]');
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-monty-reset]');
  const simBtns = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-monty-sim]')
  );

  const totalEl = root.querySelector<HTMLElement>('[data-monty-total]');
  const stayCountsEl = root.querySelector<HTMLElement>('[data-monty-stay-counts]');
  const stayPctEl = root.querySelector<HTMLElement>('[data-monty-stay-pct]');
  const stayBarEl = root.querySelector<HTMLElement>('[data-monty-stay-bar]');
  const switchCountsEl = root.querySelector<HTMLElement>('[data-monty-switch-counts]');
  const switchPctEl = root.querySelector<HTMLElement>('[data-monty-switch-pct]');
  const switchBarEl = root.querySelector<HTMLElement>('[data-monty-switch-bar]');

  let stage: 'pick' | 'decide' | 'done' = 'pick';
  let prizeDoor: DoorIndex = 0;
  let initialChoice: DoorIndex | null = null;
  let hostRevealed: DoorIndex | null = null;
  let switchTarget: DoorIndex | null = null;

  let stayGames = 0;
  let stayWins = 0;
  let switchGames = 0;
  let switchWins = 0;

  const markExplored = () => {
    window.dispatchEvent(new CustomEvent('lab:explored', { detail: { id: 'exp-02' } }));
  };

  const updateStats = () => {
    const total = stayGames + switchGames;
    const stayPct = stayGames > 0 ? (stayWins / stayGames) * 100 : 0;
    const switchPct = switchGames > 0 ? (switchWins / switchGames) * 100 : 0;

    if (totalEl) totalEl.textContent = total.toLocaleString();
    if (stayCountsEl) stayCountsEl.textContent = `${stayWins} / ${stayGames}`;
    if (stayPctEl) stayPctEl.textContent = `${stayPct.toFixed(1)}%`;
    if (stayBarEl) stayBarEl.style.width = `${stayPct.toFixed(1)}%`;

    if (switchCountsEl) switchCountsEl.textContent = `${switchWins} / ${switchGames}`;
    if (switchPctEl) switchPctEl.textContent = `${switchPct.toFixed(1)}%`;
    if (switchBarEl) switchBarEl.style.width = `${switchPct.toFixed(1)}%`;
  };

  const resetRound = () => {
    stage = 'pick';
    prizeDoor = (Math.floor(Math.random() * 3) % 3) as DoorIndex;
    initialChoice = null;
    hostRevealed = null;
    switchTarget = null;
    if (decisionRow) decisionRow.hidden = true;
    if (promptEl) promptEl.textContent = 'Step 1: Pick one of the three doors.';

    doorBtns.forEach((btn, idx) => {
      btn.disabled = false;
      btn.classList.remove('is-picked', 'is-revealed-goat', 'is-winner');
      const icon = btn.querySelector(`[data-monty-icon="${idx}"]`);
      const tag = btn.querySelector(`[data-monty-tag="${idx}"]`);
      if (icon) icon.textContent = '?';
      if (tag) tag.textContent = 'Closed';
    });
  };

  doorBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (stage !== 'pick') return;
      const choice = Number(btn.dataset.montyDoor) as DoorIndex;
      initialChoice = choice;
      hostRevealed = pickHostReveal(prizeDoor, choice);
      switchTarget = getSwitchTarget(choice, hostRevealed);
      stage = 'decide';
      markExplored();

      doorBtns.forEach((b, idx) => {
        b.classList.toggle('is-picked', idx === choice);
        if (idx === hostRevealed) {
          b.disabled = true;
          b.classList.add('is-revealed-goat');
          const icon = b.querySelector(`[data-monty-icon="${idx}"]`);
          const tag = b.querySelector(`[data-monty-tag="${idx}"]`);
          if (icon) icon.textContent = 'Goat';
          if (tag) tag.textContent = 'Host revealed';
        }
      });

      if (stayNumEl) stayNumEl.textContent = String(choice + 1);
      if (switchNumEl) switchNumEl.textContent = String(switchTarget + 1);
      if (decisionRow) decisionRow.hidden = false;
      if (promptEl) {
        promptEl.textContent = `Host opened Door ${hostRevealed + 1} (goat). Stay with Door ${choice + 1} or switch to Door ${switchTarget + 1}?`;
      }
    });
  });

  const finishRound = (switched: boolean) => {
    if (stage !== 'decide' || initialChoice === null || switchTarget === null) return;
    stage = 'done';
    const finalChoice = switched ? switchTarget : initialChoice;
    const won = finalChoice === prizeDoor;

    if (switched) {
      switchGames += 1;
      if (won) switchWins += 1;
    } else {
      stayGames += 1;
      if (won) stayWins += 1;
    }

    if (decisionRow) decisionRow.hidden = true;
    doorBtns.forEach((b, idx) => {
      b.disabled = true;
      b.classList.toggle('is-picked', idx === finalChoice);
      b.classList.toggle('is-winner', idx === prizeDoor);
      const icon = b.querySelector(`[data-monty-icon="${idx}"]`);
      const tag = b.querySelector(`[data-monty-tag="${idx}"]`);
      if (icon) icon.textContent = idx === prizeDoor ? 'Prize' : 'Goat';
      if (tag) {
        tag.textContent =
          idx === finalChoice
            ? won
              ? 'Won!'
              : 'Lost'
            : idx === prizeDoor
              ? 'Prize'
              : 'Goat';
      }
    });

    if (promptEl) {
      promptEl.textContent = won
        ? `You ${switched ? 'switched' : 'stayed'} to Door ${finalChoice + 1} and won!`
        : `You ${switched ? 'switched' : 'stayed'} to Door ${finalChoice + 1} — prize was behind Door ${prizeDoor + 1}.`;
    }
    updateStats();
  };

  stayBtn?.addEventListener('click', () => finishRound(false));
  switchBtn?.addEventListener('click', () => finishRound(true));
  replayBtn?.addEventListener('click', resetRound);

  simBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const n = Number(btn.dataset.montySim) || 100;
      const half = Math.floor(n / 2);
      const stayRes = simulateMontyHall(half, false);
      const switchRes = simulateMontyHall(n - half, true);
      stayGames += stayRes.trials;
      stayWins += stayRes.wins;
      switchGames += switchRes.trials;
      switchWins += switchRes.wins;
      updateStats();
      markExplored();
      if (promptEl) {
        const last = playMontyHallTrial(0, true);
        promptEl.textContent = `Simulated ${n.toLocaleString()} real trials (${half} stay, ${n - half} switch). Switch win rate: ${switchRes.winRatePct.toFixed(1)}% (sample prize door ${last.prizeDoor + 1}).`;
      }
    });
  });

  resetBtn?.addEventListener('click', () => {
    stayGames = 0;
    stayWins = 0;
    switchGames = 0;
    switchWins = 0;
    updateStats();
    resetRound();
  });

  resetRound();
  updateStats();
}
