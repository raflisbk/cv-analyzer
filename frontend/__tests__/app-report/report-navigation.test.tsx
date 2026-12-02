import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { getReportDetail } from "@/lib/app-api/report-detail";
import { reportDetailFixture } from "@/lib/app-api/fixtures/report-detail";
import { renderReport, stubBrowser } from "./render-report";

vi.mock("@/lib/app-api/report-detail", () => ({ getReportDetail: vi.fn() }));
vi.mock("@/lib/app-api/grammar", () => ({
  getGrammar: vi.fn(() => new Promise(() => {})),
  resolveGrammar: vi.fn(),
}));
vi.mock("@/lib/app-api/ats", () => ({
  getAts: vi.fn(() => new Promise(() => {})),
}));
vi.mock("@/components/pathy/help-button", () => ({ default: () => null }));
vi.mock("@/components/app-export/export-dialog", () => ({
  default: ({ open }: { open: boolean }) =>
    open ? <div role="dialog">Export CV</div> : null,
}));
vi.mock("next/image", () => ({ default: () => <span /> }));
vi.mock("@/components/pathy/pathy-context", () => ({
  usePathy: () => ({ react: vi.fn(), burst: vi.fn(), startTour: vi.fn() }),
}));

beforeEach(() => {
  vi.mocked(getReportDetail).mockResolvedValue(reportDetailFixture);
  stubBrowser();
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

function current() {
  return document.querySelector(
    'nav[aria-label="Report sections"] [aria-current="true"]',
  );
}

describe("report section switching", { timeout: 15000 }, () => {
  it("switches sections from the rail and keeps the section in the URL", async () => {
    renderReport();
    fireEvent.click(await screen.findByRole("button", { name: /^ATS/ }));
    expect(current()).toHaveTextContent("ATS");
    expect(screen.getByText("7 / 8")).toBeInTheDocument();
    const url = new URL(window.location.href);
    expect(url.searchParams.get("section")).toBe("ats");
    expect(url.searchParams.get("view")).toBe("report");
  });
  it("moves with the pager and disables the ends", async () => {
    renderReport();
    const previous = await screen.findByRole("button", {
      name: "Previous section",
    });
    expect(previous).toBeDisabled();
    const nav = screen.getByRole("navigation", { name: "Report sections" });
    fireEvent.click(within(nav).getByRole("button", { name: /^Scores/ }));
    fireEvent.click(screen.getByRole("button", { name: "Sections" }));
    expect(current()).toHaveTextContent("Sections");
    fireEvent.click(screen.getByRole("button", { name: "Previous section" }));
    expect(current()).toHaveTextContent("Scores");
  });
  it("moves with arrow keys and J/K", async () => {
    renderReport();
    await screen.findByText("1 / 8");
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText("2 / 8")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "j" });
    expect(screen.getByText("3 / 8")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "k" });
    fireEvent.keyDown(window, { key: "ArrowUp" });
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(screen.getByText("1 / 8")).toBeInTheDocument();
  });
  it("ignores keys with modifiers, in fields and while a dialog is open", async () => {
    renderReport();
    await screen.findByText("1 / 8");
    fireEvent.keyDown(window, { key: "ArrowRight", metaKey: true });
    const input = document.createElement("input");
    document.body.appendChild(input);
    fireEvent.keyDown(input, { key: "j" });
    input.remove();
    expect(screen.getByText("1 / 8")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Export report" }));
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText("1 / 8")).toBeInTheDocument();
  });
  it("opens the section named in the query string", async () => {
    window.history.replaceState(
      null,
      "",
      "/app/cvs/cv-1?view=report&section=history",
    );
    renderReport();
    expect(await screen.findByText("8 / 8")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Done/ })).toBeDisabled();
  });
  it("opens the section named in the hash", async () => {
    window.history.replaceState(
      null,
      "",
      "/app/cvs/cv-1?view=report#report-keywords",
    );
    renderReport();
    expect(await screen.findByText("6 / 8")).toBeInTheDocument();
  });
  it("shows rail values from the data and flags the ones needing attention", async () => {
    renderReport();
    const weak = reportDetailFixture.bullets.filter(
      (item) => item.strength === "weak",
    ).length;
    const button = await screen.findByRole("button", {
      name: `Bullets ${weak} weak`,
    });
    expect(button.querySelector("[class*=attention]")).toBeTruthy();
    expect(
      screen.getByRole("button", {
        name: `Overview ${reportDetailFixture.score}`,
      }),
    ).toBeInTheDocument();
  });
});
