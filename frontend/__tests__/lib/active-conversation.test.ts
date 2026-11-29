import { afterEach, expect, it, vi } from "vitest";
import {
  chatHref,
  clearActiveConversation,
  readActiveConversation,
  writeActiveConversation,
} from "@/lib/active-conversation";

afterEach(() => {
  window.sessionStorage.clear();
  vi.restoreAllMocks();
});

it("round-trips and clears the active conversation id", () => {
  writeActiveConversation("abc");
  expect(readActiveConversation()).toBe("abc");
  clearActiveConversation();
  expect(readActiveConversation()).toBeNull();
});

it("survives a blocked storage", () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  expect(() => writeActiveConversation("abc")).not.toThrow();
  expect(readActiveConversation()).toBeNull();
});

it("links to the active thread or the empty chat", () => {
  expect(chatHref("abc")).toBe("/app/chat/abc");
  expect(chatHref(null)).toBe("/app");
});
