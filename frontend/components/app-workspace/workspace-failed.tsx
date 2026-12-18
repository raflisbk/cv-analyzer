import Image from "next/image";
import Link from "next/link";
import { useT } from "@/components/i18n/i18n-provider";
import UploadCvButton from "@/components/app-shell/upload-cv-button";
import common from "./workspace-common.module.css";
import state from "./workspace-state.module.css";

export const FAILURE_REASON_LIMIT = 160;

export function failureReason(error?: string | null): string | null {
  const reason = error?.trim();
  if (!reason) {
    return null;
  }
  return reason.length > FAILURE_REASON_LIMIT
    ? `${reason.slice(0, FAILURE_REASON_LIMIT - 1).trimEnd()}…`
    : reason;
}

export function WorkspaceFailed({ error }: { error?: string | null }) {
  const { t } = useT();
  return (
    <section className={state.failed} aria-labelledby="workspace-failed-title">
      <Image
        className={state.pathy}
        src="/pathy/sad.webp"
        alt=""
        width={132}
        height={186}
        priority
      />
      <h2 id="workspace-failed-title" className={state.title}>
        {t("appWorkspace.state.failedTitle")}
      </h2>
      <p className={state.body} role="alert">
        {failureReason(error) ?? t("appWorkspace.state.failedBody")}
      </p>
      <div className={state.actions}>
        <UploadCvButton
          variant="bare"
          className={`${common.pill} ${common.punk} ${state.action}`}
          label={t("appWorkspace.state.tryAnother")}
        />
        <Link
          href="/app/cvs"
          className={`${common.pill} ${common.snow} ${state.action}`}
        >
          {t("appWorkspace.state.backToCvs")}
        </Link>
      </div>
    </section>
  );
}
