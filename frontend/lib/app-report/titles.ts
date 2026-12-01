import type { ReportDetail } from "@/lib/app-api/report-detail.types";
import { reportSectionName, reportVerdict } from "./copy";
import { HIGHLIGHT_SLOT, lastWordSlot } from "./highlight";
import {
  bulletCounts,
  grammarTotal,
  weakestDimension,
  weakestSection,
  type ReportSectionId,
} from "./sections";

type T = (key: string, vars?: Record<string, string | number>) => string;

export interface ReportSectionTitle {
  template: string;
  highlight: string;
  sub: string;
}

const slot = { hl: HIGHLIGHT_SLOT };

function overviewTitle(t: T, data: ReportDetail): ReportSectionTitle {
  const verdict = reportVerdict(t, data.verdict);
  const { template, word } = lastWordSlot(verdict.title);
  return { template, highlight: word, sub: verdict.body };
}

function sectionsTitle(t: T, data: ReportDetail): ReportSectionTitle {
  const weakest = weakestSection(data);
  const filled = data.sections.filter((item) => item.score > 0).length;
  return {
    template: weakest
      ? t("appReport.view.titles.sections", slot)
      : t("appReport.view.titles.sectionsNone"),
    highlight: weakest ? reportSectionName(t, weakest) : "",
    sub: t("appReport.view.subs.sections", {
      filled,
      total: data.sections.length,
    }),
  };
}

function languageTitle(t: T, data: ReportDetail): ReportSectionTitle {
  const total = grammarTotal(data.grammar);
  return {
    template: total
      ? t("appReport.view.titles.language", slot)
      : t("appReport.view.titles.languageClean", slot),
    highlight: total ? String(total) : t("appReport.view.titles.clean"),
    sub: t("appReport.view.subs.language"),
  };
}

function simpleTitle(
  t: T,
  id: ReportSectionId,
  highlight: string | number,
): ReportSectionTitle {
  return {
    template: t(`appReport.view.titles.${id}`, slot),
    highlight: String(highlight),
    sub: t(`appReport.view.subs.${id}`),
  };
}

function highlightValue(t: T, data: ReportDetail, id: ReportSectionId) {
  switch (id) {
    case "scores":
      return t(`appReport.dimensions.${weakestDimension(data).key}`);
    case "bullets":
      return bulletCounts(data.bullets).strong;
    case "keywords":
      return t("appReport.view.titles.keywordsOf", {
        present: data.keywords.present.length,
        total: data.keywords.total,
      });
    case "ats":
      return data.ats.score;
    default:
      return data.projectedScore;
  }
}

export function reportSectionTitle(
  t: T,
  data: ReportDetail,
  id: ReportSectionId,
): ReportSectionTitle {
  switch (id) {
    case "overview":
      return overviewTitle(t, data);
    case "sections":
      return sectionsTitle(t, data);
    case "language":
      return languageTitle(t, data);
    default:
      return simpleTitle(t, id, highlightValue(t, data, id));
  }
}
