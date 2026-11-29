import { GENIE_TOPICS, type GenieTopic } from "./genie-content";

export function hasScoredCv(pathname: string | null): boolean {
  if (pathname?.startsWith("/app/cvs/")) {
    return true;
  }
  return Boolean(document.querySelector("[data-artifact-trigger]"));
}

export function genieTopicOrder(scored: boolean): GenieTopic[] {
  const lead: GenieTopic = scored ? "lowScore" : "upload";
  return [lead, ...GENIE_TOPICS.filter((topic) => topic !== lead)];
}
