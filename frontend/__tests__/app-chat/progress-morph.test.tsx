import { expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { withLocale } from "../i18n/with-locale";
import ProgressCard from "@/components/app-chat/progress-card";

const scores = {
  overall: 72,
  impact: 64,
  clarity: 67,
  relevance: 88,
  completeness: 85,
};

const card = (props: Partial<Parameters<typeof ProgressCard>[0]>) => (
  <ProgressCard active={4} failed={false} jobId="job" {...props} />
);

const mode = () =>
  document.querySelector("[data-mode]")?.getAttribute("data-mode");

it("stays a progress card until scores arrive", () => {
  render(withLocale(card({ message: "Indexing" })));
  expect(mode()).toBe("progress");
  expect(screen.queryByText("Full report")).toBeNull();
});

it("morphs in place into the result on scores and keeps the same node", () => {
  const view = render(withLocale(card({ message: "Indexing" })));
  const node = document.querySelector("[data-mode]");
  view.rerender(withLocale(card({ message: "Indexing (7/16)", scores })));
  expect(document.querySelector("[data-mode]")).toBe(node);
  expect(mode()).toBe("result");
  expect(screen.getAllByText("Score 72 of 100").length).toBeGreaterThan(0);
  expect(
    screen.getByRole("img", { name: "Score 72 of 100" }),
  ).toBeInTheDocument();
  expect(screen.getAllByRole("term")).toHaveLength(4);
  expect(screen.getByText("Indexing (7/16)")).toBeInTheDocument();
});

it("shows a disabled spinner button until complete", () => {
  render(withLocale(card({ scores, message: "Indexing" })));
  const button = screen.getByRole("button", {
    name: "Preparing suggestions...",
  });
  expect(button).toBeDisabled();
  expect(screen.queryByRole("link", { name: "Full report" })).toBeNull();
});

it("enables the report link after complete and drops the sub step", () => {
  render(withLocale(card({ scores, complete: true, active: 5, message: "x" })));
  expect(screen.getByRole("link", { name: "Full report" })).toHaveAttribute(
    "href",
    "/app/cvs/job?view=report",
  );
  expect(screen.queryByText("x")).toBeNull();
  expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe(
    "5",
  );
});

it("keeps the result and shows the failure notice when analysis fails later", () => {
  render(withLocale(card({ scores, failed: true })));
  expect(screen.getByRole("alert").textContent).toMatch(/could not finish/);
  expect(
    screen.getByRole("img", { name: "Score 72 of 100" }),
  ).toBeInTheDocument();
});

it("names the progressbar after the score sentence once, with no extra live region", () => {
  render(withLocale(card({ scores })));
  expect(
    screen.getByRole("progressbar", { name: "Score 72 of 100" }),
  ).toBeInTheDocument();
  expect(screen.queryByRole("status")).toBeNull();
});

it("names the progressbar after the current status sentence", () => {
  render(withLocale(card({ message: "Scoring" })));
  expect(
    screen.getByRole("progressbar", { name: "Scoring" }),
  ).toBeInTheDocument();
});
