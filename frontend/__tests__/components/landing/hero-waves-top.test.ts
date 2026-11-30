import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) =>
  readFileSync(`components/landing/hero/${path}`, "utf8");

const wavePathTops = () =>
  [...read("hero-waves.tsx").matchAll(/ d="([^"]+)"/g)].map((match) =>
    Math.min(
      ...[...match[1].matchAll(/-?\d+(?:\.\d+)?/g)]
        .map((n) => Number(n[0]))
        .filter((_, index) => index % 2 === 1),
    ),
  );

describe("hero waves reach the page top", () => {
  it("draws one wave above the hero box so it fills the chrome", () => {
    expect(Math.min(...wavePathTops())).toBeLessThanOrEqual(-200);
  });

  it("lets the waves svg paint outside the hero box", () => {
    expect(read("hero.module.css")).toMatch(
      /\.waves\s*\{[^}]*overflow:\s*visible/,
    );
  });

  it("clips the desktop hero horizontally only", () => {
    const hero = read("hero.module.css");
    expect(hero).toMatch(
      /@media \(min-width: 861px\)\s*\{\s*\.hero\s*\{[^}]*overflow:\s*clip visible/,
    );
    expect(hero).toMatch(/height:\s*100svh/);
  });

  it("keeps the announcement bar above the waves", () => {
    const announcement = read("hero-announcement.module.css");
    expect(announcement).toMatch(
      /@media \(min-width: 861px\)\s*\{\s*\.announcement\s*\{[^}]*z-index:\s*1/,
    );
  });
});
