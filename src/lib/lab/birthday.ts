export interface BirthdayTrialResult {
  birthdays: number[];
  hasMatch: boolean;
  matchingDays: number[];
  matchingIndices: Set<number>;
}

export interface BirthdaySimSummary {
  trials: number;
  matches: number;
  ratePct: number;
}

export function theoreticalBirthdayProb(n: number, days = 365): number {
  if (n < 2) return 0;
  if (n > days) return 1;
  let noMatchProb = 1;
  for (let i = 0; i < n; i++) {
    noMatchProb *= (days - i) / days;
  }
  return 1 - noMatchProb;
}

export function runBirthdayTrial(
  n: number,
  days = 365,
  rng: () => number = Math.random
): BirthdayTrialResult {
  const count = Math.max(2, Math.min(365, Math.round(n)));
  const birthdays: number[] = [];
  const byDay = new Map<number, number[]>();

  for (let i = 0; i < count; i++) {
    const day = Math.floor(rng() * days) % days;
    birthdays.push(day);
    const list = byDay.get(day);
    if (list) list.push(i);
    else byDay.set(day, [i]);
  }

  const matchingDays: number[] = [];
  const matchingIndices = new Set<number>();
  for (const [day, idxs] of byDay.entries()) {
    if (idxs.length >= 2) {
      matchingDays.push(day);
      for (const idx of idxs) matchingIndices.add(idx);
    }
  }

  return {
    birthdays,
    hasMatch: matchingDays.length > 0,
    matchingDays,
    matchingIndices,
  };
}

export function simulateBirthdayTrials(
  n: number,
  trials: number,
  days = 365,
  rng: () => number = Math.random
): BirthdaySimSummary {
  const tCount = Math.max(1, Math.round(trials));
  let matches = 0;
  for (let i = 0; i < tCount; i++) {
    if (runBirthdayTrial(n, days, rng).hasMatch) matches += 1;
  }
  return {
    trials: tCount,
    matches,
    ratePct: (matches / tCount) * 100,
  };
}

export function formatDayOfYear(dayIndex: number): string {
  const monthDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  let rem = ((dayIndex % 365) + 365) % 365;
  for (let m = 0; m < 12; m++) {
    if (rem < monthDays[m]) {
      return `${monthNames[m]} ${rem + 1}`;
    }
    rem -= monthDays[m];
  }
  return 'Dec 31';
}
