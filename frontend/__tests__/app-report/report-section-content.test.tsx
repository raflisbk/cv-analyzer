import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { getReportDetail } from "@/lib/app-api/report-detail";
import { getAts } from "@/lib/app-api/ats";
import { reportDetailFixture } from "@/lib/app-api/fixtures/report-detail";
import { atsFixture } from "@/lib/app-api/fixtures/ats";
import { renderReport, stubBrowser } from "./render-report";

vi.mock("@/lib/app-api/report-detail", () => ({ getReportDetail: vi.fn() }));
vi.mock("@/lib/app-api/ats", () => ({ getAts: vi.fn() }));
vi.mock("@/lib/app-api/grammar", () => ({
  getGrammar: vi.fn(() => new Promise(() => {})),
  resolveGrammar: vi.fn(),
}));
vi.mock("@/components/pathy/help-button", () => ({ default: () => null }));
vi.mock("@/components/app-export/export-dialog", () => ({
  default: () => null,
}));
vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <img src={src} alt={alt} />
  ),
}));
vi.mock("@/components/pathy/pathy-context", () => ({
  usePathy: () => ({ react: vi.fn(), burst: vi.fn(), startTour: vi.fn() }),
}));

const data = reportDetailFixture;

function open(section: string) {
  window.history.replaceState(
    null,
    "",
    `/app/cvs/cv-1?view=report&section=${section}`,
  );
  renderReport();
}

beforeEach(() => {
  stubBrowser();
  vi.mocked(getReportDetail).mockResolvedValue(data);
  vi.mocked(getAts).mockResolvedValue(atsFixture);
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe("report section content", { timeout: 15000 }, () => {
  it("overview shows the score card, top fixes with deep links and the projection", async () => {
    open("overview");
    const score = await screen.findByRole("region", { name: "Your score" });
    expect(
      within(score).getByText(`Top ${data.topPercent}%`),
    ).toBeInTheDocument();
    for (const dimension of data.dimensions)
      expect(
        within(score).getByText(String(dimension.score)),
      ).toBeInTheDocument();
    const fixes = screen.getByRole("region", { name: "Start here" });
    expect(within(fixes).getAllByText(/^\+\d+$/)[0]).toHaveTextContent(
      `+${data.fixes[0].points}`,
    );
    expect(
      within(fixes).getAllByRole("link", { name: "Show fix" })[0],
    ).toHaveAttribute("href", "/app/cvs/cv-1?view=editor&tab=fixes&fixIndex=0");
    const projection = screen.getByRole("region", {
      name: "If you apply every fix",
    });
    expect(
      within(projection).getByRole("img", {
        name: `${data.projectedScore} out of 100`,
      }),
    ).toBeInTheDocument();
    expect(
      within(projection).getByRole("link", { name: "Review the fixes" }),
    ).toHaveAttribute("href", "/app/cvs/cv-1?view=editor&tab=fixes");
  });
  it("overview offers more fixes only when there are more than three", async () => {
    vi.mocked(getReportDetail).mockResolvedValue({
      ...data,
      fixes: [...data.fixes, { title: "Extra", text: "More", points: 1 }],
    });
    open("overview");
    expect(
      await screen.findByRole("link", { name: "See 1 more fixes" }),
    ).toHaveAttribute("href", "/app/cvs/cv-1?view=editor&tab=fixes");
  });
  it("scores shows each dimension with weight, change and a Fix this deep link", async () => {
    open("scores");
    const impact = await screen.findByRole("group", { name: "Impact score" });
    expect(impact).toHaveTextContent("35%");
    expect(impact).toHaveTextContent("+8");
    expect(
      within(impact).getByRole("link", { name: "Fix this" }),
    ).toHaveAttribute("href", "/app/cvs/cv-1?view=editor&tab=fixes");
    const toggle = within(impact).getByRole("button", { name: /Evidence/ });
    fireEvent.click(toggle);
    expect(
      await within(impact).findByText(data.dimensions[0].evidence[0].text),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /Four scores/ }),
    ).toBeInTheDocument();
  });
  it("sections lists every section and calls out the weakest", async () => {
    open("sections");
    await screen.findByRole("region", { name: "Section by section" });
    for (const section of data.sections)
      expect(
        screen.getByRole("img", {
          name: new RegExp(`${section.score} out of 100`),
        }),
      ).toBeInTheDocument();
    const weakest = data.sections.reduce((low, item) =>
      item.score < low.score ? item : low,
    );
    expect(
      screen.getByRole("link", { name: "Write in the editor" }),
    ).toHaveAttribute("href", "/app/cvs/cv-1?view=editor");
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: new RegExp(weakest.name, "i"),
      }),
    ).toBeInTheDocument();
  });
  it("bullets shows the spread and filters the list", async () => {
    open("bullets");
    const list = await screen.findByRole("region", { name: "All bullets" });
    const weak = data.bullets.filter((item) => item.strength === "weak");
    fireEvent.click(
      within(list).getByRole("button", { name: `Weak ${weak.length}` }),
    );
    expect(
      await within(list).findAllByRole("link", { name: "Fix this" }),
    ).toHaveLength(weak.length);
    expect(
      screen.getByRole("img", { name: /strong, .* fair, .* weak bullets/ }),
    ).toBeInTheDocument();
  });
  it("keywords shows present chips and missing keywords with post counts", async () => {
    open("keywords");
    await screen.findByRole("region", { name: "Role keywords" });
    const first = data.keywords.present[0];
    expect(
      screen.getByText(`${first.name} ×${first.count}`),
    ).toBeInTheDocument();
    const missing = data.keywords.missing[0];
    expect(
      screen.getByRole("link", { name: `Add ${missing.name}` }),
    ).toHaveAttribute("href", "/app/cvs/cv-1?view=editor&tab=fixes");
  });
  it("ats shows the score, compatibility from the ATS data and the checks", async () => {
    open("ats");
    await screen.findByRole("region", { name: "Checks" });
    expect(
      screen.getByRole("img", { name: `${data.ats.score} out of 100` }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(atsFixture.compat[0].system),
    ).toBeInTheDocument();
    for (const check of data.ats.checks)
      expect(screen.getByText(check.text)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Switch to a one-column template" }),
    ).toBeInTheDocument();
  });
  it("history plots every version and the projection", async () => {
    open("history");
    const chart = await screen.findByRole("img", { name: /Score by version/ });
    for (const version of data.versions)
      expect(chart).toHaveTextContent(String(version.score));
    expect(chart).toHaveTextContent(String(data.projectedScore));
  });
  it("renders real-data empty fields without invented values", async () => {
    vi.mocked(getReportDetail).mockResolvedValue({
      ...data,
      role: "",
      previousScore: 0,
      versions: [data.versions[0]],
      sections: [],
      bullets: [],
      grammar: { spelling: 0, grammar: 0, style: 0, notes: [] },
      keywords: {
        present: [],
        missing: [{ name: "Python", posts: 0 }],
        total: 0,
      },
      ats: { score: 0, facts: [], checks: [] },
    });
    vi.mocked(getAts).mockResolvedValue({ ...atsFixture, compat: [] });
    const expectations: Record<string, string> = {
      sections: "No section scores available yet.",
      bullets: "No bullets in this group.",
      language: "No language notes found.",
      keywords: "No matching keywords found yet.",
      ats: "No ATS checks available yet.",
    };
    for (const [section, text] of Object.entries(expectations)) {
      open(section);
      expect(await screen.findByText(text)).toBeInTheDocument();
      expect(document.body.textContent).not.toMatch(
        /NaN|undefined| · · |of 10 posts|since previous/,
      );
      cleanup();
    }
  });
});
