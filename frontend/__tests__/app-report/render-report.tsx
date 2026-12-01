import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { vi } from "vitest";
import { withLocale } from "../i18n/with-locale";
import FullReportView from "@/components/app-report/full-report-view";
import type { ReportGrammarAction } from "@/components/app-report/report-section-props";
import type { Locale } from "@/lib/i18n/locales";

export function renderReport(
  options: { locale?: Locale; onGrammar?: ReportGrammarAction } = {},
) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const view = render(
    withLocale(
      <QueryClientProvider client={client}>
        <FullReportView jobId="cv-1" onGrammar={options.onGrammar} />
      </QueryClientProvider>,
      options.locale,
    ),
  );
  return { ...view, client };
}

export function stubBrowser() {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockReturnValue({ matches: true }),
  });
  class ObserverStub {
    observe() {}
    disconnect() {}
  }
  vi.stubGlobal("ResizeObserver", ObserverStub);
  vi.stubGlobal("IntersectionObserver", ObserverStub);
  window.history.replaceState(null, "", "/app/cvs/cv-1?view=report");
}
