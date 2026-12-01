import { relativeDate } from "@/lib/i18n/format-date";
import type { Locale } from "@/lib/i18n/locales";
import type { CvSummary } from "@/lib/app-api/cvs.types";

export function cvSubline(cv: CvSummary, locale: Locale, noRole: string) {
  return `${cv.targetRole ?? noRole}, ${relativeDate(locale, cv.updatedAt)}`;
}
