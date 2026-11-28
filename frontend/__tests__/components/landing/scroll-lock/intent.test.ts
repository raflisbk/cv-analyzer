import { describe, expect, it } from "vitest";
import { createIntent } from "@/components/landing/scroll-lock/intent";

function setup() {
  const clock = { now: 1000 };
  return { clock, intent: createIntent(() => clock.now) };
}

describe("createIntent", () => {
  it("ignores a delta below the threshold", () => {
    const { intent } = setup();
    expect(intent.push(30)).toBe(0);
  });

  it("fires once a deliberate delta reaches the threshold", () => {
    const { intent } = setup();
    expect(intent.push(40)).toBe(1);
    expect(intent.push(-100)).toBe(-1);
  });

  it("accumulates small deltas that arrive together", () => {
    const { clock, intent } = setup();
    expect(intent.push(15)).toBe(0);
    clock.now += 50;
    expect(intent.push(15)).toBe(0);
    clock.now += 50;
    expect(intent.push(15)).toBe(1);
  });

  it("forgets deltas after the idle window", () => {
    const { clock, intent } = setup();
    intent.push(30);
    clock.now += 400;
    expect(intent.push(30)).toBe(0);
  });

  it("restarts when the direction flips", () => {
    const { intent } = setup();
    intent.push(30);
    expect(intent.push(-30)).toBe(0);
  });

  it("stays held for the requested time", () => {
    const { clock, intent } = setup();
    intent.hold(600);
    expect(intent.held()).toBe(true);
    clock.now += 601;
    expect(intent.held()).toBe(false);
  });

  it("stays held while a wheel stream keeps arriving after the hold", () => {
    const { clock, intent } = setup();
    intent.see();
    intent.hold(600);
    for (let tick = 0; tick < 20; tick++) {
      clock.now += 100;
      intent.see();
    }
    expect(intent.held()).toBe(true);
  });

  it("releases once the wheel stream pauses past the hold", () => {
    const { clock, intent } = setup();
    intent.hold(600);
    clock.now += 800;
    intent.see();
    expect(intent.held()).toBe(false);
  });
});
