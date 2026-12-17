import { beforeEach, describe, expect, it } from "vitest";
import { paintLaptop } from "@/components/landing/motion/laptop";
import { LAPTOP_PROGRESS_EVENT } from "@/components/landing/sections/laptop/three/progress-event";
import { laptopProgress } from "@/lib/landing-laptop";

function mountPanel() {
  document.body.innerHTML = `
    <section id="panel">
      <div data-laptop-text></div>
      <div data-laptop-screen><div data-laptop-scene></div></div>
    </section>`;
  return document.getElementById("panel")!;
}

beforeEach(() => {
  document.body.innerHTML = "";
});

describe("paintLaptop attributes", () => {
  it("keeps the scene marker attribute off the panel so scene selectors are not invalidated each tick", () => {
    const panel = mountPanel();
    paintLaptop(panel, 0.5);
    expect(panel.hasAttribute("data-laptop-scene")).toBe(false);
    expect(document.querySelectorAll("[data-laptop-scene]")).toHaveLength(1);
  });

  it("still reports the scene progress to the canvas through the progress event", () => {
    const panel = mountPanel();
    const scenes: number[] = [];
    panel.addEventListener(LAPTOP_PROGRESS_EVENT, (event) =>
      scenes.push((event as CustomEvent<{ scene: number }>).detail.scene),
    );
    paintLaptop(panel, 0.5);
    expect(scenes).toEqual([laptopProgress(0.5).scene]);
    expect(panel.dataset.laptopProgress).toBe("0.500");
  });
});
