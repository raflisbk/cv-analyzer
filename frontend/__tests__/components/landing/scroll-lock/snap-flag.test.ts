import { afterEach, describe, expect, it, vi } from "vitest";
import { nativeSnapRequested } from "@/components/landing/scroll-lock/snap-flag";

function visit(search: string) {
  window.history.replaceState(null, "", `/${search}`);
}

afterEach(() => {
  window.localStorage.clear();
  visit("");
  vi.restoreAllMocks();
});

describe("nativeSnapRequested", () => {
  it("is off when neither the query nor storage asks for it", () => {
    expect(nativeSnapRequested()).toBe(false);
  });

  it("turns on from ?snap=css and remembers the choice", () => {
    visit("?snap=css");
    expect(nativeSnapRequested()).toBe(true);
    visit("");
    expect(nativeSnapRequested()).toBe(true);
    expect(window.localStorage.getItem("landing-snap")).toBe("css");
  });

  it("turns on from storage alone", () => {
    window.localStorage.setItem("landing-snap", "css");
    expect(nativeSnapRequested()).toBe(true);
  });

  it("ignores any other stored value", () => {
    window.localStorage.setItem("landing-snap", "lock");
    expect(nativeSnapRequested()).toBe(false);
  });

  it("forgets the choice when the query names another mode", () => {
    window.localStorage.setItem("landing-snap", "css");
    visit("?snap=lock");
    expect(nativeSnapRequested()).toBe(false);
    expect(window.localStorage.getItem("landing-snap")).toBeNull();
  });

  it("still honours the query when storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    visit("?snap=css");
    expect(nativeSnapRequested()).toBe(true);
  });
});
