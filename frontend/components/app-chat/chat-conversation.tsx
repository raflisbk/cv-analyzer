"use client";

import { useT } from "@/components/i18n/i18n-provider";
import type { ChatMessage } from "@/lib/app-api/conversations.types";
import type { ChatAnalysis } from "@/lib/chat-analysis";
import ChatThread, { type ThreadArtifact } from "./chat-thread";
import styles from "./chat.module.css";

interface ChatConversationProps {
  messages: ChatMessage[];
  busy: boolean;
  error: string;
  onRetry: () => void;
  onRegenerate: () => void;
  artifact?: ThreadArtifact;
  analysis?: ChatAnalysis | null;
  onAnalysisComplete?: () => void;
}

export default function ChatConversation({
  messages,
  busy,
  error,
  onRetry,
  onRegenerate,
  artifact,
  analysis = null,
  onAnalysisComplete,
}: ChatConversationProps) {
  const { t } = useT();
  return (
    <>
      <ChatThread
        messages={messages}
        analysis={analysis}
        busy={busy}
        artifact={artifact}
        onRegenerate={onRegenerate}
        onAnalysisComplete={onAnalysisComplete}
      />
      {error && (
        <p className={styles.error} role="alert">
          {error}{" "}
          <button type="button" onClick={onRetry}>
            {t("app.home.retry")}
          </button>
        </p>
      )}
    </>
  );
}
