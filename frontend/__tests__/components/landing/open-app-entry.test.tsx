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

describe("open app button", () => {
  it("is absent for guests", () => {
    wrap(<Navbar />);
    expect(screen.queryByRole("link", { name: "Open app" })).toBeNull();
  });

  it("links to the app when signed in", () => {
    useAuthStore.setState({ user, isHydrated: true });
    wrap(<Navbar />);
    expect(screen.getByRole("link", { name: "Open app" })).toHaveAttribute(
      "href",
      "/app",
    );
  });

  it("is absent before the auth store hydrates", () => {
    useAuthStore.setState({ user, isHydrated: false });
    wrap(<Navbar />);
    expect(screen.queryByRole("link", { name: "Open app" })).toBeNull();
  });

  it("reads Buka app in Indonesian", () => {
    useAuthStore.setState({ user, isHydrated: true });
    wrap(<Navbar />, "id");
    expect(screen.getByRole("link", { name: "Buka app" })).toBeTruthy();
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
  it("puts Open app first and Workspace saya after it when signed in", () => {
    footer(true, "id");
    const links = screen.getAllByRole("link");
    expect(links[0]).toHaveTextContent("Buka app");
    expect(links[1]).toHaveTextContent("Workspace saya");
    links.forEach((link) => expect(link).toHaveAttribute("href", "/app"));
  });

  it("shows no Open app for guests", () => {
    footer(false, "en");
    expect(screen.queryByText("Open app")).toBeNull();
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
