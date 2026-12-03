import { screen } from "@testing-library/react";
import { render } from "../i18n/render-with-locale";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import "./stub-resize-observer";
import { HistoryPane } from "@/components/app-workspace/panel/history-pane";
import { historyFixture } from "@/lib/app-api/fixtures/history";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}));

it("opens the restore dialog from an older version and cancels it", async () => {
  const user = userEvent.setup();
  render(<HistoryPane jobId="job" versions={historyFixture} />);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Restore" }));
  const dialog = screen.getByRole("dialog", { name: "Restore version" });
  expect(dialog).toHaveTextContent("Restore v1?");
  expect(screen.getByRole("button", { name: "Restore version" })).toHaveFocus();
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("offers restore only for versions that are not current", () => {
  render(<HistoryPane jobId="job" versions={historyFixture} />);
  expect(screen.getAllByRole("button", { name: "Restore" })).toHaveLength(
    historyFixture.filter((version) => !version.current).length,
  );
  expect(screen.getByText("Current")).toBeInTheDocument();
});
