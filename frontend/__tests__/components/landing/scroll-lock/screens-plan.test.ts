import { describe, expect, it } from "vitest";
import { planScroll } from "@/components/landing/scroll-lock/plan";
import type { Block } from "@/components/landing/scroll-lock/sections";

const HEIGHT = 900;
const IDS = ["hero", "products", "report", "inside", "faq", "start"];

function screens(height: number): Block[] {
  const blocks = IDS.map((id, index) => ({
    id,
    top: index * height,
    bottom: (index + 1) * height,
    scrolls: false,
  }));
  const last = blocks[blocks.length - 1];
  return [
    ...blocks,
    { id: "footer", top: last.top + 525, bottom: last.bottom, scrolls: false },
  ];
}

const viewport = (height: number) => ({
  height,
  maxScroll: (IDS.length - 1) * height,
});

describe("one screen per section", () => {
  it.each([720, 900, 1080])(
    "lands every downward step on the next section top at %ipx",
    (height) => {
      const blocks = screens(height);
      IDS.slice(0, -1).forEach((id, index) => {
        const plan = planScroll(blocks, index * height, viewport(height), 1);
        expect(plan).toMatchObject({ kind: "move", to: (index + 1) * height });
        expect(plan).toMatchObject({
          anchor: { id: IDS[index + 1], edge: "top" },
        });
      });
    },
  );

  it.each([720, 900, 1080])(
    "lands every upward step on the previous section top at %ipx",
    (height) => {
      const blocks = screens(height);
      IDS.slice(1).forEach((id, index) => {
        const plan = planScroll(
          blocks,
          (index + 1) * height,
          viewport(height),
          -1,
        );
        expect(plan).toMatchObject({ kind: "move", to: index * height });
      });
    },
  );

  it("does nothing from the last screen when the footer shares it", () => {
    const blocks = screens(HEIGHT);
    const lastTop = (IDS.length - 1) * HEIGHT;
    expect(planScroll(blocks, lastTop, viewport(HEIGHT), 1)).toEqual({
      kind: "none",
    });
  });

  it("returns from the last screen to the section above", () => {
    const blocks = screens(HEIGHT);
    const lastTop = (IDS.length - 1) * HEIGHT;
    expect(planScroll(blocks, lastTop, viewport(HEIGHT), -1)).toMatchObject({
      kind: "move",
      to: lastTop - HEIGHT,
    });
  });
});
