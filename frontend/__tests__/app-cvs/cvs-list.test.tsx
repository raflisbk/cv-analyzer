import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import CvsList from "@/components/app-cvs/cvs-list";
import { withLocale } from "../i18n/with-locale";
import { listCvs } from "@/lib/app-api/cvs";
import { makeCv } from "./fixtures";

vi.mock("@/lib/app-api/cvs", () => ({ listCvs: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/components/app-shell/upload-cv-button", () => ({
  default: ({ label }: { label?: string }) => (
    <button>{label ?? "Upload CV"}</button>
  ),
}));
afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.resetAllMocks();
});

function show() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      {withLocale(<CvsList />)}
    </QueryClientProvider>,
  );
}

describe("CvsList states", () => {
  it("shows an error with retry when the API fails", async () => {
    vi.mocked(listCvs).mockRejectedValue(new Error("offline"));
    show();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not load your CVs",
    );
    expect(
      screen.getByRole("button", { name: "Try again" }),
    ).toBeInTheDocument();
  });
  it("shows the error as a card with Pathy and a retry that refetches", async () => {
    vi.mocked(listCvs).mockRejectedValueOnce(new Error("offline"));
    vi.mocked(listCvs).mockResolvedValueOnce([makeCv()]);
    const { container } = show();
    const title = await screen.findByRole("heading", {
      name: "Could not load your CVs.",
    });
    expect(title.closest("section")).toHaveTextContent(
      "Check your connection, then try again.",
    );
    expect(container.querySelector("img[src*='sad']")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(listCvs).toHaveBeenCalledTimes(2);
    expect(await screen.findByText(makeCv().fileName)).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("shows a loading status with skeleton cards", () => {
    vi.mocked(listCvs).mockReturnValue(new Promise(() => undefined));
    show();
    expect(
      screen.getByRole("status", { name: "Loading CVs" }),
    ).toBeInTheDocument();
  });
  it("shows a skeleton of rows while loading in the row view", () => {
    window.localStorage.setItem("mycvs-view", "list");
    vi.mocked(listCvs).mockReturnValue(new Promise(() => undefined));
    show();
    const status = screen.getByRole("status", { name: "Loading CVs" });
    expect(status).toHaveTextContent("Name");
    expect(status.querySelectorAll("li")).toHaveLength(6);
  });
  it("shows a designed empty state with an upload button", async () => {
    vi.mocked(listCvs).mockResolvedValue([]);
    show();
    expect(
      await screen.findByRole("heading", { name: "Your first CV starts here" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Upload CV" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  });
  it("shows a no-match message for an unmatched search", async () => {
    vi.mocked(listCvs).mockResolvedValue([makeCv()]);
    show();
    await screen.findByText("one.pdf");
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "zzz" },
    });
    expect(screen.getByText(/No CV matches "zzz"/)).toBeInTheDocument();
    expect(screen.queryByText("one.pdf")).not.toBeInTheDocument();
  });
});

describe("CvsList header", () => {
  it("writes the note from real scores", async () => {
    vi.mocked(listCvs).mockResolvedValue([
      makeCv({ jobId: "a", score: 80 }),
      makeCv({ jobId: "b", score: 70 }),
      makeCv({ jobId: "c", score: null, status: "analyzing" }),
    ]);
    show();
    expect(
      await screen.findByText("2 CVs done, average score 75"),
    ).toBeInTheDocument();
  });
  it("hides the note when no CV has a score", async () => {
    vi.mocked(listCvs).mockResolvedValue([
      makeCv({ score: null, status: "analyzing" }),
    ]);
    show();
    await screen.findByText("one.pdf");
    expect(screen.queryByText(/CVs? done/)).not.toBeInTheDocument();
  });
});

describe("CvsList empty heading state", () => {
  function page(container: HTMLElement) {
    return container.querySelector("section");
  }
  it("marks the page empty once an empty list has loaded", async () => {
    vi.mocked(listCvs).mockResolvedValue([]);
    const { container } = show();
    await screen.findByRole("heading", { name: "Your first CV starts here" });
    expect(page(container)).toHaveAttribute("data-empty", "true");
  });
  it("leaves the page unmarked when CVs exist", async () => {
    vi.mocked(listCvs).mockResolvedValue([makeCv()]);
    const { container } = show();
    await screen.findByText("one.pdf");
    expect(page(container)).not.toHaveAttribute("data-empty");
  });
  it("leaves the page unmarked while loading", () => {
    vi.mocked(listCvs).mockReturnValue(new Promise(() => undefined));
    const { container } = show();
    expect(page(container)).not.toHaveAttribute("data-empty");
  });
  it("leaves the page unmarked when loading fails", async () => {
    vi.mocked(listCvs).mockRejectedValue(new Error("offline"));
    const { container } = show();
    await screen.findByRole("alert");
    expect(page(container)).not.toHaveAttribute("data-empty");
  });
});

describe("CvsList cards", () => {
  it("shows a scored card with both workspace links", async () => {
    vi.mocked(listCvs).mockResolvedValue([makeCv({ score: 77 })]);
    show();
    expect(await screen.findByText("one.pdf")).toBeInTheDocument();
    expect(screen.getByLabelText("Score 77")).toBeInTheDocument();
    const report = screen.getAllByRole("link", { name: "Report" })[0];
    expect(report).toHaveAttribute("href", "/app/cvs/one?view=report");
    expect(screen.getByRole("link", { name: "Edit" })).toHaveAttribute(
      "href",
      "/app/cvs/one?view=editor",
    );
  });
  it("shows a processing card with progress and a progress link", async () => {
    vi.mocked(listCvs).mockResolvedValue([
      makeCv({ score: null, status: "analyzing" }),
    ]);
    show();
    expect(await screen.findByText("Analysing")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View progress" })).toHaveAttribute(
      "href",
      "/app/cvs/one",
    );
    expect(
      screen.queryByRole("link", { name: "Edit" }),
    ).not.toBeInTheDocument();
  });
  it("shows a failed card with a retry link", async () => {
    vi.mocked(listCvs).mockResolvedValue([
      makeCv({ score: null, status: "failed" }),
    ]);
    show();
    await screen.findByText("one.pdf");
    expect(screen.getAllByText("Failed")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Try again" })).toHaveAttribute(
      "href",
      "/app/cvs/one",
    );
  });
  it("tags each card for the Pathy tour and ends with an upload tile", async () => {
    vi.mocked(listCvs).mockResolvedValue([makeCv()]);
    const { container } = show();
    await screen.findByText("one.pdf");
    expect(container.querySelectorAll('[data-tour="cv-card"]')).toHaveLength(1);
    expect(
      screen.getAllByRole("button", { name: "Upload CV" }).length,
    ).toBeGreaterThan(1);
  });
});

describe("CvsList toolbar", () => {
  const cvs = [
    makeCv({ jobId: "a", fileName: "alpha.pdf", score: 60 }),
    makeCv({ jobId: "b", fileName: "beta.pdf", score: 90 }),
  ];
  const names = () =>
    screen
      .getAllByRole("link")
      .map((link) => link.getAttribute("title"))
      .filter(Boolean);
  it("filters by file name and announces the count politely", async () => {
    vi.mocked(listCvs).mockResolvedValue(cvs);
    show();
    await screen.findByText("alpha.pdf");
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "bet" },
    });
    expect(names()).toEqual(["beta.pdf"]);
    const live = screen.getByText("1 CVs shown");
    expect(live).toHaveAttribute("aria-live", "polite");
  });
  it("sorts by highest score", async () => {
    vi.mocked(listCvs).mockResolvedValue(cvs);
    show();
    await screen.findByText("alpha.pdf");
    fireEvent.change(screen.getByRole("combobox", { name: "Sort" }), {
      target: { value: "score" },
    });
    expect(names()).toEqual(["beta.pdf", "alpha.pdf"]);
  });
  it("switches to rows, marks the pressed button and remembers it", async () => {
    vi.mocked(listCvs).mockResolvedValue(cvs);
    show();
    await screen.findByText("alpha.pdf");
    const rows = screen.getByRole("button", { name: "Row view" });
    expect(screen.getByRole("button", { name: "Card view" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.click(rows);
    expect(rows).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(window.localStorage.getItem("mycvs-view")).toBe("list");
  });
  it("opens in rows when rows were stored", async () => {
    window.localStorage.setItem("mycvs-view", "list");
    vi.mocked(listCvs).mockResolvedValue(cvs);
    show();
    expect(await screen.findByRole("list")).toBeInTheDocument();
  });
});
