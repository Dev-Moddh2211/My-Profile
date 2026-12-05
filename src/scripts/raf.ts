export type RafTask = (now: number, dt: number) => void;

const tasks = new Set<RafTask>();
let frameId: number | null = null;
let lastTime = 0;

function tick(now: number): void {
  if (document.hidden || tasks.size === 0) {
    frameId = null;
    return;
  }
  const dt = lastTime ? Math.min(50, now - lastTime) : 16;
  lastTime = now;
  for (const fn of tasks) {
    fn(now, dt);
  }
  if (tasks.size > 0 && !document.hidden) {
    frameId = requestAnimationFrame(tick);
  } else {
    frameId = null;
  }
}

function ensureRunning(): void {
  if (frameId === null && tasks.size > 0 && !document.hidden) {
    lastTime = performance.now();
    frameId = requestAnimationFrame(tick);
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden && frameId !== null) {
    cancelAnimationFrame(frameId);
    frameId = null;
  } else if (!document.hidden) {
    ensureRunning();
  }
});

export function registerRaf(fn: RafTask): () => void {
  tasks.add(fn);
  ensureRunning();
  return () => {
    tasks.delete(fn);
  };
}
