import { afterEach, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { useRef } from "react";
import {
  composerPadding,
  useComposerPadding,
} from "@/components/app-chat/use-composer-padding";

let notify: () => void = () => undefined;

class FakeObserver {
  constructor(callback: () => void) {
    notify = callback;
  }
  observe() {}
  disconnect() {}
}

afterEach(() => vi.unstubAllGlobals());

function Probe({ height }: { height: { current: number } }) {
  const ref = useRef<HTMLDivElement>(null);
  const padding = useComposerPadding(ref);
  if (ref.current) {
    ref.current.getBoundingClientRect = () =>
      ({ height: height.current }) as DOMRect;
  }
  return (
    <div>
      <div ref={ref} />
      <output>{padding}</output>
    </div>
  );
}

it("adds 24px to the measured composer height", () => {
  expect(composerPadding(120)).toBe(144);
});

it("follows the composer when it grows with a chip or more lines", () => {
  vi.stubGlobal("ResizeObserver", FakeObserver);
  const height = { current: 100 };
  const { rerender } = render(<Probe height={height} />);
  rerender(<Probe height={height} />);
  act(() => notify());
  expect(screen.getByRole("status")).toHaveTextContent("124");
  height.current = 190;
  act(() => notify());
  expect(screen.getByRole("status")).toHaveTextContent("214");
});
