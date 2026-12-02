import { useT } from "@/components/i18n/i18n-provider";
import { Pill } from "@/components/app-ui/pill";
import { Tag } from "@/components/app-ui/tag";
import rows from "./report-rows.module.css";
import lists from "./report-lists.module.css";

export interface LanguageNote {
  id?: string;
  type?: "spelling" | "grammar" | "style";
  before: string;
  after: string;
  location: string;
}

export function LanguageNoteRow({
  note,
  busy,
  acceptHref,
  act,
}: {
  note: LanguageNote;
  busy: boolean;
  acceptHref?: string;
  act: (id: string, action: "accept" | "ignore") => void;
}) {
  const { t } = useT();
  const { id } = note;
  return (
    <div className={rows.row}>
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
      {id && (
        <span className={`${rows.actions} ${rows.nowrap}`}>
          {acceptHref ? (
            <Pill size="sm" variant="ink" href={acceptHref}>
              {t("appReport.view.language.accept")}
            </Pill>
          ) : (
            <Pill
              size="sm"
              variant="ink"
              disabled={busy}
              onClick={() => act(id, "accept")}
            >
              {t("appReport.view.language.accept")}
            </Pill>
          )}
          <Pill size="sm" disabled={busy} onClick={() => act(id, "ignore")}>
            {t("appReport.view.language.ignore")}
          </Pill>
        </span>
      )}
    </div>
  );
}
