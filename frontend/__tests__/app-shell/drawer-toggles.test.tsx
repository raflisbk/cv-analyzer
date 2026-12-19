import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { listConversations } from "@/lib/app-api/conversations";
import { show } from "./history/mount-drawer";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/app",
}));
vi.mock("@/lib/app-api/conversations", () => ({
  listConversations: vi.fn(),
  searchConversations: vi.fn(),
}));

afterEach(cleanup);

function group(name: string) {
  return within(screen.getByRole("group", { name }));
}

it("puts labelled theme and language controls above the account block", () => {
  vi.mocked(listConversations).mockResolvedValue([]);
  show(true);
  const theme = screen.getByRole("group", { name: "Theme" });
  const logout = screen.getByRole("button", { name: "Log out" });
  expect(
    theme.compareDocumentPosition(logout) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  expect(group("Theme").getByRole("button", { name: "Light" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(group("Language").getByRole("button", { name: "EN" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

it("switches the theme through the shared theme state", () => {
  vi.mocked(listConversations).mockResolvedValue([]);
  show(true);
  fireEvent.click(group("Theme").getByRole("button", { name: "Dark" }));
  expect(group("Theme").getByRole("button", { name: "Dark" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(document.cookie).toContain("pathkr-theme=dark");
});

it("switches the language through the shared language switch", () => {
  vi.mocked(listConversations).mockResolvedValue([]);
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  show(true);
  fireEvent.click(group("Language").getByRole("button", { name: "ID" }));
  expect(screen.getByRole("group", { name: "Bahasa" })).toBeInTheDocument();
  expect(document.cookie).toContain("pathkr-locale=id");
  vi.unstubAllGlobals();
});

it("shows the drawer toggles only where the header toggles are hidden", () => {
  const css = readFileSync(
    "components/app-shell/drawer-toggles.module.css",
    "utf8",
  );
  expect(css).toMatch(/^\.toggles\s*\{[^}]*display:\s*none/m);
  expect(css).toMatch(
    /@media \(max-width: 560px\)\s*\{\s*\.toggles\s*\{[^}]*display:\s*grid/,
  );
});
