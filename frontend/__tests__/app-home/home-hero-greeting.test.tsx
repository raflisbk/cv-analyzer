import { readFileSync } from "node:fs";
import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import HomeHero from "@/components/app-home/home-hero";
import { withLocale } from "../i18n/with-locale";

afterEach(cleanup);

const css = readFileSync("components/app-home/home-hero.module.css", "utf8");

it("reserves two greeting lines so the late user name cannot grow the hero", () => {
  expect(css).toMatch(/\.greeting\s*\{\s*min-height:\s*2lh/);
});

it("puts the reserved greeting class on the hero heading", () => {
  render(withLocale(<HomeHero />));
  expect(screen.getByRole("heading", { level: 1 }).className).toMatch(
    /greeting/,
  );
});
