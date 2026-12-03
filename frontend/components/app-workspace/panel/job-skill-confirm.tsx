import { useT } from "@/components/i18n/i18n-provider";
import { Card } from "@/components/app-ui/card";
import { Pill } from "@/components/app-ui/pill";
import pane from "../sidebar/pane.module.css";

export function JobSkillConfirm({
  skill,
  onConfirm,
  onCancel,
}: {
  skill: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { t } = useT();
  return (
    <Card tone="blush" className={pane.ink}>
      <strong>{t("appWorkspacePanel.match.confirmTitle", { skill })}</strong>
      <p className={pane.muted}>{t("appWorkspacePanel.match.confirmBody")}</p>
      <div className={pane.actions}>
        <Pill variant="ink" size="sm" onClick={onConfirm}>
          {t("appWorkspacePanel.match.confirmYes")}
        </Pill>
        <Pill size="sm" onClick={onCancel}>
          {t("appWorkspacePanel.match.cancel")}
        </Pill>
      </div>
    </Card>
  );
}
