import { screen } from "@testing-library/react";
import { render } from "../i18n/render-with-locale";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import "./stub-resize-observer";
import { ChatPane } from "@/components/app-workspace/panel/chat-pane";

const send = vi.fn();
let busy = false;

vi.mock("@/hooks/use-app-workspace-chat-messages", () => ({
  useAppWorkspaceChatMessages: () => ({
    messages: [],
    stream: { isStreaming: busy, error: null },
    send,
  }),
}));

beforeEach(() => {
  send.mockClear();
  busy = false;
});

function show() {
  render(
    <ChatPane
      jobId="job"
      fileName="cv.pdf"
      onApply={vi.fn()}
      onShow={vi.fn()}
    />,
  );
}

it("shows the empty state with the chat icon", () => {
  show();
  expect(
    screen.getByText(
      "Ask a question about this CV. Your chat stays with this file.",
    ),
  ).toBeInTheDocument();
  expect(
    screen.getByText("Chat about cv.pdf · saved in history"),
  ).toBeVisible();
});

it("sends the typed message and clears the composer", async () => {
  const user = userEvent.setup();
  show();
  const input = screen.getByRole("textbox", { name: "Ask about this CV" });
  await user.type(input, "Is my summary too long?");
  await user.click(screen.getByRole("button", { name: "Send" }));
  expect(send).toHaveBeenCalledWith("Is my summary too long?");
  expect(input).toHaveValue("");
});

it("sends a quick question", async () => {
  const user = userEvent.setup();
  show();
  await user.click(
    screen.getByRole("button", { name: "What should I fix first?" }),
  );
  expect(send).toHaveBeenCalledWith("What should I fix first?");
});

it("disables sending while a reply streams", () => {
  busy = true;
  show();
  expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
});
