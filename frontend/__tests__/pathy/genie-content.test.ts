import { describe, expect, it } from "vitest";
import en from "@/lib/i18n/dictionaries/en";
import id from "@/lib/i18n/dictionaries/id";
import {
  GENIE_CONTENT,
  GENIE_TOPICS,
  genieStepKey,
} from "@/lib/pathy/genie-content";
import { genieTopicOrder, hasScoredCv } from "@/lib/pathy/genie-order";
import { PATHY_POSES } from "@/lib/pathy/pose";

function leafKeys(value: object, prefix = ""): string[] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === "string"
      ? [`${prefix}${key}`]
      : leafKeys(child as object, `${prefix}${key}.`),
  );
}

describe("genie content", () => {
  it("keeps the genie keys in parity between locales", () => {
    expect(leafKeys(id.pathy.genie).sort()).toEqual(
      leafKeys(en.pathy.genie).sort(),
    );
    leafKeys(id.pathy.genie).forEach((key) => {
      const value = key
        .split(".")
        .reduce<unknown>(
          (node, part) => (node as Record<string, unknown>)[part],
          id.pathy.genie,
        );
      expect(value).not.toBe("");
    });
  });
  it("has a label and copy for every topic step in both locales", () => {
    for (const topic of GENIE_TOPICS) {
      const spec = GENIE_CONTENT[topic];
      expect(spec.poses.length).toBeGreaterThanOrEqual(3);
      expect(spec.poses.length).toBeLessThanOrEqual(4);
      spec.poses.forEach((pose) => expect(PATHY_POSES).toContain(pose));
      for (const dictionary of [en, id]) {
        const topics = dictionary.pathy.genie.topics[topic] as Record<
          string,
          string
        >;
        expect(topics.label).toBeTruthy();
        spec.poses.forEach((_, step) => {
          const stepKey = genieStepKey(topic, step).split(".").pop() ?? "";
          expect(topics[stepKey]).toBeTruthy();
        });
      }
    }
  });
  it("leads with upload when no CV is scored and lowScore otherwise", () => {
    expect(genieTopicOrder(false)[0]).toBe("upload");
    expect(genieTopicOrder(true)[0]).toBe("lowScore");
    expect(genieTopicOrder(true)).toHaveLength(GENIE_TOPICS.length);
  });
  it("detects a scored CV from the route or a score card", () => {
    expect(hasScoredCv("/app")).toBe(false);
    expect(hasScoredCv("/app/cvs/job-1")).toBe(true);
    const card = document.createElement("button");
    card.setAttribute("data-artifact-trigger", "");
    document.body.append(card);
    expect(hasScoredCv("/app/chat/c1")).toBe(true);
    card.remove();
  });
});
