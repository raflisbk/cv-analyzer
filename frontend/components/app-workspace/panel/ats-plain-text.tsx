import { useT } from "@/components/i18n/i18n-provider";
import type { AtsData } from "@/lib/app-api/ats.types";
import pane from "../sidebar/pane.module.css";

export function AtsPlainText({
  plainText,
}: {
  plainText: AtsData["plainText"];
}) {
  const { t } = useT();
  return (
    <section className={pane.box}>
      <h3>{t("appWorkspacePanel.ats.plainText")}</h3>
      <pre className={pane.plain}>
        {plainText.lines.map((line, index) => (
          <span key={index} className={line.flagged ? pane.flag : undefined}>
            {line.text}
            {"\n"}
          </span>
        ))}
      </pre>
      <p className={pane.muted}>{plainText.note}</p>
    </section>
  );
}
