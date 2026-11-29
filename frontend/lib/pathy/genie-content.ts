import type { PathyPose } from "./pose";

export const GENIE_TOPICS = [
  "upload",
  "chat",
  "match",
  "lowScore",
  "history",
] as const;

export type GenieTopic = (typeof GENIE_TOPICS)[number];

export interface GenieTopicSpec {
  poses: readonly PathyPose[];
  route: string | null;
}

export const GENIE_CONTENT: Record<GenieTopic, GenieTopicSpec> = {
  upload: { poses: ["guide", "wizard", "idea", "proud"], route: "/app" },
  chat: { poses: ["guide", "idea", "wizard"], route: "/app" },
  match: { poses: ["guide", "map", "idea"], route: "/app/cvs" },
  lowScore: { poses: ["think", "wizard", "idea"], route: "/app/reports" },
  history: { poses: ["map", "guide", "wizard"], route: "/app/cvs" },
};

export function genieStepKey(topic: GenieTopic, step: number): string {
  return `pathy.genie.topics.${topic}.step${step + 1}`;
}
