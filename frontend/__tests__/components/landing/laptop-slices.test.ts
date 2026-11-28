import { describe, expect, it } from "vitest";
import {
  SLICE_BUDGET_MS,
  runSlices,
  type SliceClock,
} from "@/components/landing/sections/laptop/three/slices";

function fakeClock() {
  const state = {
    time: 0,
    queue: [] as Array<() => void>,
    slices: [] as number[],
  };
  const clock: SliceClock = {
    now: () => state.time,
    schedule: (run) => {
      state.queue.push(() => {
        const started = state.time;
        run();
        state.slices.push(state.time - started);
      });
    },
  };
  const flush = () => {
    while (state.queue.length) {
      state.queue.shift()!();
    }
  };
  return { state, clock, flush };
}

const stepCosting = (state: { time: number }, cost: number) => () => {
  state.time += cost;
};

describe("sliced scene build", () => {
  it("keeps every slice inside the budget and yields between slices", async () => {
    const { state, clock, flush } = fakeClock();
    const steps = Array.from({ length: 40 }, () => stepCosting(state, 3));
    const done = runSlices(steps, clock);
    flush();
    await done;
    expect(state.slices.length).toBeGreaterThan(5);
    expect(Math.max(...state.slices)).toBeLessThanOrEqual(SLICE_BUDGET_MS);
  });

  it("runs every step once and in order", async () => {
    const { state, clock, flush } = fakeClock();
    const order: number[] = [];
    const steps = [1, 2, 3, 4, 5].map((id) => () => {
      order.push(id);
      state.time += 4;
    });
    const done = runSlices(steps, clock);
    flush();
    await done;
    expect(order).toEqual([1, 2, 3, 4, 5]);
  });

  it("still runs a step that is longer than the budget, alone in its slice", async () => {
    const { state, clock, flush } = fakeClock();
    const done = runSlices(
      [stepCosting(state, 30), stepCosting(state, 2)],
      clock,
    );
    flush();
    await done;
    expect(state.slices).toEqual([30, 2]);
  });

  it("rejects and stops scheduling when a step throws", async () => {
    const { clock, flush, state } = fakeClock();
    const failing = () => {
      throw new Error("shader");
    };
    const done = runSlices([failing, stepCosting(state, 1)], clock);
    flush();
    await expect(done).rejects.toThrow("shader");
    expect(state.queue).toHaveLength(0);
  });
});
