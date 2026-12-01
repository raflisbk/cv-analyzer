import { describe, expect, it } from "vitest";
import { reportDetailFixture } from "@/lib/app-api/fixtures/report-detail";
import {
  bulletCounts,
  reportRailFigures,
  reportSectionIndex,
  weakestSection,
} from "@/lib/app-report/sections";
import { lastWordSlot, splitHighlight } from "@/lib/app-report/highlight";

describe("report section helpers", () => {
  it("resolves section ids from query values and hashes", () => {
    expect(reportSectionIndex("ats")).toBe(6);
    expect(reportSectionIndex("#report-history")).toBe(7);
    expect(reportSectionIndex("nope")).toBe(-1);
    expect(reportSectionIndex(null)).toBe(-1);
  });
  it("derives every rail figure from the report data", () => {
    const data = reportDetailFixture;
    const figures = Object.fromEntries(
      reportRailFigures(data).map((item) => [item.id, item]),
    );
    const weak = bulletCounts(data.bullets).weak;
    expect(figures.overview.count).toBe(data.score);
    expect(figures.scores.count).toBe(
      Math.min(...data.dimensions.map((item) => item.score)),
    );
    expect(figures.bullets).toEqual({
      id: "bullets",
      count: weak,
      attention: weak > 0,
    });
    expect(figures.keywords.count).toBe(data.keywords.missing.length);
    expect(figures.ats.count).toBe(data.ats.score);
    expect(figures.history.count).toBe(data.projectedScore);
  });
  it("flags empty sections and returns no weakest section without data", () => {
    const data = {
      ...reportDetailFixture,
      sections: [
        { name: "Projects", score: 0, note: "" },
        { name: "Skills", score: 80, note: "" },
      ],
    };
    expect(weakestSection(data)?.name).toBe("Projects");
    const sections = reportRailFigures(data).find(
      (item) => item.id === "sections",
    );
    expect(sections).toEqual({ id: "sections", count: 1, attention: true });
    expect(weakestSection({ ...data, sections: [] })).toBeNull();
  });
});

describe("highlight helpers", () => {
  it("splits a translated title around the highlight slot", () => {
    expect(splitHighlight("Could reach {hl}")).toEqual(["Could reach ", ""]);
    expect(splitHighlight("Plain title")).toEqual(["Plain title"]);
  });
  it("moves the last word of a sentence into the slot", () => {
    expect(lastWordSlot("Good, not yet strong.")).toEqual({
      template: "Good, not yet {hl}",
      word: "strong",
    });
    expect(lastWordSlot("Strong")).toEqual({
      template: "{hl}",
      word: "Strong",
    });
  });
});
