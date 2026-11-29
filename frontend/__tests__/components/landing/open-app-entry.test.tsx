import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { I18nProvider } from "@/components/i18n/i18n-provider";
import { ThemeProvider } from "@/components/theme/theme-provider";
import Navbar from "@/components/landing/navbar";
import HeroCopy from "@/components/landing/hero/hero-copy";
import MobileMenuFooter from "@/components/landing/navbar/mobile-menu-footer";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useAuthStore } from "@/stores/auth-store";
import { stubNavBrowser } from "./nav-browser-stubs";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

const user = { id: "u1", email: "a@b.co", name: "Rafli", picture: null };

function wrap(node: React.ReactNode, locale: "en" | "id" = "en") {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <ThemeProvider initialTheme="light">
        <I18nProvider initialLocale={locale}>{node}</I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  stubNavBrowser();
  useAuthStore.setState({ user: null, isHydrated: true });
});
afterEach(() => {
  vi.unstubAllGlobals();
  useAuthStore.setState({ user: null, isHydrated: false });
});

describe("navbar entry", () => {
  it.each([
    ["guest", null, true, "en"],
    ["signed in", user, true, "en"],
    ["signed in in Indonesian", user, true, "id"],
    ["before hydration", user, false, "en"],
  ] as const)("has no open app button for a %s", (_, who, hydrated, locale) => {
    useAuthStore.setState({ user: who, isHydrated: hydrated });
    wrap(<Navbar />, locale);
    expect(
      screen.queryByRole("link", { name: /^(Open|Buka) app$/ }),
    ).toBeNull();
  });
});

function footer(signedIn: boolean, locale: "en" | "id") {
  return wrap(
    <Sheet open>
      <SheetContent>
        <SheetTitle>menu</SheetTitle>
        <MobileMenuFooter user={signedIn ? user : null} onLogout={vi.fn()} />
      </SheetContent>
    </Sheet>,
    locale,
  );
}

describe("mobile menu footer", () => {
  it("offers only Workspace saya when signed in", () => {
    footer(true, "id");
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveTextContent("Workspace saya");
    expect(links[0]).toHaveAttribute("href", "/app");
  });

  it.each([
    ["en", "Open app"],
    ["id", "Buka app"],
  ] as const)("shows no %s button", (locale, label) => {
    footer(true, locale);
    expect(screen.queryByText(label)).toBeNull();
  });
});

describe("hero call to action", () => {
  it("keeps the guest label and the app link for guests", () => {
    wrap(<HeroCopy />);
    const link = screen.getByRole("link", { name: "Analyze my CV" });
    expect(link).toHaveAttribute("href", "/app");
    expect(screen.queryByRole("link", { name: "Continue to app" })).toBeNull();
  });

  it("continues into the app for a signed-in visitor", () => {
    useAuthStore.setState({ user, isHydrated: true });
    wrap(<HeroCopy />);
    expect(
      screen.getByRole("link", { name: "Continue to app" }),
    ).toHaveAttribute("href", "/app");
    expect(screen.queryByRole("link", { name: "Analyze my CV" })).toBeNull();
  });

  it("reads Lanjut ke app in Indonesian", () => {
    useAuthStore.setState({ user, isHydrated: true });
    wrap(<HeroCopy />, "id");
    expect(screen.getByRole("link", { name: "Lanjut ke app" })).toBeTruthy();
  });

  it("shows no label before hydration", () => {
    useAuthStore.setState({ user, isHydrated: false });
    wrap(<HeroCopy />);
    expect(screen.queryByRole("link", { name: "Analyze my CV" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Continue to app" })).toBeNull();
  });
});
