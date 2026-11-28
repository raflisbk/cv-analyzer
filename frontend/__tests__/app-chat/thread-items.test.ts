import { expect, it } from "vitest";
import {
  buildThreadItems,
  restoredAnalysis,
  type ChatAnalysis,
} from "@/lib/chat-analysis";

const analysis = (over: Partial<ChatAnalysis> = {}): ChatAnalysis => ({
  jobId: "job",
  fileName: "cv.pdf",
  fileSize: 10,
  prompt: "",
  promptSent: false,
  complete: false,
  restored: false,
  at: 0,
  ...over,
});

const messages = [
  { id: "u1", role: "user" as const, text: "q" },
  { id: "a1", role: "assistant" as const, text: "a" },
];

const kinds = (items: ReturnType<typeof buildThreadItems>) =>
  items.map((item) => item.kind);

it("orders upload message, card, then later questions and answers", () => {
  expect(kinds(buildThreadItems(messages, analysis()))).toEqual([
    "upload",
    "analysis",
    "message",
    "message",
  ]);
});

it("appends the analysis after earlier messages when uploaded later", () => {
  expect(kinds(buildThreadItems(messages, analysis({ at: 2 })))).toEqual([
    "message",
    "message",
    "upload",
    "analysis",
  ]);
});

it("restored conversations start with the result card only", () => {
  expect(kinds(buildThreadItems(messages, restoredAnalysis("job")))).toEqual([
    "analysis",
    "message",
    "message",
  ]);
});

it("renders only messages without an analysis", () => {
  expect(kinds(buildThreadItems(messages, null))).toEqual([
    "message",
    "message",
  ]);
  expect(restoredAnalysis(null)).toBeNull();
});

it("marks only the final message as last", () => {
  const items = buildThreadItems(messages, null);
  expect(items.map((item) => item.kind === "message" && item.last)).toEqual([
    false,
    true,
  ]);
});
