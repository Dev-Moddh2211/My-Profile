export type BayesCategory = 'tp' | 'fp' | 'fn' | 'tn';

export interface BayesInput {
  populationSize: number;
  prevalenceDenominator: number;
  sensitivityPct: number;
  specificityPct: number;
}

export interface BayesResult {
  populationSize: number;
  prevalenceDenominator: number;
  sensitivityPct: number;
  specificityPct: number;
  affectedExact: number;
  healthyExact: number;
  tpExact: number;
  fpExact: number;
  fnExact: number;
  tnExact: number;
  tp: number;
  fp: number;
  fn: number;
  tn: number;
  totalPositives: number;
  ppvExactPct: number;
  ppvDisplayedPct: number;
  hasFractionalRounding: boolean;
}

function roundCountsToSum(
  exacts: [number, number, number, number],
  targetSum: number
): [number, number, number, number] {
  const floors = exacts.map((v) => Math.floor(v)) as [number, number, number, number];
  let rem = targetSum - (floors[0] + floors[1] + floors[2] + floors[3]);
  const order = exacts
    .map((v, idx) => ({ idx, frac: v - floors[idx] }))
    .sort((a, b) => b.frac - a.frac);

  let k = 0;
  while (rem > 0 && k < order.length) {
    floors[order[k].idx] += 1;
    rem -= 1;
    k += 1;
  }
  return floors;
}

export function computeBayes(input: BayesInput): BayesResult {
  const N = Math.max(100, Math.round(input.populationSize));
  const denom = Math.max(2, Math.round(input.prevalenceDenominator));
  const sPct = Math.max(50, Math.min(100, input.sensitivityPct));
  const cPct = Math.max(50, Math.min(100, input.specificityPct));

  const p = 1 / denom;
  const s = sPct / 100;
  const c = cPct / 100;

  const affectedExact = N * p;
  const healthyExact = N * (1 - p);

  const tpExact = affectedExact * s;
  const fnExact = affectedExact * (1 - s);
  const fpExact = healthyExact * (1 - c);
  const tnExact = healthyExact * c;

  const [tp, fp, fn, tn] = roundCountsToSum([tpExact, fpExact, fnExact, tnExact], N);
  const totalPositives = tp + fp;
  const exactPositives = tpExact + fpExact;

  const ppvExactPct = exactPositives > 0 ? (tpExact / exactPositives) * 100 : 0;
  const ppvDisplayedPct = totalPositives > 0 ? (tp / totalPositives) * 100 : 0;

  const hasFractionalRounding =
    Math.abs(tpExact - tp) > 1e-6 ||
    Math.abs(fpExact - fp) > 1e-6 ||
    Math.abs(fnExact - fn) > 1e-6 ||
    Math.abs(tnExact - tn) > 1e-6;

  return {
    populationSize: N,
    prevalenceDenominator: denom,
    sensitivityPct: sPct,
    specificityPct: cPct,
    affectedExact,
    healthyExact,
    tpExact,
    fpExact,
    fnExact,
    tnExact,
    tp,
    fp,
    fn,
    tn,
    totalPositives,
    ppvExactPct,
    ppvDisplayedPct,
    hasFractionalRounding,
  };
}

export function buildDeterministicGrid(res: BayesResult): BayesCategory[] {
  const cells: BayesCategory[] = [];
  for (let i = 0; i < res.tp; i++) cells.push('tp');
  for (let i = 0; i < res.fn; i++) cells.push('fn');
  for (let i = 0; i < res.fp; i++) cells.push('fp');
  for (let i = 0; i < res.tn; i++) cells.push('tn');
  return cells;
}
