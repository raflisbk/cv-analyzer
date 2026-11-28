import { fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubNavBrowser } from "./nav-browser-stubs";

const goTo = vi.hoisted(() => vi.fn());
vi.mock("@/components/landing/scroll-lock/go-to", () => ({ goTo }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

import { I18nProvider } from "@/components/i18n/i18n-provider";
import SectionDots from "@/components/landing/section-dots";

function mountDots() {
  document.body.innerHTML = '<section id="report"></section>';
  const section = document.getElementById("report")!;
  section.scrollIntoView = vi.fn();
  const view = render(
    <I18nProvider initialLocale="en">
      <SectionDots />
    </I18nProvider>,
    { container: document.body.appendChild(document.createElement("div")) },
  );
  return { view, section };
}

beforeEach(() => {
  stubNavBrowser();
  goTo.mockReset();
});
afterEach(() => vi.unstubAllGlobals());

describe("section dots", () => {
  it("send a click through the lock mover and skip native scrolling", () => {
    const { view, section } = mountDots();
    goTo.mockReturnValue(true);
    fireEvent.click(view.getAllByRole("button")[2]);
    expect(goTo).toHaveBeenCalledWith("report");
    expect(section.scrollIntoView).not.toHaveBeenCalled();
  });

  it("fall back to native smooth scrolling when the lock is off", () => {
    const { view, section } = mountDots();
    goTo.mockReturnValue(false);
    fireEvent.click(view.getAllByRole("button")[2]);
    expect(section.scrollIntoView).toHaveBeenCalledWith({
      behavior: "smooth",
      block: "start",
    });
  });

  it("fall back to instant scrolling under reduced motion", () => {
    stubNavBrowser(true);
    const { view, section } = mountDots();
    goTo.mockReturnValue(false);
    fireEvent.click(view.getAllByRole("button")[2]);
    expect(section.scrollIntoView).toHaveBeenCalledWith({
      behavior: "auto",
      block: "start",
    });
  });
});
