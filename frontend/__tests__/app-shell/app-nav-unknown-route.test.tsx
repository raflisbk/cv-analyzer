import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { withLocale } from "../i18n/with-locale";
import AppNav from "@/components/app-shell/app-nav";

const route = vi.hoisted(() => ({ pathname: "/app" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));

afterEach(cleanup);

function renderAt(pathname: string) {
  route.pathname = pathname;
  const { container } = render(withLocale(<AppNav />));
  return {
    current: screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("aria-current") === "page")
      .map((link) => link.textContent),
    indicator: container.querySelector('[class*="indicator"]'),
  };
}

it.each([
  ["/app", "Chat"],
  ["/app/chat/abc", "Chat"],
  ["/app/cvs", "My CVs"],
  ["/app/cvs/job-1", "My CVs"],
  ["/app/reports", "Reports"],
])("marks %s as %s", (pathname, label) => {
  const { current, indicator } = renderAt(pathname);
  expect(current).toEqual([label]);
  expect(indicator).not.toBeNull();
});

it.each(["/app/xyz", "/app/cvsx", "/app/reports-old/1"])(
  "marks no pill and draws no indicator on the unknown route %s",
  (pathname) => {
    const { current, indicator } = renderAt(pathname);
    expect(current).toEqual([]);
    expect(indicator).toBeNull();
  },
);
