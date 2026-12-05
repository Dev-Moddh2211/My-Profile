export interface Frac {
  num: number;
  den: number;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

export function makeFrac(num: number, den = 1): Frac {
  if (den === 0) throw new Error('Division by zero');
  if (num === 0) return { num: 0, den: 1 };
  const sign = den < 0 ? -1 : 1;
  const g = gcd(num, den);
  return { num: (sign * num) / g, den: Math.abs(den) / g };
}

export function addFrac(a: Frac, b: Frac): Frac {
  return makeFrac(a.num * b.den + b.num * a.den, a.den * b.den);
}

export function subFrac(a: Frac, b: Frac): Frac {
  return makeFrac(a.num * b.den - b.num * a.den, a.den * b.den);
}

export function mulFrac(a: Frac, b: Frac): Frac {
  return makeFrac(a.num * b.num, a.den * b.den);
}

export function divFrac(a: Frac, b: Frac): Frac {
  if (b.num === 0) throw new Error('Division by zero');
  return makeFrac(a.num * b.den, a.den * b.num);
}

export function isFracEqualInt(a: Frac, target: number): boolean {
  return a.den === 1 && a.num === target;
}

export function formatFrac(a: Frac): string {
  return a.den === 1 ? String(a.num) : `${a.num}/${a.den}`;
}

export interface Make24Validation {
  valid: boolean;
  value?: Frac;
  formattedValue?: string;
  reason?: string;
}

export function evaluateMake24Expression(
  expr: string,
  targetNumbers: readonly number[]
): Make24Validation {
  const cleaned = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').trim();
  if (!cleaned) {
    return { valid: false, reason: 'Enter an expression using all four numbers.' };
  }
  if (!/^[0-9+\-*/()\s]+$/.test(cleaned)) {
    return {
      valid: false,
      reason: 'Only numbers, +, -, *, /, and parentheses are allowed.',
    };
  }

  const usedNumbers: number[] = [];
  let pos = 0;

  const skipWs = () => {
    while (pos < cleaned.length && /\s/.test(cleaned[pos])) pos++;
  };

  const parseExpr = (): Frac => {
    let left = parseTerm();
    while (true) {
      skipWs();
      const ch = cleaned[pos];
      if (ch === '+' || ch === '-') {
        pos++;
        const right = parseTerm();
        left = ch === '+' ? addFrac(left, right) : subFrac(left, right);
      } else {
        break;
      }
    }
    return left;
  };

  const parseTerm = (): Frac => {
    let left = parseFactor();
    while (true) {
      skipWs();
      const ch = cleaned[pos];
      if (ch === '*' || ch === '/') {
        pos++;
        const right = parseFactor();
        left = ch === '*' ? mulFrac(left, right) : divFrac(left, right);
      } else {
        break;
      }
    }
    return left;
  };

  const parseFactor = (): Frac => {
    skipWs();
    const ch = cleaned[pos];
    if (ch === '(') {
      pos++;
      const inner = parseExpr();
      skipWs();
      if (cleaned[pos] !== ')') {
        throw new Error('Missing closing parenthesis.');
      }
      pos++;
      return inner;
    }
    if (ch === '-') {
      pos++;
      const inner = parseFactor();
      return makeFrac(-inner.num, inner.den);
    }
    if (ch >= '0' && ch <= '9') {
      const start = pos;
      while (pos < cleaned.length && cleaned[pos] >= '0' && cleaned[pos] <= '9') pos++;
      const n = Number(cleaned.slice(start, pos));
      usedNumbers.push(n);
      return makeFrac(n, 1);
    }
    throw new Error('Invalid syntax in expression.');
  };

  let value: Frac;
  try {
    value = parseExpr();
    skipWs();
    if (pos !== cleaned.length) {
      return { valid: false, reason: 'Unexpected trailing characters in expression.' };
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid expression.';
    return {
      valid: false,
      reason: msg === 'Division by zero' ? 'Division by zero is not allowed.' : msg,
    };
  }

  const expectedSorted = [...targetNumbers].sort((a, b) => a - b);
  const usedSorted = [...usedNumbers].sort((a, b) => a - b);
  if (
    expectedSorted.length !== usedSorted.length ||
    expectedSorted.some((v, i) => v !== usedSorted[i])
  ) {
    return {
      valid: false,
      value,
      formattedValue: formatFrac(value),
      reason: `You must use each of [${targetNumbers.join(', ')}] exactly once.`,
    };
  }

  if (!isFracEqualInt(value, 24)) {
    return {
      valid: false,
      value,
      formattedValue: formatFrac(value),
      reason: `Evaluates to ${formatFrac(value)}, not 24.`,
    };
  }

  return { valid: true, value, formattedValue: '24' };
}

interface SearchNode {
  val: Frac;
  expr: string;
}

export function solveMake24(numbers: readonly number[]): string | null {
  const nodes: SearchNode[] = numbers.map((n) => ({
    val: makeFrac(n, 1),
    expr: String(n),
  }));

  const search = (items: SearchNode[]): string | null => {
    if (items.length === 1) {
      return isFracEqualInt(items[0].val, 24) ? items[0].expr : null;
    }

    for (let i = 0; i < items.length; i++) {
      for (let j = 0; j < items.length; j++) {
        if (i === j) continue;
        const rest = items.filter((_, idx) => idx !== i && idx !== j);
        const a = items[i];
        const b = items[j];

        const candidates: SearchNode[] = [
          { val: addFrac(a.val, b.val), expr: `(${a.expr} + ${b.expr})` },
          { val: subFrac(a.val, b.val), expr: `(${a.expr} - ${b.expr})` },
          { val: mulFrac(a.val, b.val), expr: `(${a.expr} * ${b.expr})` },
        ];
        if (b.val.num !== 0) {
          candidates.push({
            val: divFrac(a.val, b.val),
            expr: `(${a.expr} / ${b.expr})`,
          });
        }

        for (const cand of candidates) {
          const sol = search([...rest, cand]);
          if (sol) return sol;
        }
      }
    }
    return null;
  };

  const raw = search(nodes);
  if (!raw) return null;
  return raw.startsWith('(') && raw.endsWith(')') ? raw.slice(1, -1) : raw;
}

const CURATED_PUZZLES: number[][] = [
  [3, 3, 8, 8],
  [1, 3, 4, 6],
  [1, 5, 5, 5],
  [2, 3, 5, 12],
  [4, 4, 7, 7],
  [2, 2, 6, 8],
  [1, 4, 5, 6],
  [3, 4, 6, 8],
];

export function generateSolvableMake24Puzzle(rng: () => number = Math.random): {
  numbers: number[];
  solution: string;
} {
  for (let attempt = 0; attempt < 40; attempt++) {
    const nums = Array.from({ length: 4 }, () => 1 + (Math.floor(rng() * 9) % 9));
    const sol = solveMake24(nums);
    if (sol) return { numbers: nums, solution: sol };
  }
  const fallback =
    CURATED_PUZZLES[Math.floor(rng() * CURATED_PUZZLES.length) % CURATED_PUZZLES.length];
  return { numbers: [...fallback], solution: solveMake24(fallback) ?? '8 / (3 - 8 / 3)' };
}
