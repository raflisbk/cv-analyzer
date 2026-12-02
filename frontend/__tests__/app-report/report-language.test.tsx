import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { getReportDetail } from "@/lib/app-api/report-detail";
import { getGrammar, resolveGrammar } from "@/lib/app-api/grammar";
import { reportDetailFixture } from "@/lib/app-api/fixtures/report-detail";
import { grammarFixture } from "@/lib/app-api/fixtures/grammar";
import { renderReport, stubBrowser } from "./render-report";

vi.mock("@/lib/app-api/report-detail", () => ({ getReportDetail: vi.fn() }));
vi.mock("@/lib/app-api/grammar", () => ({
  getGrammar: vi.fn(),
  resolveGrammar: vi.fn(),
}));
vi.mock("@/components/pathy/help-button", () => ({ default: () => null }));
vi.mock("@/components/app-export/export-dialog", () => ({
  default: () => null,
}));
vi.mock("next/image", () => ({ default: () => <span /> }));
vi.mock("@/components/pathy/pathy-context", () => ({
  usePathy: () => ({ react: vi.fn(), burst: vi.fn(), startTour: vi.fn() }),
}));

const [first] = grammarFixture.notes;

beforeEach(() => {
  stubBrowser();
  window.history.replaceState(
    null,
    "",
    "/app/cvs/cv-1?view=report&section=language",
  );
  vi.mocked(getReportDetail).mockResolvedValue(reportDetailFixture);
  vi.mocked(getGrammar).mockResolvedValue(grammarFixture);
  vi.mocked(resolveGrammar).mockResolvedValue({
    ...grammarFixture,
    notes: grammarFixture.notes.slice(1),
  });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

async function firstRow() {
  const notes = await screen.findByRole("region", { name: "Notes" });
  const before = await within(notes).findByText(first.before);
  return before.closest("div") as HTMLElement;
}

describe("report language section", { timeout: 15000 }, () => {
  it("shows counts from the report and readability from the grammar data", async () => {
    renderReport();
    const counts = await screen.findByRole("region", {
      name: "Grammar and style",
    });
    expect(counts).toHaveTextContent(
      String(reportDetailFixture.grammar.spelling),
    );
    expect(
      await within(counts).findByText(grammarFixture.stats.tone),
    ).toBeInTheDocument();
    expect(counts).toHaveTextContent(String(grammarFixture.stats.readingGrade));
  });
  it("delegates accept and ignore to the workspace grammar action", async () => {
    const onGrammar = vi.fn().mockResolvedValue(undefined);
    renderReport({ onGrammar });
    const row = await firstRow();
    fireEvent.click(within(row).getByRole("button", { name: "Accept" }));
    await waitFor(() =>
      expect(onGrammar).toHaveBeenCalledWith(first.id, "accept"),
    );
    fireEvent.click(within(row).getByRole("button", { name: "Ignore" }));
    await waitFor(() =>
      expect(onGrammar).toHaveBeenCalledWith(first.id, "ignore"),
    );
    expect(resolveGrammar).not.toHaveBeenCalled();
  });
  it("ignores through the grammar API and drops the note without a workspace action", async () => {
    renderReport();
    const row = await firstRow();
    fireEvent.click(within(row).getByRole("button", { name: "Ignore" }));
    await waitFor(() =>
      expect(resolveGrammar).toHaveBeenCalledWith("cv-1", first.id, "ignore"),
    );
    await waitFor(() =>
      expect(screen.queryByText(first.before)).not.toBeInTheDocument(),
    );
  });
  it("sends accept to the editor grammar tab when the editor cannot apply it here", async () => {
    renderReport();
    const row = await firstRow();
    expect(within(row).getByRole("link", { name: "Accept" })).toHaveAttribute(
      "href",
      "/app/cvs/cv-1?view=editor&tab=grammar",
    );
  });
  it("keeps the note when ignoring fails", async () => {
    vi.mocked(resolveGrammar).mockRejectedValue(new Error("offline"));
    renderReport();
    const row = await firstRow();
    fireEvent.click(within(row).getByRole("button", { name: "Ignore" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not update this note. Try again.",
    );
    expect(within(row).getByRole("button", { name: "Ignore" })).toBeEnabled();
    expect(screen.getByText(first.before)).toBeInTheDocument();
  });
});
