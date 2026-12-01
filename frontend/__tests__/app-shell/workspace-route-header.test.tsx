import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { I18nProvider } from "@/components/i18n/i18n-provider";
import { ThemeProvider } from "@/components/theme/theme-provider";
import AppShell from "@/components/app-shell/app-shell";
import { isWorkspaceRoute } from "@/components/app-shell/chat-route";

const nav = vi.hoisted(() => ({ pathname: "/app/cvs/job-1" }));

vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

afterEach(cleanup);

function renderShell(pathname: string) {
  nav.pathname = pathname;
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ThemeProvider initialTheme="light">
        <I18nProvider initialLocale="en">
          <AppShell>
            <p>page</p>
          </AppShell>
        </I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  );
}

it.each([
  ["/app/cvs/job-1", true],
  ["/app/cvs/job-1/", true],
  ["/app/cvs", false],
  ["/app/cvs/", false],
  ["/app/reports/job-1", false],
  [null, false],
])("isWorkspaceRoute(%s) is %s", (path, expected) => {
  expect(isWorkspaceRoute(path)).toBe(expected);
});

it("hides the global app header on a workspace route", () => {
  renderShell("/app/cvs/job-1");
  expect(screen.getByText("page")).toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "Chat history" }),
  ).not.toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "Open Pathy's help" }),
  ).toBeInTheDocument();
});

it.each(["/app/cvs", "/app/reports", "/app"])(
  "keeps the global app header on %s",
  (pathname) => {
    renderShell(pathname);
    expect(
      screen.getByRole("button", { name: "Chat history" }),
    ).toBeInTheDocument();
  },
);
