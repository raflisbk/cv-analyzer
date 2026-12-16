import { describe, expect, it, vi } from "vitest";
import { paintLaptopScreen } from "@/components/landing/motion/laptop-screen";

function buildPanel(withPoster: boolean) {
  const panel = document.createElement("section");
  const screen = document.createElement("div");
  const anchor = document.createElement("div");
  anchor.dataset.laptopAnchor = "";
  panel.append(screen, anchor);
  if (withPoster) {
    const poster = document.createElement("img");
    poster.dataset.laptopPoster = "";
    panel.append(poster);
  }
  document.body.append(panel);
  return { panel, screen };
}

function spyWrites(...elements: HTMLElement[]) {
  return elements.map((element) => vi.spyOn(element.style, "setProperty"));
}

function writtenNames(spies: ReturnType<typeof spyWrites>) {
  return spies.flatMap((spy) => spy.mock.calls.map(([name]) => name));
}

describe("paintLaptopScreen", () => {
  it.each([false, true])(
    "writes no custom properties on the panel or screen (poster: %s)",
    (withPoster) => {
      const { panel, screen } = buildPanel(withPoster);
      const spies = spyWrites(panel, screen);
      paintLaptopScreen(panel, screen, 0.3, false);
      expect(writtenNames(spies).some((name) => name.startsWith("--"))).toBe(
        false,
      );
      expect(screen.style.transform).toContain("scale(");
      expect(screen.style.opacity).not.toBe("");
    },
  );

  it("writes the poster placement on the poster itself", () => {
    const { panel, screen } = buildPanel(true);
    paintLaptopScreen(panel, screen, 0.8, false);
    const poster = panel.querySelector<HTMLElement>("[data-laptop-poster]");
    expect(poster?.style.width).toBe("0px");
    expect(Number(poster?.style.opacity)).toBeCloseTo(2 / 3);
    expect(panel.getAttribute("style")).toBeNull();
  });

  it.each([false, true])(
    "writes nothing when painted twice with the same inputs (poster: %s)",
    (withPoster) => {
      const { panel, screen } = buildPanel(withPoster);
      paintLaptopScreen(panel, screen, 0.5, false);
      const poster = panel.querySelector<HTMLElement>("[data-laptop-poster]");
      const spies = spyWrites(
        ...[panel, screen, poster].filter((element) => element !== null),
      );
      paintLaptopScreen(panel, screen, 0.5, false);
      expect(writtenNames(spies)).toEqual([]);
    },
  );
});
