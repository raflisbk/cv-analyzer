"use client";

import { Button } from "@/components/ui/button";
import { useT } from "@/components/i18n/i18n-provider";

interface RestoreActionsProps {
  message: string;
  onRetry: () => void;
  onLogin: () => void;
}

export function RestoreActions({
  message,
  onRetry,
  onLogin,
}: RestoreActionsProps) {
  const { t } = useT();
  return (
    <div role="status" className="flex flex-col items-center gap-3">
      <p className="text-center text-sm">{message}</p>
      <div className="flex gap-3">
        <Button type="button" onClick={onRetry}>
          {t("auth.restore.retry")}
        </Button>
        <Button type="button" variant="outline" onClick={onLogin}>
          {t("auth.restore.login")}
        </Button>
      </div>
    </div>
  );
}
