import type { useAskPathyInlineEdit } from "@/hooks/use-ask-pathy-inline-edit";
import { AskPathyPrompt } from "./ask-pathy-prompt";
import { AskPathyResult } from "./ask-pathy-result";
import { AskPathyNotice } from "./ask-pathy-notice";

export function AskPathyStepView({
  flow,
  text,
  onClose,
}: {
  flow: ReturnType<typeof useAskPathyInlineEdit>;
  text: string;
  onClose: () => void;
}) {
  if (flow.step === "prompt") {
    return (
      <AskPathyPrompt text={text} request={flow.request} onLater={onClose} />
    );
  }
  if (flow.step === "result") {
    return (
      <AskPathyResult
        text={text}
        rewrite={flow.rewrite}
        accept={flow.accept}
        retry={flow.retry}
        cancel={onClose}
      />
    );
  }
  return <AskPathyNotice kind={flow.step} text={text} onClose={onClose} />;
}
