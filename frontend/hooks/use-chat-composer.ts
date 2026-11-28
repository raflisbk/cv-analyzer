"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useT } from "@/components/i18n/i18n-provider";
import { useChatComposerInput } from "./use-chat-composer-input";
import { useChatStagedFile } from "./use-chat-staged-file";
import { useChatUpload } from "./use-chat-upload";

interface ComposerOptions {
  onSend: (text: string) => void;
  busy: boolean;
  onAnalyze?: (file: File, prompt: string) => Promise<boolean>;
}

export function useChatComposer({ onSend, busy, onAnalyze }: ComposerOptions) {
  const { t } = useT();
  const router = useRouter();
  const [text, setText] = useState("");
  const staged = useChatStagedFile();
  const upload = useChatUpload();
  const openEditor = async (target: File) => {
    const jobId = await upload.start(target);
    if (jobId) {
      router.push(`/app/cvs/${jobId}?view=editor`);
    }
    return Boolean(jobId);
  };
  const analyze = async (target: File) => {
    const prompt = text.trim();
    setText("");
    staged.remove();
    const started = await (onAnalyze ?? openEditor)(target, prompt);
    if (!started) {
      setText(prompt);
      staged.restore(target);
      staged.fail(t("errors.api.uploadFailed"));
    }
  };
  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    if (busy || upload.pending) {
      return;
    }
    if (staged.file) {
      void analyze(staged.file);
      return;
    }
    const value = text.trim();
    if (value) {
      onSend(value);
      setText("");
    }
  };
  const input = useChatComposerInput(submit, staged.choose);
  return { text, setText, staged, submit, uploading: upload.pending, ...input };
}
