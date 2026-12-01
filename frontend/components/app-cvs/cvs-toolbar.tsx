"use client";

import { useT } from "@/components/i18n/i18n-provider";
import UploadCvButton from "@/components/app-shell/upload-cv-button";
import type { CvSort } from "@/lib/app-cvs/filter-sort";
import type { CvsView } from "@/lib/app-cvs/view-storage";
import CvsIcon from "./cvs-icon";
import CvsViewSwitch from "./cvs-view-switch";
import styles from "./cvs-toolbar.module.css";

const SORTS: [CvSort, string][] = [
  ["new", "app.cvs.sortNew"],
  ["score", "app.cvs.sortScore"],
  ["name", "app.cvs.sortName"],
];

interface Props {
  query: string;
  onQuery: (value: string) => void;
  sort: CvSort;
  onSort: (value: CvSort) => void;
  view: CvsView;
  onView: (value: CvsView) => void;
}

export default function CvsToolbar(props: Props) {
  const { t } = useT();
  return (
    <div className={styles.bar}>
      <label className={styles.field}>
        <CvsIcon name="search" />
        <input
          type="search"
          value={props.query}
          placeholder={t("app.cvs.searchPlaceholder")}
          aria-label={t("app.cvs.searchLabel")}
          onChange={(event) => props.onQuery(event.target.value)}
        />
      </label>
      <div className={styles.tools}>
        <select
          className={styles.select}
          value={props.sort}
          aria-label={t("app.cvs.sortLabel")}
          onChange={(event) => props.onSort(event.target.value as CvSort)}
        >
          {SORTS.map(([value, key]) => (
            <option key={value} value={value}>
              {t(key)}
            </option>
          ))}
        </select>
        <CvsViewSwitch view={props.view} onView={props.onView} />
        <UploadCvButton
          variant="bare"
          className={styles.upload}
          icon={<CvsIcon name="up" />}
        />
      </div>
    </div>
  );
}
