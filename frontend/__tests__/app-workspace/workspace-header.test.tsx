import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { render } from "../i18n/render-with-locale";
import { WorkspaceHeader } from "@/components/app-workspace/workspace-header";

afterEach(cleanup);

function renderHeader(saveState = "idle", locale: "en" | "id" = "en") {
  const props = {
    name: "Mira Analyst CV.pdf",
    role: "Analyst",
    version: "v3",
    saveState,
    view: "editor" as const,
    setView: vi.fn(),
    onExport: vi.fn(),
  };
  render(<WorkspaceHeader {...props} />, locale);
  return props;
}

it("shows the file name with role, version and save state", () => {
  renderHeader();
  expect(
    screen.getByRole("heading", { name: "Mira Analyst CV.pdf" }),
  ).toBeInTheDocument();
  expect(screen.getByText("Analyst · v3 · Saved")).toBeInTheDocument();
});

it.each([
  ["unsaved", "Analyst · v3 · Saving…"],
  ["saving", "Analyst · v3 · Saving…"],
  ["saved", "Analyst · v3 · Saved"],
  ["error", "Analyst · v3 · Save failed"],
])("reports the %s save state live", (state, text) => {
  renderHeader(state);
  const meta = screen.getByText(text);
  expect(meta).toHaveAttribute("aria-live", "polite");
});

it("switches views through the nav pill", () => {
  const props = renderHeader();
  const nav = screen.getByRole("navigation", { name: "Document view" });
  expect(screen.getByRole("button", { name: "Editor" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  fireEvent.click(screen.getByRole("button", { name: "Full report" }));
  expect(props.setView).toHaveBeenCalledWith("report");
  expect(nav).toHaveAttribute("data-tour", "workspace-view-switch");
});

it("links back to My CVs and opens export", () => {
  const props = renderHeader();
  expect(screen.getByRole("link", { name: "Back to My CVs" })).toHaveAttribute(
    "href",
    "/app/cvs",
  );
  fireEvent.click(screen.getByRole("button", { name: "Export" }));
  expect(props.onExport).toHaveBeenCalled();
  expect(screen.getAllByAltText("pathkr")[0]).toHaveAttribute(
    "src",
    expect.stringContaining("pathkr-lockup-on-"),
  );
});

it("translates the bar to Indonesian", () => {
  renderHeader("saving", "id");
  expect(screen.getByText("Analyst · v3 · Menyimpan…")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Laporan lengkap" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Ekspor" })).toBeVisible();
});
