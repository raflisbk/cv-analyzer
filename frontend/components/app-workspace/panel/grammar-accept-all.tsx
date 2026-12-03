import { useT } from "@/components/i18n/i18n-provider";
import { Pill } from "@/components/app-ui/pill";
import type { GrammarData } from "@/lib/app-api/grammar.types";

export function GrammarAcceptAll({
  notes,
  accept,
}: {
  notes: GrammarData["notes"];
  accept: (id: string) => Promise<void>;
}) {
  const { t } = useT();
  const fixable = notes.filter((note) => note.type !== "style");
  if (!fixable.length) {
    return null;
  }
  return (
    <Pill
      onClick={() => void Promise.all(fixable.map((note) => accept(note.id)))}
    >
      {t("appWorkspacePanel.grammar.acceptAll")}
    </Pill>
  );
}
