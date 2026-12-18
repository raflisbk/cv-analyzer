import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import HomeQuickLinks from "@/components/app-home/home-quick-links";
import type { CvSummary } from "@/lib/app-api/cvs.types";
import { withLocale } from "../i18n/with-locale";

afterEach(cleanup);

const latest = {
  jobId: "samuel-2026",
  fileName: "Samuel_CV_2026.pdf",
  score: 77,
} as CvSummary;

it("reserves a hidden continue slot while no CV is known", () => {
  const { container } = render(
    withLocale(<HomeQuickLinks send={vi.fn()} />),
  );
  const slot = container.querySelector('[aria-hidden="true"]');
  expect(slot?.className).toMatch(/resume/);
  expect(slot?.className).toMatch(/reserved/);
  expect(screen.queryByRole("link")).toBeNull();
});

it("shows the continue card in the slot once the latest CV arrives", () => {
  const { container } = render(
    withLocale(<HomeQuickLinks latest={latest} send={vi.fn()} />),
  );
  expect(screen.getByRole("link")).toHaveAttribute(
    "href",
    "/app/cvs/samuel-2026?view=editor",
  );
  expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
});
