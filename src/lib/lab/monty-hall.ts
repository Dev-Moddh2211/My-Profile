export type DoorIndex = 0 | 1 | 2;

export interface MontyHallTrial {
  prizeDoor: DoorIndex;
  initialChoice: DoorIndex;
  hostRevealed: DoorIndex;
  switchDoorTarget: DoorIndex;
  switched: boolean;
  finalChoice: DoorIndex;
  won: boolean;
}

export interface MontyHallSimResult {
  trials: number;
  wins: number;
  winRatePct: number;
}

const DOORS: DoorIndex[] = [0, 1, 2];

export function pickHostReveal(
  prizeDoor: DoorIndex,
  initialChoice: DoorIndex,
  rng: () => number = Math.random
): DoorIndex {
  const eligible = DOORS.filter((d) => d !== prizeDoor && d !== initialChoice);
  if (eligible.length === 1) return eligible[0];
  const idx = Math.floor(rng() * eligible.length) % eligible.length;
  return eligible[idx];
}

export function getSwitchTarget(
  initialChoice: DoorIndex,
  hostRevealed: DoorIndex
): DoorIndex {
  const other = DOORS.find((d) => d !== initialChoice && d !== hostRevealed);
  return other ?? initialChoice;
}

export function playMontyHallTrial(
  initialChoice: DoorIndex,
  switched: boolean,
  rng: () => number = Math.random
): MontyHallTrial {
  const prizeDoor = (Math.floor(rng() * 3) % 3) as DoorIndex;
  const hostRevealed = pickHostReveal(prizeDoor, initialChoice, rng);
  const switchDoorTarget = getSwitchTarget(initialChoice, hostRevealed);
  const finalChoice = switched ? switchDoorTarget : initialChoice;
  return {
    prizeDoor,
    initialChoice,
    hostRevealed,
    switchDoorTarget,
    switched,
    finalChoice,
    won: finalChoice === prizeDoor,
  };
}

export function simulateMontyHall(
  trials: number,
  switched: boolean,
  rng: () => number = Math.random
): MontyHallSimResult {
  const count = Math.max(1, Math.round(trials));
  let wins = 0;
  for (let i = 0; i < count; i++) {
    const initial = (Math.floor(rng() * 3) % 3) as DoorIndex;
    const trial = playMontyHallTrial(initial, switched, rng);
    if (trial.won) wins += 1;
  }
  return {
    trials: count,
    wins,
    winRatePct: (wins / count) * 100,
  };
}
