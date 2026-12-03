import { useT } from "@/components/i18n/i18n-provider";
import { Pill } from "@/components/app-ui/pill";
import { Tag } from "@/components/app-ui/tag";
import type { GrammarData } from "@/lib/app-api/grammar.types";
import pane from "../sidebar/pane.module.css";

type Note = GrammarData["notes"][number];
export function GrammarNote({
  note,
  onResolve,
}: {
  note: Note;
  onResolve: (action: "accept" | "ignore") => void;
}) {
  const { t } = useT();
  const type = t(`appWorkspacePanel.grammar.${note.type}`);
  return (
    <article className={pane.box}>
      <div className={pane.boxHead}>
        <Tag variant={note.type === "style" ? "white" : "ink"}>{type}</Tag>
        <span className={pane.muted}>{note.location}</span>
      </div>
      <p>
        <s className={pane.strike}>{note.before}</s> →{" "}
        <strong>{note.after}</strong>
      </p>
      <div className={pane.actions}>
        <Pill
          variant="ink"
          size="sm"
          aria-label={t("appWorkspacePanel.grammar.acceptLabel", {
            type,
            before: note.before,
            after: note.after,
          })}
          onClick={() => onResolve("accept")}
        >
          {t("appWorkspacePanel.grammar.accept")}
        </Pill>
        <Pill
          size="sm"
          aria-label={t("appWorkspacePanel.grammar.ignoreLabel", {
            type,
            before: note.before,
          })}
          onClick={() => onResolve("ignore")}
        >
          {t("appWorkspacePanel.grammar.ignore")}
        </Pill>
      </div>
    </article>
  );
}
