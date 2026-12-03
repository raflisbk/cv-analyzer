"use client";

import { useEffect, useState } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import { useAppWorkspaceInlineRewrite } from "@/hooks/use-app-workspace-inline-rewrite";
import { MAX_SELECTION } from "@/components/app-workspace/ask-pathy/instructions";

export type AskPathyStep = "prompt" | "writing" | "result" | "done" | "tooLong";

const DONE_CLOSE_MS = 1100;

interface Options {
  jobId: string;
  text: string;
  source: string;
  onApply: (text: string) => boolean;
  onClose: () => void;
}

function stepOf(
  text: string,
  done: boolean,
  busy: boolean,
  rewrite: string,
): AskPathyStep {
  if (text.length > MAX_SELECTION) {
    return "tooLong";
  }
  if (done) {
    return "done";
  }
  if (busy) {
    return "writing";
  }
  return rewrite ? "result" : "prompt";
}

export function useAskPathyInlineEdit({
  jobId,
  text,
  source,
  onApply,
  onClose,
}: Options) {
  const { t } = useT();
  const [done, setDone] = useState(false);
  const [applyFailed, setApplyFailed] = useState(false);
  const [lastInstruction, setLastInstruction] = useState("");
  const rewrite = useAppWorkspaceInlineRewrite(jobId, text, source, (final) => {
    const applied = onApply(final);
    setApplyFailed(!applied);
    setDone(applied);
  });
  useEffect(() => {
    if (!done) {
      return;
    }
    const timer = window.setTimeout(onClose, DONE_CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [done, onClose]);
  function request(instruction: string) {
    setLastInstruction(instruction);
    setApplyFailed(false);
    void rewrite.requestRewrite(instruction);
  }
  return {
    step: stepOf(text, done, rewrite.busy, rewrite.rewrite),
    rewrite: rewrite.rewrite,
    error: applyFailed ? t("appWorkspace.inline.applyFailed") : rewrite.error,
    request,
    retry: () => request(lastInstruction),
    accept: (provided: string) => {
      setApplyFailed(false);
      rewrite.accept(provided);
    },
  };
}
