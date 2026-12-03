import { useState } from "react";
import { screen } from "@testing-library/react";
import { render } from "../i18n/render-with-locale";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { scrollEdges } from "@/lib/app-workspace/tabs";
import { SidebarRail } from "@/components/app-workspace/sidebar/sidebar-rail";
import type { WorkspaceTab } from "@/components/app-workspace/workspace-panel";

function RailFixture({ fixCount = 3, grammarCount = 7 }) {
  const [tab, setTab] = useState<WorkspaceTab>("report");
  return (
    <SidebarRail
      tab={tab}
      setTab={setTab}
      fixCount={fixCount}
      grammarCount={grammarCount}
    />
  );
}

it("renders a vertical tablist with seven tabs", () => {
  render(<RailFixture />);
  const list = screen.getByRole("tablist", { name: "Workspace panel" });
  expect(list).toHaveAttribute("aria-orientation", "vertical");
  const tabs = screen.getAllByRole("tab");
  expect(tabs).toHaveLength(7);
  expect(tabs[0]).toHaveAttribute("aria-selected", "true");
  expect(tabs[0]).toHaveAttribute("aria-controls", "pane-report");
  expect(tabs[0]).toHaveAttribute("tabindex", "0");
  expect(tabs[1]).toHaveAttribute("tabindex", "-1");
});

it("moves focus and selection with arrow up and down", async () => {
  const user = userEvent.setup();
  render(<RailFixture />);
  const report = screen.getByRole("tab", { name: "Report" });
  report.focus();
  await user.keyboard("{ArrowDown}");
  const fixes = screen.getByRole("tab", { name: "Fixes, 3 open" });
  expect(fixes).toHaveFocus();
  expect(fixes).toHaveAttribute("aria-selected", "true");
  expect(report).toHaveAttribute("aria-selected", "false");
  await user.keyboard("{ArrowUp}{ArrowUp}");
  expect(screen.getByRole("tab", { name: "Chat" })).toHaveFocus();
});

it("jumps to the first and last tab with Home and End", async () => {
  const user = userEvent.setup();
  render(<RailFixture />);
  screen.getByRole("tab", { name: "Report" }).focus();
  await user.keyboard("{End}");
  expect(screen.getByRole("tab", { name: "Chat" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await user.keyboard("{Home}");
  expect(screen.getByRole("tab", { name: "Report" })).toHaveFocus();
});

it("selects a tab on click and shows the short label", async () => {
  const user = userEvent.setup();
  render(<RailFixture />);
  const match = screen.getByRole("tab", { name: "Job match" });
  expect(match).toHaveTextContent("Job");
  await user.click(match);
  expect(match).toHaveAttribute("aria-selected", "true");
});

it("shows count badges for fixes and grammar only when open", () => {
  render(<RailFixture />);
  expect(screen.getByRole("tab", { name: "Fixes, 3 open" })).toHaveTextContent(
    "3",
  );
  expect(
    screen.getByRole("tab", { name: "Grammar, 7 open" }),
  ).toHaveTextContent("7");
});

it("hides the badges when nothing is open", () => {
  render(<RailFixture fixCount={0} grammarCount={0} />);
  expect(screen.getByRole("tab", { name: "Fixes" })).toHaveTextContent(
    /^Fixes$/,
  );
  expect(screen.getByRole("tab", { name: "Grammar" })).toHaveTextContent(
    /^Grammar$/,
  );
});

it("flags the scroll edges when the row overflows", () => {
  expect(scrollEdges(0, 300, 500)).toEqual({ start: false, end: true });
  expect(scrollEdges(100, 300, 500)).toEqual({ start: true, end: true });
  expect(scrollEdges(200, 300, 500)).toEqual({ start: true, end: false });
  expect(scrollEdges(0, 500, 500)).toEqual({ start: false, end: false });
});
