import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { getReportDetail } from "@/lib/app-api/report-detail";
import { reportDetailFixture } from "@/lib/app-api/fixtures/report-detail";
import { reportWeights } from "@/lib/app-report/format";
import { renderReport, stubBrowser } from "./render-report";

vi.mock("@/lib/app-api/report-detail", () => ({ getReportDetail: vi.fn() }));
vi.mock("@/components/pathy/help-button", () => ({
  default: ({ helpKey }: { helpKey: string }) => (
    <button aria-label={`Help: ${helpKey}`}>?</button>
  ),
}));
vi.mock("@/components/app-export/export-dialog", () => ({
  default: ({ open }: { open: boolean }) =>
    open ? <div role="dialog">Export CV</div> : null,
}));
vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <img src={src} alt={alt} />
  ),
}));

const react = vi.fn();
vi.mock("@/components/pathy/pathy-context", () => ({
  usePathy: () => ({ react, burst: vi.fn(), startTour: vi.fn() }),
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

describe("FullReportView", { timeout: 15000 }, () => {
  it("shows a loading state while the request is pending", () => {
    vi.mocked(getReportDetail).mockReturnValue(new Promise(() => {}));
    renderReport();
    expect(screen.getByRole("status")).toHaveTextContent("Loading full report");
  });
  it("keeps the fixture's overall score consistent with weighted dimensions", () => {
    const weighted = reportDetailFixture.dimensions.reduce(
      (total, item) => total + (item.score * reportWeights[item.key]) / 100,
      0,
    );
    expect(Math.round(weighted)).toBe(reportDetailFixture.score);
  });
  it("renders the rail, the overview and the tour targets", async () => {
    renderReport();
    expect(
      await screen.findByRole("heading", { name: "Full report" }),
    ).toBeInTheDocument();
    const nav = screen.getByRole("navigation", { name: "Report sections" });
    expect(within(nav).getAllByRole("button")).toHaveLength(8);
    expect(nav).toHaveAttribute("data-tour", "report-nav");
    expect(
      document.querySelector('[data-tour="report-scores"]'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to editor" }),
    ).toHaveAttribute("href", "/app/cvs/cv-1?view=editor");
    expect(screen.getByText("Start here")).toBeInTheDocument();
    expect(screen.getByText("1 / 8")).toBeInTheDocument();
  });
  it("shows the projection from the data in the rail footer", async () => {
    renderReport();
    await screen.findByText("If every fix is applied");
    const { score, projectedScore } = reportDetailFixture;
    expect(document.body.textContent).toContain(`${score} → ${projectedScore}`);
  });
  it("shows sad Pathy and a retry on error", async () => {
    vi.mocked(getReportDetail).mockRejectedValue(new Error("offline"));
    renderReport();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not load your report",
    );
    expect(
      screen.getByRole("button", { name: "Try again" }),
    ).toBeInTheDocument();
    expect(
      document.querySelector('img[src="/pathy/sad.webp"]'),
    ).toHaveAttribute("src", "/pathy/sad.webp");
  });
  it("shows an empty state when dimensions are absent", async () => {
    vi.mocked(getReportDetail).mockResolvedValue({
      ...reportDetailFixture,
      dimensions: [],
    });
    renderReport();
    expect(await screen.findByText("No report yet")).toBeInTheDocument();
  });
  it("opens the existing export dialog from the rail", async () => {
    renderReport();
    fireEvent.click(
      await screen.findByRole("button", { name: "Export report" }),
    );
    expect(screen.getByRole("dialog")).toHaveTextContent("Export CV");
  });
  it("reveals the score and lets Pathy react under reduced motion", async () => {
    renderReport();
    await screen.findByText("Start here");
    expect(react).toHaveBeenCalledWith(
      "proud",
      "Your CV scored 77 out of 100.",
    );
  });
});
