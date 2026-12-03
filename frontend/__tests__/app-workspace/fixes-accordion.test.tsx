import { screen } from "@testing-library/react";
import { render } from "../i18n/render-with-locale";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import "./stub-resize-observer";
import { FixesPane } from "@/components/app-workspace/panel/fixes-pane";
import type { WorkspaceFix } from "@/lib/app-workspace/fixes";

const fixes: WorkspaceFix[] = [
  {
    id: "a",
    section: "Experience",
    before: "Worked on design",
    after: "Designed the checkout flow",
    explanation: "Lead with a strong verb",
    label: "vagueVerb",
    points: 3,
  },
  {
    id: "b",
    section: "Summary",
    before: "Generic summary",
    after: "Product designer for fintech",
    explanation: "Make the summary specific",
    label: "missingSection",
    points: 1,
  },
];

function header(name: string) {
  return screen.getByRole("button", { name: new RegExp(name) });
}

it("expands and collapses a fix row", async () => {
  const user = userEvent.setup();
  render(<FixesPane fixes={fixes} onApply={() => true} />);
  expect(header("Lead with")).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByText("Designed the checkout flow")).toBeNull();
  await user.click(header("Lead with"));
  expect(header("Lead with")).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("Designed the checkout flow")).toBeInTheDocument();
  await user.click(header("Lead with"));
  expect(header("Lead with")).toHaveAttribute("aria-expanded", "false");
});

it("keeps only one fix open at a time", async () => {
  const user = userEvent.setup();
  render(<FixesPane fixes={fixes} onApply={() => true} />);
  await user.click(header("Lead with"));
  await user.click(header("Make the summary"));
  expect(header("Lead with")).toHaveAttribute("aria-expanded", "false");
  expect(header("Make the summary")).toHaveAttribute("aria-expanded", "true");
});

it("shows the number, points and kind of every fix", () => {
  render(<FixesPane fixes={fixes} onApply={() => true} />);
  const first = header("Lead with");
  expect(first).toHaveTextContent("1");
  expect(first).toHaveTextContent("+3 pts");
  expect(first).toHaveTextContent("Vague verb");
});

it("applies with an ink pill and shows the line in the CV", async () => {
  const user = userEvent.setup();
  const onApply = vi.fn(() => true);
  const onShow = vi.fn();
  render(<FixesPane fixes={fixes} onApply={onApply} onShow={onShow} />);
  await user.click(header("Lead with"));
  await user.click(screen.getByRole("button", { name: "Show in CV" }));
  expect(onShow).toHaveBeenCalledWith("a", "Experience");
  await user.click(screen.getByRole("button", { name: "Apply" }));
  expect(onApply).toHaveBeenCalledWith(
    fixes[0],
    "Designed the checkout flow",
    expect.any(HTMLElement),
    {},
  );
});

it("shows the review progress in the footer", () => {
  render(
    <FixesPane fixes={fixes} appliedCount={2} bonus={4} onApply={() => true} />,
  );
  expect(screen.getByText("2 of 4 left · biggest impact first")).toBeVisible();
  const bar = screen.getByRole("progressbar", {
    name: "2 of 4 fixes applied",
  });
  expect(bar).toHaveAttribute("aria-valuenow", "50");
  expect(screen.getByText("2/4")).toBeInTheDocument();
});

it("says when every fix is reviewed", () => {
  render(<FixesPane fixes={[]} appliedCount={3} onApply={() => true} />);
  expect(screen.getByText("All fixes reviewed.")).toBeInTheDocument();
});
