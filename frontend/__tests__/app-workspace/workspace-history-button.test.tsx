import { afterEach, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AppShell from "@/components/app-shell/app-shell";
import { WorkspaceHeader } from "@/components/app-workspace/workspace-header";
import { workspaceLock } from "@/components/app-workspace/workspace-lock";
import { useHistoryDrawerOpen } from "@/hooks/use-app-shell-history-drawer";
import type { Locale } from "@/lib/i18n/locales";
import { withLocale } from "../i18n/with-locale";

vi.mock("next/navigation", () => ({
  usePathname: () => "/app/cvs/job-1",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));
vi.mock("@/lib/app-api/conversations", () => ({
  listConversations: vi.fn().mockResolvedValue([]),
  searchConversations: vi.fn().mockResolvedValue([]),
}));

afterEach(() => {
  cleanup();
  act(() => useHistoryDrawerOpen.getState().setOpen(false));
});

function renderWorkspace(locale: Locale = "en", ready = true) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      {withLocale(
        <AppShell>
          <WorkspaceHeader
            name="Mira Analyst CV.pdf"
            role="Analyst"
            saveState="saved"
            view="editor"
            setView={vi.fn()}
            onExport={vi.fn()}
            {...workspaceLock(ready ? "ready" : "preparing")}
          />
        </AppShell>,
        locale,
      )}
    </QueryClientProvider>,
  );
}

it("sits between help and export with a translated label", () => {
  renderWorkspace();
  const history = screen.getByRole("button", { name: "Chat history" });
  expect(history).toHaveAttribute("title", "Chat history");
  const group = within(history.parentElement as HTMLElement);
  const names = group
    .getAllByRole("button")
    .map((button) => button.getAttribute("aria-label"));
  const at = names.indexOf("Chat history");
  expect(names[at - 1]).toMatch(/help/i);
  expect(names[at + 1]).toBe("Export");
});

it("uses the Indonesian label", () => {
  renderWorkspace("id");
  expect(
    screen.getByRole("button", { name: "Riwayat chat" }),
  ).toBeInTheDocument();
});

it("opens the shared drawer and reports it through aria-pressed", async () => {
  renderWorkspace();
  const history = screen.getByRole("button", { name: "Chat history" });
  expect(history).toHaveAttribute("aria-pressed", "false");
  fireEvent.click(history);
  expect(
    await screen.findByRole("dialog", { name: "History" }),
  ).toBeInTheDocument();
  expect(history).toHaveAttribute("aria-pressed", "true");
});

it("closes on Escape and returns focus to the history button", async () => {
  renderWorkspace();
  const history = screen.getByRole("button", { name: "Chat history" });
  history.focus();
  fireEvent.click(history);
  await screen.findByRole("dialog", { name: "History" });
  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(history).toHaveAttribute("aria-pressed", "false");
  expect(history).toHaveFocus();
});

it("stays enabled while export is locked for a running analysis", () => {
  renderWorkspace("en", false);
  expect(screen.getByRole("button", { name: "Export" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
  const history = screen.getByRole("button", { name: "Chat history" });
  expect(history).not.toHaveAttribute("aria-disabled");
  fireEvent.click(history);
  expect(useHistoryDrawerOpen.getState().open).toBe(true);
});
