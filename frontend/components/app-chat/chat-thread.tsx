"use client";

import { useT } from "@/components/i18n/i18n-provider";
import type { ChatMessage } from "@/lib/app-api/conversations.types";
import { buildThreadItems, type ChatAnalysis } from "@/lib/chat-analysis";
import AnalysisItem from "./analysis-item";
import ChatMessageView from "./chat-message";
import UploadMessage from "./upload-message";
import styles from "./chat.module.css";

export interface ThreadArtifact {
  jobId: string;
  cardIds: Set<string>;
  open: boolean;
  show: () => void;
}

export default function ChatThread({
  messages,
  analysis = null,
  busy,
  artifact,
  onRegenerate,
  onAnalysisComplete,
}: {
  messages: ChatMessage[];
  analysis?: ChatAnalysis | null;
  busy: boolean;
  artifact?: ThreadArtifact;
  onRegenerate?: () => void;
  onAnalysisComplete?: () => void;
}) {
  const { t } = useT();
  return (
    <div
      className={styles.thread}
      aria-live="polite"
      aria-label={t("app.chat.thread")}
    >
      {buildThreadItems(messages, analysis).map((item) => {
        if (item.kind === "upload") {
          return <UploadMessage key={item.key} analysis={item.analysis} />;
        }
        if (item.kind === "analysis") {
          return (
            <AnalysisItem
              key={item.key}
              analysis={item.analysis}
              onComplete={onAnalysisComplete}
            />
          );
        }
        const { message, last } = item;
        return (
          <ChatMessageView
            key={item.key}
            message={message}
            streaming={busy && last}
            artifact={artifact?.cardIds.has(message.id) ? artifact : undefined}
            onRegenerate={last && !busy ? onRegenerate : undefined}
          />
        );
      })}
    </div>
  );
}
