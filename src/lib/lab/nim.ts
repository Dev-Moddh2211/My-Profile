export interface NimMove {
  pileIndex: number;
  removeCount: number;
  newSize: number;
}

export type NimMode = 'optimal' | 'beginner';

export function computeNimSum(piles: readonly number[]): number {
  return piles.reduce((acc, n) => acc ^ Math.max(0, Math.floor(n)), 0);
}

export function isWinningPosition(piles: readonly number[]): boolean {
  return computeNimSum(piles) !== 0;
}

export function findOptimalMove(piles: readonly number[]): NimMove | null {
  const nimSum = computeNimSum(piles);
  if (nimSum === 0) return null;

  for (let i = 0; i < piles.length; i++) {
    const target = piles[i] ^ nimSum;
    if (target < piles[i]) {
      return {
        pileIndex: i,
        removeCount: piles[i] - target,
        newSize: target,
      };
    }
  }
  return null;
}

export function getLegalMoves(piles: readonly number[]): NimMove[] {
  const moves: NimMove[] = [];
  for (let i = 0; i < piles.length; i++) {
    for (let remove = 1; remove <= piles[i]; remove++) {
      moves.push({
        pileIndex: i,
        removeCount: remove,
        newSize: piles[i] - remove,
      });
    }
  }
  return moves;
}

export function chooseBotMove(
  piles: readonly number[],
  mode: NimMode,
  rng: () => number = Math.random
): NimMove | null {
  const legal = getLegalMoves(piles);
  if (legal.length === 0) return null;

  const optimal = findOptimalMove(piles);
  if (mode === 'optimal') {
    if (optimal) return optimal;
    // Nim-sum is 0: no forced win exists; pick a legal move (preferring 1 stone to prolong)
    const singleMoves = legal.filter((m) => m.removeCount === 1);
    const pool = singleMoves.length > 0 ? singleMoves : legal;
    return pool[Math.floor(rng() * pool.length) % pool.length];
  }

  // Beginner mode: ~45% chance of making a non-optimal move when one exists
  if (optimal && rng() >= 0.45) {
    return optimal;
  }
  return legal[Math.floor(rng() * legal.length) % legal.length];
}

export function toBinaryRows(piles: readonly number[], bits = 4): string[] {
  return piles.map((n) => Math.max(0, Math.floor(n)).toString(2).padStart(bits, '0'));
}
