import type { ChatMessage } from "@/lib/app-api/conversations.types";

export interface ChatAnalysis {
  jobId: string | null;
  fileName: string;
  fileSize: number | null;
  prompt: string;
  promptSent: boolean;
  complete: boolean;
  restored: boolean;
  at: number;
}

export type ThreadItem =
  | { kind: "message"; key: string; message: ChatMessage; last: boolean }
  | { kind: "upload"; key: string; analysis: ChatAnalysis }
  | { kind: "analysis"; key: string; analysis: ChatAnalysis };

export function buildThreadItems(
  messages: ChatMessage[],
  analysis: ChatAnalysis | null,
): ThreadItem[] {
  const items: ThreadItem[] = [];
  const at = analysis ? Math.min(analysis.at, messages.length) : -1;
  const sentPrompt = sentPromptIndex(messages, analysis);
  messages.forEach((message, index) => {
    if (index === at && analysis) {
      items.push(...analysisItems(analysis));
    }
    if (index === sentPrompt) {
      return;
    }
    items.push({
      kind: "message",
      key: message.id,
      message,
      last: index === messages.length - 1,
    });
  });
  if (analysis && at === messages.length) {
    items.push(...analysisItems(analysis));
  }
  return items;
}

function sentPromptIndex(
  messages: ChatMessage[],
  analysis: ChatAnalysis | null,
): number {
  if (!analysis?.promptSent || !analysis.prompt) {
    return -1;
  }
  return messages.findIndex(
    (message, index) =>
      index >= analysis.at &&
      message.role === "user" &&
      message.text === analysis.prompt,
  );
}

function analysisItems(analysis: ChatAnalysis): ThreadItem[] {
  const card: ThreadItem = {
    kind: "analysis",
    key: "analysis-card",
    analysis,
  };
  return analysis.restored && !analysis.fileName
    ? [card]
    : [{ kind: "upload", key: "analysis-upload", analysis }, card];
}

export function restoredAnalysis(
  jobId: string | null,
  fileName = "",
): ChatAnalysis | null {
  return jobId
    ? {
        jobId,
        fileName,
        fileSize: null,
        prompt: "",
        promptSent: true,
        complete: true,
        restored: true,
        at: 0,
      }
    : null;
}
