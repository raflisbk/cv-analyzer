import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { I18nProvider } from "@/components/i18n/i18n-provider";
import { ThemeProvider } from "@/components/theme/theme-provider";
import AppHeader from "@/components/app-shell/app-header";
import AccountMenu from "@/components/landing/navbar/account-menu";
import { isWhiteSurfaceRoute } from "@/components/app-shell/chat-route";
import { useAuthStore } from "@/stores/auth-store";

let pathname = "/app/cvs";
vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

const user = { id: "u1", email: "a@b.co", name: "Rafli", picture: null };

function wrap(children: React.ReactNode) {
  return (
    <QueryClientProvider client={new QueryClient()}>
      <ThemeProvider initialTheme="light">
        <I18nProvider initialLocale="en">{children}</I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

function renderHeaderAt(path: string) {
  pathname = path;
  return render(
    wrap(
      <AppHeader
        openDrawer={vi.fn()}
        drawerOpen={false}
        newChat={vi.fn()}
        whiteSurface={isWhiteSurfaceRoute(path)}
      />,
    ),
  );
}

function logoSources(container: HTMLElement) {
  return Array.from(container.querySelectorAll("a img")).map((img) =>
    img.getAttribute("src"),
  );
}

beforeEach(() => useAuthStore.setState({ user, isHydrated: true }));
afterEach(() => useAuthStore.setState({ user: null, isHydrated: false }));

it("uses the light and ink lockups on /app/cvs like chat", () => {
  const cvs = logoSources(renderHeaderAt("/app/cvs").container);
  expect(cvs.some((src) => src?.endsWith("on-light.svg"))).toBe(true);
  expect(cvs.some((src) => src?.endsWith("on-ink.svg"))).toBe(true);
  expect(cvs.some((src) => src?.endsWith("on-red.svg"))).toBe(false);
});

it("matches the chat lockups exactly", () => {
  const cvs = logoSources(renderHeaderAt("/app/cvs").container);
  const chat = logoSources(renderHeaderAt("/app").container);
  expect(cvs).toEqual(chat);
});

it("keeps the red lockup on non-white routes", () => {
  const reports = logoSources(renderHeaderAt("/app/reports").container);
  expect(reports.some((src) => src?.endsWith("on-red.svg"))).toBe(true);
  expect(reports.some((src) => src?.endsWith("on-light.svg"))).toBe(false);
});

it("flags the account menu light on a white surface", () => {
  const { container } = renderHeaderAt("/app/cvs");
  expect(container.querySelector('[data-surface="light"]')).not.toBeNull();
});

it("does not flag the account menu on non-white routes", () => {
  const { container } = renderHeaderAt("/app/reports");
  expect(container.querySelector("[data-surface]")).toBeNull();
});

it("does not flag the landing account menu and keeps the landing tile", () => {
  const { container } = render(wrap(<AccountMenu user={user} />));
  expect(container.querySelector("[data-surface]")).toBeNull();
  expect(
    screen.getByRole("menuitem", { name: /My workspace/, hidden: true }),
  ).toBeTruthy();
});

it("has no workspace tile in the app menu on a white surface", () => {
  renderHeaderAt("/app/cvs");
  expect(
    screen.queryByRole("menuitem", { name: /CVs|workspace/i, hidden: true }),
  ).toBeNull();
});
