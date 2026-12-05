import test from 'node:test';
import assert from 'node:assert/strict';

import { computeBayes, buildDeterministicGrid } from '../src/lib/lab/bayes.ts';
import {
  pickHostReveal,
  playMontyHallTrial,
  simulateMontyHall,
} from '../src/lib/lab/monty-hall.ts';
import {
  theoreticalBirthdayProb,
  runBirthdayTrial,
  simulateBirthdayTrials,
} from '../src/lib/lab/birthday.ts';
import {
  computeNimSum,
  isWinningPosition,
  findOptimalMove,
  chooseBotMove,
} from '../src/lib/lab/nim.ts';
import {
  evaluateMake24Expression,
  solveMake24,
  generateSolvableMake24Puzzle,
} from '../src/lib/lab/make24.ts';

test('Bayes: original preset 1000 / 1 in 100 / 90% / 90% yields exact 8.33%', () => {
  const res = computeBayes({
    populationSize: 1000,
    prevalenceDenominator: 100,
    sensitivityPct: 90,
    specificityPct: 90,
  });
  assert.equal(res.tp, 9);
  assert.equal(res.fn, 1);
  assert.equal(res.fp, 99);
  assert.equal(res.tn, 891);
  assert.equal(res.totalPositives, 108);
  assert.equal(res.hasFractionalRounding, false);
  assert.ok(Math.abs(res.ppvExactPct - 8.333333) < 0.01);

  const grid = buildDeterministicGrid(res);
  assert.equal(grid.length, 1000);
  assert.equal(grid.filter((c) => c === 'tp').length, 9);
  assert.equal(grid.filter((c) => c === 'fp').length, 99);
});

test('Bayes: fractional rounding preserves population sum N', () => {
  const res = computeBayes({
    populationSize: 1000,
    prevalenceDenominator: 75,
    sensitivityPct: 87,
    specificityPct: 93,
  });
  assert.equal(res.tp + res.fp + res.fn + res.tn, 1000);
  assert.equal(res.hasFractionalRounding, true);
});

test('Monty Hall: host never reveals prize or player choice', () => {
  for (let i = 0; i < 200; i++) {
    const prize = i % 3;
    const choice = (i * 2) % 3;
    const revealed = pickHostReveal(prize, choice);
    assert.notEqual(revealed, prize);
    assert.notEqual(revealed, choice);
  }

  const switchSim = simulateMontyHall(3000, true);
  const staySim = simulateMontyHall(3000, false);
  assert.ok(switchSim.winRatePct > 60 && switchSim.winRatePct < 73);
  assert.ok(staySim.winRatePct > 27 && staySim.winRatePct < 40);
  const single = playMontyHallTrial(0, true);
  assert.notEqual(single.hostRevealed, single.prizeDoor);
  assert.notEqual(single.hostRevealed, single.initialChoice);
});

test('Birthday Paradox: theoretical P(23) ~ 50.73% and simulation matches', () => {
  assert.equal(theoreticalBirthdayProb(1), 0);
  assert.equal(theoreticalBirthdayProb(366), 1);
  const p23 = theoreticalBirthdayProb(23) * 100;
  assert.ok(p23 > 50.5 && p23 < 51.0);

  const trial = runBirthdayTrial(366);
  assert.equal(trial.hasMatch, true);

  const sim = simulateBirthdayTrials(23, 2000);
  assert.ok(sim.ratePct > 45 && sim.ratePct < 57);
});

test('Nim: XOR sum, optimal move, and P/N-positions', () => {
  assert.equal(computeNimSum([3, 5, 7]), 1);
  assert.equal(isWinningPosition([3, 5, 7]), true);

  const move = findOptimalMove([3, 5, 7]);
  assert.ok(move !== null);
  const next = [3, 5, 7];
  next[move.pileIndex] = move.newSize;
  assert.equal(computeNimSum(next), 0);
  assert.equal(isWinningPosition(next), false);
  assert.equal(findOptimalMove(next), null);

  const botOnZero = chooseBotMove([1, 1, 0], 'optimal');
  assert.ok(botOnZero !== null);
});

test('Make 24: exact rational arithmetic handles 8 / (3 - 8/3) = 24 and rejects invalid', () => {
  const ok = evaluateMake24Expression('8 / (3 - 8 / 3)', [3, 3, 8, 8]);
  assert.equal(ok.valid, true);
  assert.equal(ok.formattedValue, '24');

  const divZero = evaluateMake24Expression('8 / (3 - 3) + 8', [3, 3, 8, 8]);
  assert.equal(divZero.valid, false);
  assert.match(divZero.reason, /zero/i);

  const wrongNums = evaluateMake24Expression('6 * 4', [3, 3, 8, 8]);
  assert.equal(wrongNums.valid, false);

  assert.equal(solveMake24([1, 1, 1, 1]), null);
  const puzzle = generateSolvableMake24Puzzle();
  assert.equal(puzzle.numbers.length, 4);
  assert.equal(evaluateMake24Expression(puzzle.solution, puzzle.numbers).valid, true);
});
