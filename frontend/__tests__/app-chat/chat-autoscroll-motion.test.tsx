import { afterEach, expect, it, vi } from "vitest";
import { act, render } from "@testing-library/react";
import { useRef } from "react";
import { useChatAutoscroll } from "@/components/app-chat/use-chat-autoscroll";

function stubMotion(reduced: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reduced && query.includes("reduce"),
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function Probe({ open }: { open: boolean }) {
  const content = useRef<HTMLDivElement>(null);
  const column = useRef<HTMLDivElement>(null);
  const scroll = useChatAutoscroll("s", true, open, content, column);
  return (
    <div ref={column} data-testid="column">
      <div ref={scroll} data-testid="scroll">
        <div ref={content} />
      </div>
    </div>
  );
}

function pinnedAfterToggle() {
  const view = render(<Probe open={false} />);
  const scroll = view.getByTestId("scroll");
  Object.defineProperty(scroll, "scrollHeight", { value: 900 });
  scroll.scrollTop = 0;
  view.rerender(<Probe open />);
  return { scroll, view };
}

it("re-pins right away when motion is reduced", async () => {
  stubMotion(true);
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
    cb(0);
    return 0;
  });
  const { scroll } = pinnedAfterToggle();
  expect(scroll.scrollTop).toBe(900);
});

it("waits for the margin transition to end before re-pinning", () => {
  stubMotion(false);
  const { scroll, view } = pinnedAfterToggle();
  expect(scroll.scrollTop).toBe(0);
  const column = view.getByTestId("column");
  const end = new Event("transitionend") as TransitionEvent;
  Object.defineProperties(end, {
    propertyName: { value: "margin-right" },
    target: { value: column },
  });
  act(() => {
    column.dispatchEvent(end);
  });
  expect(scroll.scrollTop).toBe(900);
});
