"use client";

import { useT } from "@/components/i18n/i18n-provider";
import type { CvSummary } from "@/lib/app-api/cvs.types";
import type { CvsView } from "@/lib/app-cvs/view-storage";
import CvAddTile from "./cv-add-tile";
import CvCard from "./cv-card";
import CvRows from "./cv-rows";
import CvsEmpty from "./cvs-empty";
import CvsError from "./cvs-error";
import CvsSkeleton from "./cvs-skeleton";
import styles from "./cvs.module.css";

interface Props {
  loading: boolean;
  failed: boolean;
  retrying: boolean;
  onRetry: () => void;
  total: number;
  visible: CvSummary[];
  query: string;
  view: CvsView;
}

export default function CvsBody({
  loading,
  failed,
  retrying,
  onRetry,
  total,
  visible,
  query,
  view,
}: Props) {
  const { t } = useT();
  if (loading) {
    return <CvsSkeleton view={view} />;
  }
  if (failed) {
    return <CvsError retrying={retrying} onRetry={onRetry} />;
  }
  if (total === 0) {
    return <CvsEmpty />;
  }
  return (
    <>
      <p className={styles.srOnly} aria-live="polite">
        {t("app.cvs.shown", { count: visible.length })}
      </p>
      {visible.length === 0 && (
        <p className={styles.noMatch}>{t("app.cvs.noMatch", { query })}</p>
      )}
      {visible.length > 0 && view === "list" && <CvRows cvs={visible} />}
      {visible.length > 0 && view === "grid" && (
        <div className={styles.grid}>
          {visible.map((cv) => (
            <CvCard key={cv.jobId} cv={cv} />
          ))}
          <CvAddTile />
        </div>
      )}
    </>
  );
}
