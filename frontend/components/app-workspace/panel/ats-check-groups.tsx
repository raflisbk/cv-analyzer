import { useT } from "@/components/i18n/i18n-provider";
import { Tag } from "@/components/app-ui/tag";
import type { AtsData } from "@/lib/app-api/ats.types";
import { StatusRow } from "../sidebar/status-row";
import pane from "../sidebar/pane.module.css";

const look = {
  pass: { tone: "ok", tag: "white" },
  warn: { tone: "warn", tag: "ink" },
  fail: { tone: "bad", tag: "red" },
} as const;

export function AtsCheckGroups({ checks }: { checks: AtsData["checks"] }) {
  const { t } = useT();
  return (
    <section
      className={pane.stack}
      aria-label={t("appWorkspacePanel.ats.checks")}
    >
      {checks.map((check) => (
        <StatusRow
          key={`${check.group}-${check.label}`}
          tone={look[check.status].tone}
          end={
            <Tag variant={look[check.status].tag}>
              {t(`appWorkspacePanel.sidebar.ats.${check.status}`)}
            </Tag>
          }
        >
          {check.label}
        </StatusRow>
      ))}
    </section>
  );
}
