import type { PaperBand } from "./band";

export type CvMenuAction =
  | "downloadOriginal"
  | "downloadOptimised"
  | "downloadReport"
  | "match"
  | "newVersion"
  | "versions"
  | "rename"
  | "delete";

const COMPLETE: CvMenuAction[] = [
  "downloadOriginal",
  "downloadOptimised",
  "downloadReport",
  "match",
  "newVersion",
  "versions",
  "rename",
  "delete",
];

export function menuActions(band: PaperBand): CvMenuAction[] {
  if (band === "run") {
    return ["delete"];
  }
  if (band === "fail") {
    return ["downloadOriginal", "delete"];
  }
  return COMPLETE;
}

export function startsGroup(actions: CvMenuAction[], index: number): boolean {
  const manage = (action: CvMenuAction) =>
    action === "rename" || action === "delete";
  return index > 0 && manage(actions[index]) && !manage(actions[index - 1]);
}

export function menuRoute(action: CvMenuAction, jobId: string): string | null {
  const base = `/app/cvs/${encodeURIComponent(jobId)}`;
  if (action === "match") {
    return `${base}?view=editor&tab=match`;
  }
  return action === "versions" ? `${base}?view=editor&tab=history` : null;
}
