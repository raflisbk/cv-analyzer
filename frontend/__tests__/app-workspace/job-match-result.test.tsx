import { screen } from "@testing-library/react";
import { render } from "../i18n/render-with-locale";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import "./stub-resize-observer";
import { JobMatchPane } from "@/components/app-workspace/panel/job-match-pane";
import { jobMatchFixture } from "@/lib/app-api/fixtures/jobmatch";

vi.mock("@/lib/app-api/jobmatch", () => ({
  matchJob: vi.fn(async () => jobMatchFixture),
}));

async function matched(onAdd = vi.fn(() => true), openFixes = vi.fn()) {
  const user = userEvent.setup();
  render(<JobMatchPane jobId="job" onAdd={onAdd} openFixes={openFixes} />);
  const field = screen.getByRole("textbox", { name: "Job description" });
  await user.clear(field);
  await user.type(
    field,
    "Product designer with research and A/B testing.".repeat(2),
  );
  await user.click(screen.getByRole("button", { name: "Match with my CV" }));
  return user;
}

it("shows the match ring and requirements after matching", async () => {
  await matched();
  expect(screen.getByText(jobMatchFixture.headline)).toBeInTheDocument();
  expect(
    screen.getByRole("img", { name: `${jobMatchFixture.score}% job match` }),
  ).toBeInTheDocument();
  expect(screen.getByText(/A\/B testing · must/)).toBeInTheDocument();
});

it("confirms a missing skill before adding it", async () => {
  const onAdd = vi.fn(() => true);
  const user = await matched(onAdd);
  await user.click(screen.getAllByRole("button", { name: "Add" })[0]);
  expect(
    screen.getByText("Have you used A/B testing in your work?"),
  ).toBeInTheDocument();
  expect(onAdd).not.toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "Yes, add to Skills" }));
  expect(onAdd).toHaveBeenCalledWith("A/B testing");
  expect(
    screen.queryByText("Have you used A/B testing in your work?"),
  ).not.toBeInTheDocument();
});

it("tailors the CV from the footer", async () => {
  const openFixes = vi.fn();
  const user = await matched(
    vi.fn(() => true),
    openFixes,
  );
  await user.click(
    screen.getByRole("button", { name: "Tailor my CV to this job" }),
  );
  expect(openFixes).toHaveBeenCalled();
});
