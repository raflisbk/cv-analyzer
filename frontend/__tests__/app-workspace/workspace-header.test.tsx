import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { render } from "../i18n/render-with-locale";
import { WorkspaceHeader } from "@/components/app-workspace/workspace-header";
import {
  workspaceLock,
  type WorkspaceLock,
} from "@/components/app-workspace/workspace-lock";

afterEach(cleanup);

function renderHeader(
  saveState = "idle",
  locale: "en" | "id" = "en",
  lock: Partial<WorkspaceLock> = {},
) {
  const props = {
    name: "Mira Analyst CV.pdf",
    role: "Analyst",
    version: "v3",
    saveState,
    view: "editor" as const,
    setView: vi.fn(),
    onExport: vi.fn(),
    ...lock,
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

it("keeps the full report label as the accessible name next to the short one", () => {
  renderHeader("idle", "id");
  const report = screen.getByRole("button", { name: "Laporan lengkap" });
  expect(report).toHaveTextContent("Laporan");
  expect(report.querySelector("[aria-hidden='true']")).toHaveTextContent(
    /^Laporan$/,
  );
});

it("hides the save state and disables export and the report tab while running", () => {
  const props = renderHeader("saved", "en", workspaceLock("preparing"));
  expect(screen.getByText("Analyst · v3")).toBeInTheDocument();
  expect(screen.queryByText(/Saved/)).not.toBeInTheDocument();
  const exportButton = screen.getByRole("button", { name: "Export" });
  const report = screen.getByRole("button", { name: "Full report" });
  expect(exportButton).toHaveAttribute("aria-disabled", "true");
  expect(report).toHaveAttribute("aria-disabled", "true");
  expect(screen.getByRole("button", { name: "PDF" })).not.toHaveAttribute(
    "aria-disabled",
  );
  fireEvent.click(exportButton);
  fireEvent.click(report);
  expect(props.onExport).not.toHaveBeenCalled();
  expect(props.setView).not.toHaveBeenCalled();
});

it("disables the editor and report tabs when the analysis failed", () => {
  const props = renderHeader("saved", "id", workspaceLock("failed"));
  expect(screen.queryByText(/Tersimpan/)).not.toBeInTheDocument();
  for (const name of ["Editor", "Laporan lengkap", "Ekspor"]) {
    expect(screen.getByRole("button", { name })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  }
  fireEvent.click(screen.getByRole("button", { name: "Editor" }));
  expect(props.setView).not.toHaveBeenCalled();
});

it("keeps every control enabled once the job is ready", () => {
  renderHeader("saved", "en", workspaceLock("ready"));
  expect(screen.getByText("Analyst · v3 · Saved")).toBeInTheDocument();
  for (const name of ["Editor", "PDF", "Full report", "Export"]) {
    expect(screen.getByRole("button", { name })).not.toHaveAttribute(
      "aria-disabled",
    );
  }
});
