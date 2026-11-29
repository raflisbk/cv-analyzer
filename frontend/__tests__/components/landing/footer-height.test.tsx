import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { useRef } from "react";
import { useFooterHeight } from "@/components/landing/sections/footer/use-footer-height";

let notify: () => void = () => undefined;

class FakeObserver {
  constructor(callback: () => void) {
    notify = callback;
  }
  observe() {}
  disconnect() {}
}

function Probe({ height }: { height: number }) {
  const ref = useRef<HTMLElement>(null);
  useFooterHeight(ref);
  return (
    <footer
      ref={(node) => {
        ref.current = node;
        if (node) {
          Object.defineProperty(node, "offsetHeight", {
            configurable: true,
            get: () => height,
          });
        }
      }}
    />
  );
}

const published = () =>
  document.documentElement.style.getPropertyValue("--footer-height");

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", FakeObserver);
});
afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.style.removeProperty("--footer-height");
});

describe("useFooterHeight", () => {
  it("publishes the footer height on the document element", () => {
    render(<Probe height={375} />);
    expect(published()).toBe("375px");
  });

  it("publishes again when the footer resizes", () => {
    const view = render(<Probe height={375} />);
    view.rerender(<Probe height={237} />);
    notify();
    expect(published()).toBe("237px");
  });

  it("removes the property on unmount", () => {
    const view = render(<Probe height={375} />);
    view.unmount();
    expect(published()).toBe("");
  });
});
