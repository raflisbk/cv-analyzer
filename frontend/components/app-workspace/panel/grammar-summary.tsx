import { useT } from "@/components/i18n/i18n-provider";
import type { GrammarData } from "@/lib/app-api/grammar.types";
import pane from "../sidebar/pane.module.css";

export function GrammarSummary({ stats }: { stats: GrammarData["stats"] }) {
  const { t } = useT();
  return (
    <section className={pane.box}>
      <h3>{t("appWorkspacePanel.sidebar.grammar.readability")}</h3>
      <div className={pane.met}>
        {Object.entries(stats).map(([key, value]) => (
          <div key={key}>
            <b>{value}</b>
            <span>{t(`appWorkspacePanel.grammar.${key}`)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
