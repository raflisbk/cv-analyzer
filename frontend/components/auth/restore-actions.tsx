"use client";

import { useT } from "@/components/i18n/i18n-provider";

const BASE =
  "rounded-md border border-[#1a0b07] px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a0b07]";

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
        <button
          type="button"
          className={`${BASE} bg-[#1a0b07] text-[#fff4ee]`}
          onClick={onRetry}
        >
          {t("auth.restore.retry")}
        </button>
        <button
          type="button"
          className={`${BASE} bg-transparent text-[#1a0b07]`}
          onClick={onLogin}
        >
          {t("auth.restore.login")}
        </button>
      </div>
    </div>
  );
}
