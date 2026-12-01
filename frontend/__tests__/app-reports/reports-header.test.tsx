import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ReportsList from "@/components/app-reports/reports-list";
import { withLocale } from "../i18n/with-locale";
import { listReports } from "@/lib/app-api/reports";
import { reportFixtures } from "@/lib/app-api/fixtures/reports";

vi.mock("@/lib/app-api/reports", () => ({ listReports: vi.fn() }));
vi.mock("@/components/app-shell/upload-cv-button", () => ({
  default: () => <button>Upload CV</button>,
}));
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

it("keeps the shared list header on the reports page", async () => {
  vi.mocked(listReports).mockResolvedValue(reportFixtures);
  const client = new QueryClient();
  render(
    <QueryClientProvider client={client}>
      {withLocale(<ReportsList />)}
    </QueryClientProvider>,
  );
  expect(
    await screen.findByText("every version, one place"),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("heading", { level: 1, name: "Reports" }),
  ).toBeInTheDocument();
});
