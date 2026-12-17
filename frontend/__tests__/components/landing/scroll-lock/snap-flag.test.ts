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
  it("is on by default with no query and no stored choice", () => {
    expect(nativeSnapRequested()).toBe(true);
    expect(window.localStorage.getItem("landing-snap")).toBeNull();
  });

  it("falls back to the lock from ?snap=off and remembers it", () => {
    visit("?snap=off");
    expect(nativeSnapRequested()).toBe(false);
    visit("");
    expect(nativeSnapRequested()).toBe(false);
    expect(window.localStorage.getItem("landing-snap")).toBe("off");
  });

  it("falls back to the lock from storage alone", () => {
    window.localStorage.setItem("landing-snap", "off");
    expect(nativeSnapRequested()).toBe(false);
  });

  it("treats any other stored value as snap", () => {
    window.localStorage.setItem("landing-snap", "css");
    expect(nativeSnapRequested()).toBe(true);
  });

  it("clears the stored opt-out when the query names snap", () => {
    window.localStorage.setItem("landing-snap", "off");
    visit("?snap=css");
    expect(nativeSnapRequested()).toBe(true);
    expect(window.localStorage.getItem("landing-snap")).toBeNull();
  });

  it("still honours ?snap=off when storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    visit("?snap=off");
    expect(nativeSnapRequested()).toBe(false);
  });

  it("stays on when storage is unavailable and no query is given", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(nativeSnapRequested()).toBe(true);
  });
});
