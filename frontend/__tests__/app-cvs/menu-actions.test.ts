import { describe, expect, it } from "vitest";
import {
  menuActions,
  menuRoute,
  startsGroup,
} from "@/lib/app-cvs/menu-actions";
import { nameProblem } from "@/lib/app-cvs/rename-validation";

describe("menuActions", () => {
  it("offers every action on a complete CV", () => {
    expect(menuActions("high")).toHaveLength(8);
    expect(menuActions("low")).toEqual(menuActions("mid"));
  });
  it("offers delete only while processing", () => {
    expect(menuActions("run")).toEqual(["delete"]);
  });
  it("offers download original and delete on a failed CV", () => {
    expect(menuActions("fail")).toEqual(["downloadOriginal", "delete"]);
  });
  it("starts the manage group once, before rename or delete", () => {
    const complete = menuActions("high");
    const dividers = complete.filter((_, i) => startsGroup(complete, i));
    expect(dividers).toEqual(["rename"]);
    expect(startsGroup(menuActions("fail"), 1)).toBe(true);
    expect(startsGroup(menuActions("run"), 0)).toBe(false);
  });
  it("routes match and versions to the workspace tabs", () => {
    expect(menuRoute("match", "a b")).toBe(
      "/app/cvs/a%20b?view=editor&tab=match",
    );
    expect(menuRoute("versions", "x")).toBe(
      "/app/cvs/x?view=editor&tab=history",
    );
    expect(menuRoute("rename", "x")).toBeNull();
  });
});

describe("nameProblem", () => {
  it("rejects empty and whitespace names", () => {
    expect(nameProblem("   ")).toBe("empty");
  });
  it("rejects slashes and names over 120 characters", () => {
    expect(nameProblem("a/b")).toBe("invalid");
    expect(nameProblem("a\\b")).toBe("invalid");
    expect(nameProblem("x".repeat(121))).toBe("invalid");
  });
  it("accepts a normal name", () => {
    expect(nameProblem(" CV 2026.pdf ")).toBeNull();
    expect(nameProblem("x".repeat(120))).toBeNull();
  });
});
