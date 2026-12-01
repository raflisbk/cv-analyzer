import { describe, expect, it } from "vitest";
import { filterAndSort } from "@/lib/app-cvs/filter-sort";
import { makeCv } from "./fixtures";

const cvs = [
  makeCv({
    jobId: "a",
    fileName: "Beta.pdf",
    score: 60,
    updatedAt: "2026-01-01T00:00:00Z",
  }),
  makeCv({
    jobId: "b",
    fileName: "alpha.pdf",
    score: 90,
    updatedAt: "2026-03-01T00:00:00Z",
    targetRole: "Chef",
  }),
  makeCv({
    jobId: "c",
    fileName: "Gamma.pdf",
    score: null,
    updatedAt: "2026-02-01T00:00:00Z",
    targetRole: null,
  }),
];

const ids = (sort: "new" | "score" | "name", query = "") =>
  filterAndSort(cvs, query, sort).map((cv) => cv.jobId);

describe("filterAndSort", () => {
  it("sorts newest first", () => {
    expect(ids("new")).toEqual(["b", "c", "a"]);
  });
  it("sorts by highest score with unscored last", () => {
    expect(ids("score")).toEqual(["b", "a", "c"]);
  });
  it("sorts by name A to Z", () => {
    expect(ids("name")).toEqual(["b", "a", "c"]);
  });
  it("searches the file name case-insensitively", () => {
    expect(ids("new", "GAMMA")).toEqual(["c"]);
  });
  it("searches the role", () => {
    expect(ids("new", "chef")).toEqual(["b"]);
  });
  it("returns nothing when no CV matches", () => {
    expect(ids("new", "zzz")).toEqual([]);
  });
  it("does not mutate the input", () => {
    filterAndSort(cvs, "", "score");
    expect(cvs.map((cv) => cv.jobId)).toEqual(["a", "b", "c"]);
  });
});
