"use client";

import { useEffect, useState } from "react";
import { createConversation } from "@/lib/app-api/conversations";
import type { ChatAnalysis } from "@/lib/chat-analysis";
import { useChatUpload } from "./use-chat-upload";
import { useConversationSend } from "./use-conversation-send";

export function useConversationHome() {
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<ChatAnalysis | null>(null);
  const upload = useChatUpload();
  const getId = async () => {
    if (conversationId) {
      return conversationId;
    }
    const conversation = await createConversation(jobId ?? undefined);
    setConversationId(conversation.id);
    return conversation.id;
  };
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
