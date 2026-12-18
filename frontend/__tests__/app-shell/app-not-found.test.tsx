import { existsSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { withLocale } from "../i18n/with-locale";
import AppNotFound from "@/app/app/not-found";
import AppUnknownRoute from "@/app/app/[...slug]/page";

const notFound = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ notFound }));

describe("app 404", () => {
  it("links back to the app home in English", () => {
    render(withLocale(<AppNotFound />));
    expect(
      screen.getByRole("heading", { level: 1, name: "Page not found" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute(
      "href",
      "/app",
    );
  });

  it("speaks Indonesian when the locale is id", () => {
    render(withLocale(<AppNotFound />, "id"));
    expect(
      screen.getByRole("heading", { name: "Halaman tidak ketemu" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Balik ke beranda" }),
    ).toHaveAttribute("href", "/app");
  });

  it("sends unknown app paths to the app not-found boundary", () => {
    AppUnknownRoute();
    expect(notFound).toHaveBeenCalledTimes(1);
  });

  it("keeps the named app routes beside the catch-all", () => {
    for (const page of [
      "app/app/page.tsx",
      "app/app/chat/[conversation_id]/page.tsx",
      "app/app/cvs/page.tsx",
      "app/app/cvs/[job_id]/page.tsx",
      "app/app/reports/page.tsx",
    ]) {
      expect(existsSync(page)).toBe(true);
    }
  });
});
