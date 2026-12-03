"use client";

import { useState } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import type { GrammarData } from "@/lib/app-api/grammar.types";
import { GrammarNote } from "./grammar-note";
import { GrammarFilters, type GrammarFilter } from "./grammar-filters";
import pane from "../sidebar/pane.module.css";

export function GrammarNotes({
  notes,
  error,
  onResolve,
}: {
  notes: GrammarData["notes"];
  error: string;
  onResolve: (id: string, action: "accept" | "ignore") => void;
}) {
  const { t } = useT();
  const [filter, setFilter] = useState<GrammarFilter>("all");
  return (
    <>
      <p className={pane.muted}>{t("appWorkspacePanel.grammar.hint")}</p>
      <GrammarFilters filter={filter} setFilter={setFilter} notes={notes} />
      {error && (
        <p className={pane.alert} role="alert">
          {error}
        </p>
      )}
      {notes
        .filter((note) => filter === "all" || note.type === filter)
        .map((note) => (
          <GrammarNote
            key={note.id}
            note={note}
            onResolve={(action) => onResolve(note.id, action)}
          />
        ))}
    </>
  );
}
