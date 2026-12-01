import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { withLocale } from "../i18n/with-locale";

export function renderWithClient(ui: ReactNode, client = newClient()) {
  return {
    client,
    ...render(
      <QueryClientProvider client={client}>
        {withLocale(ui)}
      </QueryClientProvider>,
    ),
  };
}

export function newClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}
