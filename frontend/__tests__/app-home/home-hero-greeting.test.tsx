import { readFileSync } from "node:fs";
import { afterEach, expect, it } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import HomeHero from "@/components/app-home/home-hero";
import { useAuthStore } from "@/stores/auth-store";
import { withLocale } from "../i18n/with-locale";

afterEach(() => {
  cleanup();
  act(() => useAuthStore.getState().setUser(null));
});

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

it("mounts a new heading when the user name arrives instead of rewrapping the old one", () => {
  render(withLocale(<HomeHero />));
  const anonymous = screen.getByRole("heading", { level: 1 });
  act(() =>
    useAuthStore.getState().setUser({
      id: "u1",
      email: "samuel@example.com",
      name: "Samuel Hutapea",
      picture: null,
    }),
  );
  const named = screen.getByRole("heading", { level: 1 });
  expect(named).not.toBe(anonymous);
  expect(anonymous.isConnected).toBe(false);
  expect(named).toHaveTextContent("Hi Samuel, where should we start?");
});
