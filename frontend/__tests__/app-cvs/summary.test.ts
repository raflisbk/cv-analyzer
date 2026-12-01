import { describe, expect, it } from "vitest";
import { summarize } from "@/lib/app-cvs/summary";
import { makeCv } from "./fixtures";

describe("summarize", () => {
  it("averages only scored CVs", () => {
    const cvs = [
      makeCv({ score: 77 }),
      makeCv({ score: 70 }),
      makeCv({ score: null }),
    ];
    expect(summarize(cvs)).toEqual({ count: 2, average: 74 });
  });
  it("returns null when no CV has a score", () => {
    expect(summarize([makeCv({ score: null })])).toBeNull();
    expect(summarize([])).toBeNull();
  });
});
