import { expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { I18nProvider } from "@/components/i18n/i18n-provider";
import { ThemeProvider } from "@/components/theme/theme-provider";
import AppShell from "@/components/app-shell/app-shell";

vi.mock("next/navigation", () => ({
  usePathname: () => "/app/cvs",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

it("mounts the Pathy genie button on every app route", () => {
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
  expect(
    screen.getByRole("button", { name: "Open Pathy's help" }),
  ).toBeInTheDocument();
});
