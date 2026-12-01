import { describe, expect, it } from "vitest";
import { paperBand, progressPercent } from "@/lib/app-cvs/band";
import { makeCv } from "./fixtures";

describe("paperBand", () => {
  it.each([
    [100, "high"],
    [75, "high"],
    [74, "mid"],
    [65, "mid"],
    [64, "low"],
    [0, "low"],
  ])("maps score %s to %s", (score, band) => {
    expect(paperBand(makeCv({ score }))).toBe(band);
  });
  it("maps a failed job to fail whatever its score", () => {
    expect(paperBand(makeCv({ status: "failed", score: 90 }))).toBe("fail");
  });
  it("maps an unfinished job to run", () => {
    expect(paperBand(makeCv({ status: "analyzing", score: null }))).toBe("run");
  });
  it("treats a complete job without a score as low", () => {
    expect(paperBand(makeCv({ score: null }))).toBe("low");
  });
});

describe("progressPercent", () => {
  it("grows with the pipeline stage", () => {
    expect(progressPercent("analyzing")).toBeGreaterThan(
      progressPercent("extracting"),
    );
  });
  it("falls back for an unknown stage", () => {
    expect(progressPercent("mystery")).toBe(10);
  });
});
