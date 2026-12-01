import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import CvCard from "@/components/app-cvs/cv-card";
import CvRow from "@/components/app-cvs/cv-row";
import { downloadCv } from "@/lib/app-cvs/downloads";
import { uploadFile } from "@/lib/api";
import { makeCv } from "./fixtures";
import { renderWithClient } from "./menu-harness";
import { readFileSync } from "node:fs";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
vi.mock("@/lib/app-cvs/downloads", () => ({ downloadCv: vi.fn() }));
vi.mock("@/lib/api", async (original) => ({
  ...(await original<typeof import("@/lib/api")>()),
  uploadFile: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

const openMenu = (name = "Menu for one.pdf") =>
  fireEvent.click(screen.getAllByRole("button", { name })[0]);
const labels = () =>
  screen.getAllByRole("menuitem").map((item) => item.textContent);

describe("CV menu items", () => {
  it("lists all actions for a complete CV", () => {
    renderWithClient(<CvCard cv={makeCv()} />);
    openMenu();
    expect(labels()).toEqual([
      "Download original",
      "Download optimised CV",
      "Download report (PDF)",
      "Match with a job",
      "Upload new version",
      "Version history",
      "Rename",
      "Delete",
    ]);
    expect(screen.getByRole("menu")).toHaveAccessibleName("Menu for one.pdf");
  });
  it("lists only delete while processing", () => {
    renderWithClient(<CvCard cv={makeCv({ status: "analyzing" })} />);
    openMenu();
    expect(labels()).toEqual(["Delete"]);
  });
  it("lists download original and delete when failed", () => {
    renderWithClient(<CvCard cv={makeCv({ status: "failed" })} />);
    openMenu();
    expect(labels()).toEqual(["Download original", "Delete"]);
  });
  it("renders the same menu from a row", () => {
    renderWithClient(
      <ul>
        <CvRow cv={makeCv()} />
      </ul>,
    );
    openMenu();
    expect(labels()).toHaveLength(8);
  });
  it("renders a footer kebab and a phone corner kebab on the card", () => {
    renderWithClient(<CvCard cv={makeCv()} />);
    expect(
      screen.getAllByRole("button", { name: "Menu for one.pdf" }),
    ).toHaveLength(2);
  });
});

describe("CV menu keyboard and closing", () => {
  it("opens with ArrowDown and focuses the first item", () => {
    renderWithClient(<CvCard cv={makeCv()} />);
    const kebab = screen.getAllByRole("button", {
      name: "Menu for one.pdf",
    })[0];
    fireEvent.keyDown(kebab, { key: "ArrowDown" });
    expect(screen.getAllByRole("menuitem")[0]).toHaveFocus();
    expect(kebab).toHaveAttribute("aria-expanded", "true");
    expect(kebab).toHaveAttribute("aria-haspopup", "menu");
  });
  it("moves with arrows, Home and End", () => {
    renderWithClient(<CvCard cv={makeCv()} />);
    openMenu();
    const items = screen.getAllByRole("menuitem");
    fireEvent.keyDown(items[0], { key: "ArrowDown" });
    expect(items[1]).toHaveFocus();
    fireEvent.keyDown(items[1], { key: "End" });
    expect(items[7]).toHaveFocus();
    fireEvent.keyDown(items[7], { key: "ArrowDown" });
    expect(items[0]).toHaveFocus();
    fireEvent.keyDown(items[0], { key: "ArrowUp" });
    expect(items[7]).toHaveFocus();
    fireEvent.keyDown(items[7], { key: "Home" });
    expect(items[0]).toHaveFocus();
  });
  it("closes on Escape and returns focus to the kebab", () => {
    renderWithClient(<CvCard cv={makeCv()} />);
    openMenu();
    fireEvent.keyDown(screen.getAllByRole("menuitem")[0], { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(
      screen.getAllByRole("button", { name: "Menu for one.pdf" })[0],
    ).toHaveFocus();
  });
  it("closes on an outside click", () => {
    renderWithClient(<CvCard cv={makeCv()} />);
    openMenu();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("menu")).toBeNull();
  });
  it("keeps the hover-reveal footer visible while the menu is open", () => {
    const css = readFileSync("components/app-cvs/cv-card.module.css", "utf8");
    expect(css).toMatch(
      /\.card:has\(\[aria-expanded="true"\]\) \.foot\s*\{[^}]*opacity: 1/,
    );
  });
});

describe("CV menu actions", () => {
  it.each([
    ["Download original", "original"],
    ["Download optimised CV", "optimised"],
    ["Download report (PDF)", "report"],
  ])("%s downloads the %s file", async (label, kind) => {
    vi.mocked(downloadCv).mockResolvedValue();
    renderWithClient(<CvCard cv={makeCv()} />);
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: label }));
    await waitFor(() =>
      expect(downloadCv).toHaveBeenCalledWith(kind, "one", "one.pdf"),
    );
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });
  it("keeps the menu open and reports a failed download", async () => {
    const { toast } = await import("sonner");
    vi.mocked(downloadCv).mockRejectedValue(new Error("boom"));
    renderWithClient(<CvCard cv={makeCv()} />);
    openMenu();
    fireEvent.click(
      screen.getByRole("menuitem", { name: "Download report (PDF)" }),
    );
    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });
  it("navigates to the match and history tabs", () => {
    renderWithClient(<CvCard cv={makeCv()} />);
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "Match with a job" }));
    expect(push).toHaveBeenCalledWith("/app/cvs/one?view=editor&tab=match");
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "Version history" }));
    expect(push).toHaveBeenLastCalledWith(
      "/app/cvs/one?view=editor&tab=history",
    );
  });
  it("uploads a new version with the parent job id", async () => {
    vi.mocked(uploadFile).mockResolvedValue({ job_id: "next" });
    const { container } = renderWithClient(<CvCard cv={makeCv()} />);
    const file = new File(["x"], "v2.pdf", { type: "application/pdf" });
    fireEvent.change(container.querySelector("input[type=file]")!, {
      target: { files: [file] },
    });
    await waitFor(() =>
      expect(uploadFile).toHaveBeenCalledWith(file, { parentJobId: "one" }),
    );
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/app/cvs/next?view=editor"),
    );
  });
});
