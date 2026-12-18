"use client";

import { useQuery } from "@tanstack/react-query";
import { useT } from "@/components/i18n/i18n-provider";
import { listCvs } from "@/lib/app-api/cvs";
import { useCvsView } from "@/hooks/use-cvs-view";
import { useVisibleCvs } from "@/hooks/use-visible-cvs";
import { summarize } from "@/lib/app-cvs/summary";
import CvsBody from "./cvs-body";
import CvsHeader from "./cvs-header";
import CvsLegend from "./cvs-legend";
import CvsToolbar from "./cvs-toolbar";
import styles from "./cvs.module.css";

export default function CvsList() {
  const { t } = useT();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["app-cvs"],
    queryFn: listCvs,
  });
  const cvs = data ?? [];
  const [view, setView] = useCvsView();
  const filter = useVisibleCvs(cvs);
  const showTools = isLoading || cvs.length > 0;
  const empty = !isLoading && !isError && cvs.length === 0;
  return (
    <section className={styles.page} data-empty={empty || undefined}>
      <CvsHeader summary={summarize(cvs)} />
      {showTools && (
        <CvsToolbar
          query={filter.query}
          onQuery={filter.setQuery}
          sort={filter.sort}
          onSort={filter.setSort}
          view={view}
          onView={setView}
        />
      )}
      {cvs.length > 0 && <CvsLegend />}
      {isError && (
        <p className={styles.error} role="alert">
          {t("app.cvs.loadError")}{" "}
          <button onClick={() => refetch()}>{t("app.cvs.retry")}</button>
        </p>
      )}
      <CvsBody
        loading={isLoading}
        total={cvs.length}
        visible={filter.visible}
        query={filter.query}
        view={view}
        failed={isError}
      />
    </section>
  );
}
