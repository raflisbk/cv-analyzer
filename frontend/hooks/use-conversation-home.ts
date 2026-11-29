"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createConversation } from "@/lib/app-api/conversations";
import { chatHref, writeActiveConversation } from "@/lib/active-conversation";
import type { ConversationSummary } from "@/lib/app-api/conversations.types";
import {
  CONVERSATIONS_KEY,
  insertRow,
} from "@/components/app-shell/history/conversation-cache";
import type { ChatAnalysis } from "@/lib/chat-analysis";
import { useChatUpload } from "./use-chat-upload";
import { useConversationSend } from "./use-conversation-send";

export function useConversationHome() {
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<ChatAnalysis | null>(null);
  const upload = useChatUpload();
  const queryClient = useQueryClient();
  const opening = useRef<Promise<string> | null>(null);
  const open = (scopeJobId?: string) => {
    opening.current ??= createConversation(scopeJobId)
      .then((conversation) => {
        setConversationId(conversation.id);
        writeActiveConversation(conversation.id);
        window.history.replaceState(null, "", chatHref(conversation.id));
        queryClient.setQueryData<ConversationSummary[]>(
          CONVERSATIONS_KEY,
          (list) => list && insertRow(list, conversation),
        );
        void queryClient.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
        return conversation.id;
      })
      .catch((error: unknown) => {
        opening.current = null;
        throw error;
      });
    return opening.current;
  };
  const getId = async () => conversationId ?? open(jobId ?? undefined);
  const chat = useConversationSend(getId);
  const { send, busy } = chat;
  const startAnalysis = async (file: File, prompt: string) => {
    setAnalysis({
      jobId: null,
      fileName: file.name,
      fileSize: file.size,
      prompt,
      promptSent: false,
      complete: false,
      restored: false,
      at: chat.messages.length,
    });
    const id = await upload.start(file);
    if (!id) {
      setAnalysis(null);
      return false;
    }
    setJobId(id);
    setAnalysis((current) => current && { ...current, jobId: id });
    await open(id).catch(() => undefined);
    return true;
  };
  const markComplete = () =>
    setAnalysis((current) => current && { ...current, complete: true });
  const pendingPrompt =
    analysis?.complete && !analysis.promptSent && analysis.prompt
      ? analysis.prompt
      : "";
  useEffect(() => {
    if (pendingPrompt && !busy) {
      setAnalysis((current) => current && { ...current, promptSent: true });
      void send(pendingPrompt);
    }
  }, [pendingPrompt, busy, send]);
  return { ...chat, jobId, setJobId, analysis, startAnalysis, markComplete };
}
