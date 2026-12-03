"use client";

import { useState } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import type { GrammarData } from "@/lib/app-api/grammar.types";
import LoadingSkeleton from "@/components/app-shell/loading-skeleton";
import { PaneFrame } from "../sidebar/pane-frame";
import { PaneError } from "../sidebar/pane-error";
import { GrammarSummary } from "./grammar-summary";
import { GrammarNotes } from "./grammar-notes";
import { GrammarAcceptAll } from "./grammar-accept-all";

type Resolve = (id: string, action: "accept" | "ignore") => Promise<void>;

function countText(t: ReturnType<typeof useT>["t"], count: number) {
  if (!count) {
    return t("appWorkspacePanel.grammar.clean");
  }
  return t(
    count === 1
      ? "appWorkspacePanel.grammar.one"
      : "appWorkspacePanel.grammar.many",
    { count },
  );
}

export function GrammarPane({
  data,
  error,
  retry,
  resolved,
  onResolve,
}: {
  data?: GrammarData;
  error?: Error | null;
  retry?: () => void;
  resolved: Set<string>;
  onResolve: Resolve;
}) {
  const { t } = useT();
  const [updateError, setUpdateError] = useState("");
  const remaining = (data?.notes ?? []).filter(
    (note) => !resolved.has(note.id),
  );
  async function resolve(id: string, action: "accept" | "ignore") {
    try {
      setUpdateError("");
      await onResolve(id, action);
    } catch {
      setUpdateError(t("appWorkspacePanel.grammar.updateFailed"));
    }
  }
  return (
    <PaneFrame
      title={t("appWorkspace.tabs.grammar")}
      subtitle={data && !error ? countText(t, remaining.length) : undefined}
      help="grammarTab"
      footer={
        data &&
        !error && (
          <GrammarAcceptAll
            notes={remaining}
            accept={(id) => resolve(id, "accept")}
          />
        )
      }
    >
      {error ? (
        <PaneError
          message={t("appWorkspacePanel.grammar.error")}
          retry={retry}
        />
      ) : !data ? (
        <LoadingSkeleton label={t("appWorkspacePanel.grammar.loading")} />
      ) : (
        <>
          <GrammarNotes
            notes={remaining}
            error={updateError}
            onResolve={(id, action) => void resolve(id, action)}
          />
          <GrammarSummary stats={data.stats} />
        </>
      )}
    </PaneFrame>
  );
}
