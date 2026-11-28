import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { StaleBuildGuard } from "@/components/auth/stale-build-guard";
import { withLocale } from "../i18n/with-locale";

const reload = vi.fn();
type Listener = EventListenerOrEventListenerObject;
const registered: [string, Listener, unknown][] = [];

function installGuard(locale: "en" | "id" = "en") {
  const { container } = render(withLocale(<StaleBuildGuard />, locale));
  const script = container.querySelector("script");
  new Function(script?.textContent ?? "")();
}

function rejectWith(reason: unknown) {
  window.dispatchEvent(
    Object.assign(new Event("unhandledrejection"), { reason }),
  );
}

const chunkError = () =>
  Object.assign(new Error("Loading chunk 7 failed"), {
    name: "ChunkLoadError",
  });

function failScript(src = "/_next/static/chunks/app/page-x.js") {
  const script = document.createElement("script");
  script.src = src;
  document.body.append(script);
  script.dispatchEvent(new Event("error"));
}

describe("StaleBuildGuard", () => {
  beforeEach(() => {
    sessionStorage.clear();
    reload.mockReset();
    vi.stubGlobal("location", { ...window.location, reload });
    const add = window.addEventListener.bind(window);
    vi.spyOn(window, "addEventListener").mockImplementation(
      (type: string, listener: Listener, options?: unknown) => {
        registered.push([type, listener, options]);
        add(type, listener, options as boolean);
      },
    );
  });
  afterEach(() => {
    registered
      .splice(0)
      .forEach(([type, listener, options]) =>
        window.removeEventListener(type, listener, options as boolean),
      );
    document.getElementById("stale-build-guard")?.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("reloads once on a chunk load error", () => {
    installGuard();
    rejectWith(chunkError());
    expect(reload).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  });

  it("never reloads twice and shows the way out", () => {
    installGuard();
    rejectWith(chunkError());
    rejectWith(chunkError());
    expect(reload).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Log in again" })).toBeTruthy();
  });

  it("reloads once on a failed static script then shows the way out", () => {
    installGuard();
    failScript();
    failScript();
    expect(reload).toHaveBeenCalledTimes(1);
    expect(document.getElementById("stale-build-guard")).not.toBeNull();
  });

  it("reloads on a failed dynamic import message", () => {
    installGuard();
    rejectWith(new TypeError("Failed to fetch dynamically imported module: x"));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("shows the way out in Indonesian", () => {
    installGuard("id");
    rejectWith(chunkError());
    rejectWith(chunkError());
    expect(screen.getByRole("button", { name: "Coba lagi" })).toBeTruthy();
  });

  it("shows the way out when sessionStorage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    installGuard();
    rejectWith(chunkError());
    expect(reload).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
  });

  it("ignores unrelated errors and scripts", () => {
    installGuard();
    rejectWith(new Error("boom"));
    failScript("/other/script.js");
    expect(reload).not.toHaveBeenCalled();
    expect(document.getElementById("stale-build-guard")).toBeNull();
  });
});
