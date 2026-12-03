import { screen } from "@testing-library/react";
import { render } from "../i18n/render-with-locale";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { FixCard } from "@/components/app-workspace/panel/fix-card";

it("waits for a user number before applying a fix", async () => {
  const user = userEvent.setup();
  const onApply = vi.fn(() => true);
  render(
    <FixCard
      fix={{
        id: "one",
        section: "Experience",
        before: "Led a team.",
        after: "Led [how many?] people.",
        explanation: "Add team size",
        label: "noNumber",
        points: 3,
      }}
      index={0}
      open
      onToggle={() => {}}
      onApply={onApply}
    />,
  );
  await user.click(screen.getByRole("button", { name: "Apply" }));
  expect(onApply).not.toHaveBeenCalled();
  expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid number");
  await user.type(screen.getByPlaceholderText("Your number"), "6");
  await user.click(screen.getByRole("button", { name: "Apply" }));
  expect(onApply).toHaveBeenCalledWith(
    "Led 6 people.",
    expect.any(HTMLElement),
    {},
  );
});

it("asks every backend question before applying the rewrite", async () => {
  const user = userEvent.setup();
  const onApply = vi.fn(() => true);
  render(
    <FixCard
      fix={{
        id: "Experience_0_0",
        section: "Experience",
        before: "Led team",
        after: "Led [team size] people in [timeframe]",
        explanation: "Add scale",
        label: "noNumber",
        points: 3,
        needsInput: [
          { token: "[team size]", question: "How many people?" },
          { token: "[timeframe]", question: "Over what period?" },
        ],
      }}
      index={0}
      open
      onToggle={() => {}}
      onApply={onApply}
    />,
  );
  await user.type(screen.getByLabelText("What was the team size?"), "6");
  expect(screen.getByRole("button", { name: "Apply" })).toBeDisabled();
  await user.click(screen.getByRole("button", { name: "Apply" }));
  expect(onApply).not.toHaveBeenCalled();
  await user.type(screen.getByLabelText("What timeframe?"), "2 years");
  await user.click(screen.getByRole("button", { name: "Apply" }));
  expect(onApply).toHaveBeenCalledWith(
    "Led 6 people in 2 years",
    expect.any(HTMLElement),
    {
      "[team size]": "6",
      "[timeframe]": "2 years",
    },
  );
});

it("offers manual editing when the suggestion has no rewrite", async () => {
  const user = userEvent.setup();
  const onApply = vi.fn(() => true);
  const onShow = vi.fn();
  render(
    <FixCard
      fix={{
        id: "Summary_0_0",
        section: "Summary",
        before: "Generic summary",
        after: "",
        explanation: "Make the summary specific",
        label: "missingSection",
        points: 1,
      }}
      index={0}
      open
      onToggle={() => {}}
      onApply={onApply}
      onShow={onShow}
    />,
  );
  expect(screen.getByText("Make the summary specific")).toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "Apply" }),
  ).not.toBeInTheDocument();
  await user.click(
    screen.getByRole("button", { name: "Edit this line yourself" }),
  );
  expect(onShow).toHaveBeenCalledWith("Summary_0_0", "Summary");
  expect(onApply).not.toHaveBeenCalled();
});
