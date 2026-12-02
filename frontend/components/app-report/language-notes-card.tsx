"use client";

import { useState } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import { Card } from "@/components/app-ui/card";
import { ReportCardHead } from "./report-card-head";
import { reportCols } from "./report-cols";
import rows from "./report-rows.module.css";
import { LanguageNoteRow, type LanguageNote } from "./language-note-row";

export function LanguageNotesCard({
  notes,
  acceptHref,
  resolve,
}: {
  notes: LanguageNote[];
  acceptHref?: string;
  resolve: (id: string, action: "accept" | "ignore") => Promise<void>;
}) {
  const { t } = useT();
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const act = async (id: string, action: "accept" | "ignore") => {
    setBusy(id);
    setFailed(false);
    try {
      await resolve(id, action);
    } catch {
      setFailed(true);
    } finally {
      setBusy(null);
    }
  };
  return (
    <Card
      tone="white"
      span={7}
      className={rows.fill}
      aria-label={t("appReport.view.language.notes")}
    >
      <ReportCardHead title={t("appReport.view.language.notes")}>
        {failed && (
          <span role="alert" className={rows.muted}>
            {t("appReport.view.language.failed")}
          </span>
        )}
      </ReportCardHead>
      <div
        className={`${rows.rows} ${rows.scroll}`}
        style={reportCols("auto minmax(0,1fr) auto")}
      >
        {!notes.length && (
          <p className={rows.empty}>{t("appReport.grammar.none")}</p>
        )}
        {notes.map((note) => (
          <LanguageNoteRow
            key={note.id ?? note.before}
            note={note}
            busy={busy === note.id}
            acceptHref={acceptHref}
            act={act}
          />
        ))}
      </div>
    </Card>
  );
}
