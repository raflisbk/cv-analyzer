"use client";

import { useMemo, useState } from "react";
import type { CvSummary } from "@/lib/app-api/cvs.types";
import { filterAndSort, type CvSort } from "@/lib/app-cvs/filter-sort";

export function useVisibleCvs(cvs: CvSummary[]) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<CvSort>("new");
  const visible = useMemo(
    () => filterAndSort(cvs, query, sort),
    [cvs, query, sort],
  );
  return { query, setQuery, sort, setSort, visible };
}
