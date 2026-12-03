"use client";

import { useT } from "@/components/i18n/i18n-provider";
import { useAppWorkspaceChatMessages } from "@/hooks/use-app-workspace-chat-messages";
import type { WorkspaceFix } from "@/lib/app-workspace/fixes";
import { suggestedChatMessage } from "@/lib/app-workspace/suggested-chat";
import { PaneFrame } from "../sidebar/pane-frame";
import { ChatMessages } from "./chat-messages";
import { ChatComposer } from "./chat-composer";
import { ChatQuickQuestions } from "./chat-quick-questions";
import pane from "../sidebar/pane.module.css";

export function ChatPane({
  jobId,
  fileName,
  onApply,
  onShow,
  suggestedFix,
}: {
  jobId: string;
  fileName: string;
  onApply: (fixId: string) => void;
  onShow: (anchorId: string) => void;
  suggestedFix?: WorkspaceFix;
}) {
  const { t } = useT();
  const { messages, stream, send } = useAppWorkspaceChatMessages(jobId);
  const displayedMessages = messages.length
    ? messages
    : suggestedChatMessage(suggestedFix);
  return (
    <PaneFrame
      title={t("appWorkspace.tabs.chat")}
      subtitle={t("appWorkspacePanel.chat.heading", { file: fileName })}
      help="chat"
      footer={<ChatComposer send={send} busy={stream.isStreaming} />}
    >
      <ChatMessages
        messages={displayedMessages}
        onApply={onApply}
        onShow={onShow}
      />
      <ChatQuickQuestions send={send} />
      {stream.error && (
        <p className={pane.alert} role="alert">
          {t("appWorkspacePanel.chat.error")}
        </p>
      )}
    </PaneFrame>
  );
}
