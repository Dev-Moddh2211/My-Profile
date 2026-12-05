import { releaseBalloons } from './balloons';
import { playSound } from './sound';

export function initNimWidget(root: HTMLElement): void {
  const pilesWrap = root.querySelector<HTMLElement>('[data-nim="piles"]');
  const statusEl = root.querySelector<HTMLElement>('[data-nim="status"]');
  const hintBtn = root.querySelector<HTMLButtonElement>('[data-nim="hint"]');
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-nim="reset"]');
  if (!pilesWrap || !statusEl) return;

  let piles = [3, 5, 7];
  let gameOver = false;
  let busy = false;

  const nimSum = () => piles[0] ^ piles[1] ^ piles[2];

  const render = () => {
    pilesWrap.innerHTML = '';
    piles.forEach((count, idx) => {
      const row = document.createElement('div');
      row.className = 'nim-pile';

      const label = document.createElement('span');
      label.className = 'mono';
      label.textContent = `Pile ${idx + 1} (${count})`;
      row.appendChild(label);

      const btns = document.createElement('div');
      btns.className = 'cluster';
      for (let take = 1; take <= count; take++) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ctrl-btn mono';
        b.textContent = `-${take}`;
        b.disabled = gameOver || busy;
        b.setAttribute('aria-label', `Take ${take} from Pile ${idx + 1}`);
        b.addEventListener('click', () => playerMove(idx, take));
        btns.appendChild(b);
      }
      row.appendChild(btns);
      pilesWrap.appendChild(row);
    });
  };

  const botMove = () => {
    const xor = nimSum();
    let chosenIdx = piles.findIndex((p) => p > 0);
    let remove = 1;

    if (xor !== 0) {
      for (let i = 0; i < piles.length; i++) {
        const target = piles[i] ^ xor;
        if (target < piles[i]) {
          chosenIdx = i;
          remove = piles[i] - target;
          break;
        }
      }
    }

    piles[chosenIdx] -= remove;
    busy = false;

    if (piles.every((p) => p === 0)) {
      gameOver = true;
      statusEl.textContent = `Bot took ${remove} from Pile ${chosenIdx + 1}. Wrong Answer — Bot wins!`;
      playSound('bad');
    } else {
      statusEl.textContent = `Bot took ${remove} from Pile ${chosenIdx + 1}. Your turn.`;
    }
    render();
  };

  const playerMove = (idx: number, take: number) => {
    if (gameOver || busy || piles[idx] < take) return;
    piles[idx] -= take;
    playSound('pop');

    if (piles.every((p) => p === 0)) {
      gameOver = true;
      statusEl.textContent = 'Accepted ✓ You beat the optimal bot!';
      playSound('ok');
      releaseBalloons();
      render();
      return;
    }

    busy = true;
    statusEl.textContent = 'Bot is thinking...';
    render();
    window.setTimeout(botMove, 220);
  };

  hintBtn?.addEventListener('click', () => {
    const xor = nimSum();
    statusEl.textContent =
      xor === 0
        ? `Current nim-sum (XOR) = 0 (P-position: any move leaves a winning state for the opponent).`
        : `Current nim-sum (XOR) = ${xor} (N-position: reduce one pile so the new XOR becomes 0).`;
  });

  resetBtn?.addEventListener('click', () => {
    piles = [3, 5, 7];
    gameOver = false;
    busy = false;
    statusEl.textContent = 'Your turn. Remove 1 or more stones from any single pile.';
    render();
  });

  render();
}
