import type { WorkspaceHydration } from "@/lib/workspace";
import type { WorkspaceView } from "./workspace-header";

export interface WorkspaceLock {
  ready: boolean;
  lockedViews: readonly WorkspaceView[];
}

export function workspaceLock(
  status: WorkspaceHydration["status"] | undefined,
): WorkspaceLock {
  if (status === "ready") {
    return { ready: true, lockedViews: [] };
  }
  if (status === "failed") {
    return { ready: false, lockedViews: ["editor", "report"] };
  }
  return { ready: false, lockedViews: ["report"] };
}
