import {
  chooseBotMove,
  computeNimSum,
  findOptimalMove,
  isWinningPosition,
  toBinaryRows,
  type NimMode,
} from '../lib/lab/nim';

export function initNimWidget(root: HTMLElement): void {
  const pilesContainer = root.querySelector<HTMLElement>('[data-nim-piles]');
  const statusEl = root.querySelector<HTMLElement>('[data-nim-status]');
  const hintBtn = root.querySelector<HTMLButtonElement>('[data-nim-hint]');
  const hintBox = root.querySelector<HTMLElement>('[data-nim-hint-box]');
  const newBtn = root.querySelector<HTMLButtonElement>('[data-nim-new]');
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-nim-reset]');
  const modeBtns = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-nim-mode]')
  );
  const xorTable = root.querySelector<HTMLElement>('[data-nim-xor-table]');

  if (!pilesContainer) return;

  let piles = [3, 5, 7];
  let mode: NimMode = 'optimal';
  let playerTurn = true;
  let gameOver = false;
  let selectedPile: number | null = null;
  let botTimer: number | null = null;

  const markExplored = () => {
    window.dispatchEvent(new CustomEvent('lab:explored', { detail: { id: 'exp-04' } }));
  };

  const updateXorTable = () => {
    if (!xorTable) return;
    const rows = toBinaryRows(piles, 4);
    const nimSum = computeNimSum(piles);
    const sumBin = nimSum.toString(2).padStart(4, '0');
    const lines = piles.map(
      (n, i) => `Pile ${i + 1} (${String(n).padStart(2, ' ')}): ${rows[i]}`
    );
    lines.push('──────────────────');
    lines.push(
      `XOR sum    : ${sumBin}  (= ${nimSum}${nimSum === 0 ? ', P-position' : ', N-position'})`
    );
    xorTable.textContent = lines.join('\n');
  };

  const updateHintBox = () => {
    if (!hintBox || hintBox.hidden) return;
    const nimSum = computeNimSum(piles);
    const winning = isWinningPosition(piles);
    const opt = findOptimalMove(piles);
    const moveText = opt
      ? `Suggested move: remove ${opt.removeCount} from Pile ${opt.pileIndex + 1} (leaving ${opt.newSize}).`
      : 'No forced winning move exists (position is already a P-position).';
    hintBox.textContent = `Piles: [${piles.join(', ')}] · nim-sum = ${nimSum} (${winning ? 'N-position: winning' : 'P-position: losing under optimal play'}). ${moveText}`;
  };

  const render = () => {
    const frag = document.createDocumentFragment();
    piles.forEach((count, pileIdx) => {
      const card = document.createElement('div');
      card.className = `nim-pile${selectedPile === pileIdx ? ' is-selected' : ''}`;

      const head = document.createElement('div');
      head.className = 'pile-head';
      head.innerHTML = `<span>Pile ${pileIdx + 1}</span><strong>${count}</strong>`;
      card.appendChild(head);

      const stonesWrap = document.createElement('div');
      stonesWrap.className = 'stones-wrap';
      for (let s = 1; s <= count; s++) {
        const takeCount = count - s + 1;
        const stone = document.createElement('button');
        stone.type = 'button';
        stone.className = 'stone-btn';
        stone.textContent = String(s);
        stone.disabled = !playerTurn || gameOver;
        stone.setAttribute(
          'aria-label',
          `Pile ${pileIdx + 1}: remove ${takeCount} stone${takeCount > 1 ? 's' : ''}`
        );
        stone.addEventListener('click', () => handlePlayerMove(pileIdx, takeCount));
        stonesWrap.appendChild(stone);
      }
      card.appendChild(stonesWrap);

      const takeRow = document.createElement('div');
      takeRow.className = 'pile-take-row';
      [1, 2, count].forEach((amt, idx) => {
        if (amt <= 0 || amt > count || (idx === 2 && (amt === 1 || amt === 2))) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lab-btn mono';
        btn.textContent = idx === 2 ? `All (${amt})` : `-${amt}`;
        btn.disabled = !playerTurn || gameOver;
        btn.addEventListener('click', () => handlePlayerMove(pileIdx, amt));
        takeRow.appendChild(btn);
      });
      card.appendChild(takeRow);
      frag.appendChild(card);
    });

    pilesContainer.replaceChildren(frag);
    updateXorTable();
    updateHintBox();
  };

  const isAllEmpty = () => piles.every((p) => p === 0);

  const handlePlayerMove = (pileIdx: number, removeCount: number) => {
    if (!playerTurn || gameOver) return;
    if (pileIdx < 0 || pileIdx >= piles.length) return;
    if (removeCount < 1 || removeCount > piles[pileIdx]) return;

    markExplored();
    selectedPile = pileIdx;
    piles[pileIdx] -= removeCount;

    if (isAllEmpty()) {
      gameOver = true;
      if (statusEl) statusEl.textContent = 'You took the last stone — you win!';
      render();
      return;
    }

    playerTurn = false;
    if (statusEl) statusEl.textContent = 'Bot is thinking...';
    render();

    if (botTimer) window.clearTimeout(botTimer);
    botTimer = window.setTimeout(() => {
      const move = chooseBotMove(piles, mode);
      if (move) {
        selectedPile = move.pileIndex;
        piles[move.pileIndex] = move.newSize;
        if (isAllEmpty()) {
          gameOver = true;
          if (statusEl) {
            statusEl.textContent = `Bot removed ${move.removeCount} from Pile ${move.pileIndex + 1} and took the last stone — Bot wins.`;
          }
          render();
          return;
        }
        playerTurn = true;
        if (statusEl) {
          statusEl.textContent = `Bot removed ${move.removeCount} from Pile ${move.pileIndex + 1}. Your turn!`;
        }
      }
      render();
    }, 340);
  };

  const startGame = (nextPiles: number[]) => {
    if (botTimer) window.clearTimeout(botTimer);
    piles = [...nextPiles];
    playerTurn = true;
    gameOver = false;
    selectedPile = null;
    if (hintBox) hintBox.hidden = true;
    if (statusEl)
      statusEl.textContent = 'Your turn — remove 1 or more stones from any single pile.';
    render();
  };

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.nimMode === 'beginner' ? 'beginner' : 'optimal';
      modeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });

  hintBtn?.addEventListener('click', () => {
    if (!hintBox) return;
    hintBox.hidden = !hintBox.hidden;
    updateHintBox();
    markExplored();
  });

  newBtn?.addEventListener('click', () => {
    const randomPiles = [
      2 + Math.floor(Math.random() * 4),
      4 + Math.floor(Math.random() * 4),
      5 + Math.floor(Math.random() * 5),
    ];
    startGame(randomPiles);
  });

  resetBtn?.addEventListener('click', () => startGame([3, 5, 7]));

  startGame([3, 5, 7]);
}
