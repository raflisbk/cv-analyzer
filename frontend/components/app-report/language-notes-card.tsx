"use client";

import { useState } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import { Card } from "@/components/app-ui/card";
import { Pill } from "@/components/app-ui/pill";
import { Tag } from "@/components/app-ui/tag";
import { ReportCardHead } from "./report-card-head";
import { reportCols } from "./report-cols";
import rows from "./report-rows.module.css";
import lists from "./report-lists.module.css";

interface LanguageNote {
  id?: string;
  type?: "spelling" | "grammar" | "style";
  before: string;
  after: string;
  location: string;
}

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
          <div className={rows.row} key={note.id ?? note.before}>
            {note.type ? (
              <Tag variant={note.type === "style" ? "white" : "ink"}>
                {t(`appReport.grammar.${note.type}`)}
              </Tag>
            ) : (
              <span />
            )}
            <span className={`${rows.name} ${lists.change}`}>
              <s>{note.before}</s> → {note.after}
              <small>{note.location}</small>
            </span>
            {note.id && (
              <span className={`${rows.actions} ${rows.nowrap}`}>
                {acceptHref ? (
                  <Pill size="sm" variant="ink" href={acceptHref}>
                    {t("appReport.view.language.accept")}
                  </Pill>
                ) : (
                  <Pill
                    size="sm"
                    variant="ink"
                    disabled={busy === note.id}
                    onClick={() => act(note.id!, "accept")}
                  >
                    {t("appReport.view.language.accept")}
                  </Pill>
                )}
                <Pill
                  size="sm"
                  disabled={busy === note.id}
                  onClick={() => act(note.id!, "ignore")}
                >
                  {t("appReport.view.language.ignore")}
                </Pill>
              </span>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
