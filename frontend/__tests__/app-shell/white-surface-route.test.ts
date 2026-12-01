import { expect, it } from "vitest";
import {
  isChatRoute,
  isWhiteSurfaceRoute,
} from "@/components/app-shell/chat-route";

it.each([
  ["/app", true],
  ["/app/chat/abc", true],
  ["/app/cvs", true],
  ["/app/cvs/job-1", true],
  ["/app/reports", false],
  [null, false],
])("isWhiteSurfaceRoute(%s) is %s", (path, expected) => {
  expect(isWhiteSurfaceRoute(path)).toBe(expected);
});

it("does not treat /app/cvs as a chat route", () => {
  expect(isChatRoute("/app/cvs")).toBe(false);
});
