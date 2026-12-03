import { useT } from "@/components/i18n/i18n-provider";
import type { AtsData } from "@/lib/app-api/ats.types";
import { parserConfidence } from "@/lib/app-workspace/parser-confidence";
import { AtsPlainText } from "./ats-plain-text";
import pane from "../sidebar/pane.module.css";
import styles from "../sidebar/ats.module.css";

export function AtsCompat({ data }: { data: AtsData }) {
  const { t } = useT();
  return (
    <>
      <section className={pane.box}>
        <h3>{t("appWorkspacePanel.ats.parsed")}</h3>
        {data.parsed.map(({ field, value, confidence }) => {
          const percent = parserConfidence(confidence);
          return (
            <div key={field} className={styles.parsed}>
              <span>{field}</span>
              <b className={percent ? undefined : pane.strike}>
                {percent ? value : t("appWorkspacePanel.ats.notFound")}
              </b>
              <span className={styles.track} data-empty={percent === 0}>
                <i className={styles.fill} style={{ width: `${percent}%` }} />
              </span>
            </div>
          );
        })}
        {!data.parsed.length && <p>{t("appWorkspacePanel.ats.noFields")}</p>}
      </section>
      <AtsPlainText plainText={data.plainText} />
    </>
  );
}
