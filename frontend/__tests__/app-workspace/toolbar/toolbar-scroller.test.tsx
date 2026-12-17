import { afterEach, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { ToolbarScroller } from "@/components/app-workspace/toolbar/toolbar-scroller";
import { overflowEdges } from "@/components/app-workspace/toolbar/use-toolbar-overflow";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function scrollBox(
  scrollLeft: number,
  clientWidth: number,
  scrollWidth: number,
) {
  return { scrollLeft, clientWidth, scrollWidth } as HTMLElement;
}

function setMetrics(
  node: HTMLElement,
  clientWidth: number,
  scrollWidth: number,
) {
  Object.defineProperty(node, "clientWidth", { value: clientWidth });
  Object.defineProperty(node, "scrollWidth", { value: scrollWidth });
}

const fade = (side: "start" | "end") =>
  document.querySelector(`[data-side="${side}"]`);

it.each([
  [0, 300, 300, false, false],
  [0, 300, 1000, false, true],
  [350, 300, 1000, true, true],
  [700, 300, 1000, true, false],
  [699, 300, 1000, true, false],
  [1, 300, 1000, false, true],
])(
  "scrollLeft %i in %i of %i shows start %s and end %s",
  (scrollLeft, clientWidth, scrollWidth, start, end) => {
    expect(
      overflowEdges(scrollBox(scrollLeft, clientWidth, scrollWidth)),
    ).toEqual({ start, end });
  },
);

it("renders a labelled toolbar with hidden fades", () => {
  render(
    <ToolbarScroller label="Formatting">
      <button type="button">Bold</button>
    </ToolbarScroller>,
  );
  expect(screen.getByRole("toolbar", { name: "Formatting" })).toContainElement(
    screen.getByRole("button", { name: "Bold" }),
  );
  expect(fade("start")).toHaveAttribute("aria-hidden", "true");
  expect(fade("start")).toHaveAttribute("data-visible", "false");
  expect(fade("end")).toHaveAttribute("data-visible", "false");
});

it("moves the fades to the side that still hides tools as it scrolls", () => {
  render(
    <ToolbarScroller label="Formatting">
      <button type="button">Bold</button>
    </ToolbarScroller>,
  );
  const toolbar = screen.getByRole("toolbar");
  setMetrics(toolbar, 300, 1000);
  fireEvent.scroll(toolbar, { target: { scrollLeft: 0 } });
  expect(fade("start")).toHaveAttribute("data-visible", "false");
  expect(fade("end")).toHaveAttribute("data-visible", "true");
  fireEvent.scroll(toolbar, { target: { scrollLeft: 400 } });
  expect(fade("start")).toHaveAttribute("data-visible", "true");
  expect(fade("end")).toHaveAttribute("data-visible", "true");
  fireEvent.scroll(toolbar, { target: { scrollLeft: 700 } });
  expect(fade("start")).toHaveAttribute("data-visible", "true");
  expect(fade("end")).toHaveAttribute("data-visible", "false");
});

it("re-measures when the toolbar or one of its tools is resized", () => {
  const callbacks: (() => void)[] = [];
  const observed: Element[] = [];
  const disconnect = vi.fn();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        callbacks.push(callback);
      }
      observe(target: Element) {
        observed.push(target);
      }
      disconnect = disconnect;
    },
  );
  const { unmount } = render(
    <ToolbarScroller label="Formatting">
      <button type="button">Bold</button>
    </ToolbarScroller>,
  );
  expect(observed).toEqual([
    screen.getByRole("toolbar"),
    screen.getByRole("button", { name: "Bold" }),
  ]);
  expect(fade("end")).toHaveAttribute("data-visible", "false");
  setMetrics(screen.getByRole("toolbar"), 300, 1000);
  act(() => callbacks.forEach((callback) => callback()));
  expect(fade("end")).toHaveAttribute("data-visible", "true");
  unmount();
  expect(disconnect).toHaveBeenCalled();
});
