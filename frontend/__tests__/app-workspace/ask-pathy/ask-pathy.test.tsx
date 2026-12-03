import { useState } from "react";
import { act, fireEvent, screen } from "@testing-library/react";
import { render } from "../../i18n/render-with-locale";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AskPathy } from "@/components/app-workspace/ask-pathy/ask-pathy";

const requestInlineRewrite = vi.hoisted(() => vi.fn());
vi.mock("@/lib/app-api/workspace", () => ({ requestInlineRewrite }));

const target = {
  text: "Led the design team",
  rect: DOMRect.fromRect({ x: 200, y: 120, width: 140, height: 20 }),
};

function renderAsk(overrides: Partial<Parameters<typeof AskPathy>[0]> = {}) {
  const props = {
    jobId: "job-1",
    source: "Led the design team for 3 years",
    target,
    onApply: vi.fn(() => true),
    onClose: vi.fn(),
    returnFocus: vi.fn(),
    ...overrides,
  };
  render(<AskPathy {...props} />);
  return props;
}

function pose() {
  return screen.getByRole("dialog").querySelector("img")?.dataset.pose;
}

async function rewriteTo(output: string) {
  requestInlineRewrite.mockResolvedValueOnce(output);
  fireEvent.click(screen.getByRole("button", { name: "Shorter" }));
  fireEvent.click(screen.getByRole("button", { name: "Rewrite" }));
  await screen.findByText("How about this?");
}

beforeEach(() => requestInlineRewrite.mockReset());
afterEach(() => vi.useRealTimers());

describe("Ask Pathy", () => {
  it("shows the Tanya Pathy pill first and opens the popover on click", () => {
    renderAsk();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ask Pathy" }));
    expect(
      screen.getByRole("dialog", { name: "Edit with Pathy" }),
    ).toBeVisible();
    expect(screen.getByText("What should I turn this into?")).toBeVisible();
    expect(screen.getByLabelText("Request for Pathy")).toHaveFocus();
    expect(pose()).toBe("think");
  });

  it("uses Pathy's Indonesian voice", () => {
    render(
      <AskPathy
        jobId="job-1"
        source=""
        target={target}
        startOpen
        onApply={() => true}
        onClose={vi.fn()}
      />,
      "id",
    );
    expect(screen.getByText("Mau aku ubah jadi apa?")).toBeVisible();
    expect(screen.getByRole("button", { name: "Tulis ulang" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Nanti saja" })).toBeVisible();
  });

  it("fills the prompt from a chip and sends its guarded instruction", async () => {
    renderAsk({ startOpen: true });
    fireEvent.click(screen.getByRole("button", { name: "Add numbers" }));
    expect(screen.getByLabelText("Request for Pathy")).toHaveValue(
      "Add numbers",
    );
    requestInlineRewrite.mockResolvedValueOnce(
      "Led a team of [number] designers",
    );
    fireEvent.click(screen.getByRole("button", { name: "Rewrite" }));
    expect(requestInlineRewrite).toHaveBeenCalledWith(
      "job-1",
      target.text,
      expect.stringContaining("never invent a number"),
    );
    await screen.findByText("How about this?");
  });

  it("swaps pose per state and applies through the inline edit endpoint", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const props = renderAsk({ startOpen: true });
    let resolve: (value: string) => void = () => undefined;
    requestInlineRewrite.mockReturnValueOnce(
      new Promise((done) => (resolve = done)),
    );
    fireEvent.change(screen.getByLabelText("Request for Pathy"), {
      target: { value: "make it punchy" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Rewrite" }));
    expect(await screen.findByText("One moment, I'm writing it")).toBeVisible();
    expect(pose()).toBe("think");
    await act(async () => resolve("Led the design team of 3"));
    expect(pose()).toBe("idea");
    fireEvent.click(screen.getByRole("button", { name: "Use this" }));
    expect(props.onApply).toHaveBeenCalledWith("Led the design team of 3");
    expect(screen.getByText(/Done, it's in/)).toBeVisible();
    expect(pose()).toBe("cheer");
    act(() => vi.advanceTimersByTime(1200));
    expect(props.onClose).toHaveBeenCalled();
  });

  it("blocks a rewrite that invents a number", async () => {
    const props = renderAsk({ startOpen: true });
    await rewriteTo("Led the design team of 12 people");
    fireEvent.click(screen.getByRole("button", { name: "Use this" }));
    expect(screen.getByRole("alert")).toHaveTextContent("isn't in your CV");
    expect(props.onApply).not.toHaveBeenCalled();
  });

  it("retries with the last instruction", async () => {
    renderAsk({ startOpen: true });
    await rewriteTo("Led design");
    requestInlineRewrite.mockResolvedValueOnce("Led design well");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(requestInlineRewrite).toHaveBeenLastCalledWith(
      "job-1",
      target.text,
      "Make this shorter",
    );
    expect(await screen.findByText("Led design well")).toBeVisible();
  });

  it("tells the user when the text can no longer be applied", async () => {
    renderAsk({ startOpen: true, onApply: vi.fn(() => false) });
    await rewriteTo("Led design");
    fireEvent.click(screen.getByRole("button", { name: "Use this" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "couldn't find that text",
    );
  });

  it("closes on Escape and returns focus to the document", () => {
    const returnFocus = vi.fn();
    function Host() {
      const [open, setOpen] = useState(true);
      return open ? (
        <AskPathy
          jobId="job-1"
          source=""
          target={target}
          startOpen
          onApply={() => true}
          onClose={() => setOpen(false)}
          returnFocus={returnFocus}
        />
      ) : null;
    }
    render(<Host />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(returnFocus).toHaveBeenCalledOnce();
  });

  it("closes on an outside click but not on a click inside", () => {
    const props = renderAsk({ startOpen: true });
    fireEvent.mouseDown(screen.getByText("What should I turn this into?"));
    expect(props.onClose).not.toHaveBeenCalled();
    fireEvent.mouseDown(document.body);
    expect(props.onClose).toHaveBeenCalled();
  });

  it("asks for a shorter selection when the text is too long", () => {
    renderAsk({
      startOpen: true,
      target: { ...target, text: "x".repeat(501) },
    });
    expect(screen.getByText(/500 characters or fewer/)).toBeVisible();
    expect(
      screen.queryByRole("button", { name: "Rewrite" }),
    ).not.toBeInTheDocument();
  });
});
