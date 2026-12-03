import { useState } from "react";
import { screen } from "@testing-library/react";
import { render } from "../i18n/render-with-locale";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import "./stub-resize-observer";
import { GrammarPane } from "@/components/app-workspace/panel/grammar-pane";
import type { GrammarData } from "@/lib/app-api/grammar.types";

const data: GrammarData = {
  stats: {
    readingGrade: 9,
    wordsPerSentence: 14,
    passiveLines: 1,
    tone: "Confident",
  },
  notes: [
    {
      id: "one",
      type: "spelling",
      location: "Experience",
      before: "recieve",
      after: "receive",
    },
  ],
};

function GrammarFixture() {
  const [resolved, setResolved] = useState<Set<string>>(() => new Set());
  return (
    <GrammarPane
      data={data}
      resolved={resolved}
      onResolve={async (id) =>
        setResolved((current) => new Set(current).add(id))
      }
    />
  );
}

it("updates the note count and shows the clean state after accepting", async () => {
  const user = userEvent.setup();
  render(<GrammarFixture />);
  expect(screen.getByText("1 note to review")).toBeInTheDocument();
  await user.click(
    screen.getByRole("button", { name: /Accept spelling change/ }),
  );
  expect(screen.getByText("Clean copy!")).toBeInTheDocument();
  expect(screen.queryByText("recieve")).not.toBeInTheDocument();
});

it("ignores a note through its own action", async () => {
  const user = userEvent.setup();
  const onResolve = vi.fn(async () => {});
  render(
    <GrammarPane data={data} resolved={new Set()} onResolve={onResolve} />,
  );
  await user.click(
    screen.getByRole("button", { name: /Ignore spelling change/ }),
  );
  expect(onResolve).toHaveBeenCalledWith("one", "ignore");
});

it("accepts every spelling and grammar note from the footer", async () => {
  const user = userEvent.setup();
  const onResolve = vi.fn(async () => {});
  const withStyle: GrammarData = {
    ...data,
    notes: [
      ...data.notes,
      {
        id: "two",
        type: "style",
        location: "Summary",
        before: "a",
        after: "b",
      },
    ],
  };
  render(
    <GrammarPane data={withStyle} resolved={new Set()} onResolve={onResolve} />,
  );
  await user.click(
    screen.getByRole("button", { name: "Accept all spelling and grammar" }),
  );
  expect(onResolve).toHaveBeenCalledTimes(1);
  expect(onResolve).toHaveBeenCalledWith("one", "accept");
});

it("filters notes by type", async () => {
  const user = userEvent.setup();
  render(<GrammarFixture />);
  await user.click(screen.getByRole("button", { name: "style 0" }));
  expect(screen.queryByText("recieve")).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "all 1" }));
  expect(screen.getByText("recieve")).toBeInTheDocument();
});

it("reports a failed update", async () => {
  const user = userEvent.setup();
  render(
    <GrammarPane
      data={data}
      resolved={new Set()}
      onResolve={async () => {
        throw new Error("offline");
      }}
    />,
  );
  await user.click(
    screen.getByRole("button", { name: /Accept spelling change/ }),
  );
  expect(screen.getByRole("alert")).toHaveTextContent("could not be updated");
});
