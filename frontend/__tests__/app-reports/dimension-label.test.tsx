import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ReportInsights from "@/components/app-reports/report-insights";
import { dimensionLabel } from "@/components/app-reports/dimension-label";
import { reportFixtures } from "@/lib/app-api/fixtures/reports";
import { withLocale } from "../i18n/with-locale";

afterEach(cleanup);

const echo = (key: string) => `t:${key}`;

it("translates a capitalised backend dimension by its dictionary key", () => {
  expect(dimensionLabel("Impact", echo)).toBe("t:app.reports.impact");
});

it("normalises case and whitespace before matching a dimension", () => {
  expect(dimensionLabel("  COMPLETENESS ", echo)).toBe(
    "t:app.reports.completeness",
  );
});

it("falls back to the raw string for an unknown dimension", () => {
  expect(dimensionLabel("Formatting", echo)).toBe("Formatting");
});

it("shows Indonesian dimension names in the recurring fixes list", () => {
  const aggregate = {
    ...reportFixtures.aggregate,
    recurringFixes: [
      { dimension: "Impact", cvCount: 3, text: "a" },
      { dimension: "Clarity", cvCount: 2, text: "b" },
      { dimension: "Formatting", cvCount: 2, text: "c" },
    ],
  };
  render(withLocale(<ReportInsights aggregate={aggregate} />, "id"));
  expect(screen.getByText(/^Dampak ·/)).toBeInTheDocument();
  expect(screen.getByText(/^Kejelasan ·/)).toBeInTheDocument();
  expect(screen.getByText(/^Formatting ·/)).toBeInTheDocument();
  expect(screen.queryByText(/^Impact ·/)).not.toBeInTheDocument();
});
