export interface SliceClock {
  schedule: (run: () => void) => void;
  now: () => number;
}

export const SLICE_BUDGET_MS = 8;

export const frameClock: SliceClock = {
  schedule: (run) => {
    requestAnimationFrame(() => run());
  },
  now: () => performance.now(),
};

export function runSlices(
  steps: Array<() => void>,
  clock: SliceClock = frameClock,
  budget = SLICE_BUDGET_MS,
) {
  return new Promise<void>((resolve, reject) => {
    let next = 0;
    const slice = () => {
      const started = clock.now();
      try {
        let cost = 0;
        while (next < steps.length && clock.now() - started + cost <= budget) {
          const before = clock.now();
          steps[next++]();
          cost = clock.now() - before;
        }
      } catch (error) {
        reject(error);
        return;
      }
      if (next < steps.length) {
        clock.schedule(slice);
      } else {
        resolve();
      }
    };
    clock.schedule(slice);
  });
}
