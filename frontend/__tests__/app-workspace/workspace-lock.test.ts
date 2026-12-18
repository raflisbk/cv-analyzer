import { expect, it } from "vitest";
import { workspaceLock } from "@/components/app-workspace/workspace-lock";

it.each([
  ["ready", true, []],
  ["preparing", false, ["report"]],
  [undefined, false, ["report"]],
  ["failed", false, ["editor", "report"]],
] as const)("locks the header for status %s", (status, ready, locked) => {
  expect(workspaceLock(status)).toEqual({ ready, lockedViews: locked });
});
