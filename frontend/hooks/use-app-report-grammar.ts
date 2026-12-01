"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getGrammar, resolveGrammar } from "@/lib/app-api/grammar";

export type ReportGrammarHandler = (
  id: string,
  action: "accept" | "ignore",
) => Promise<void>;

export function useAppReportGrammar(
  jobId: string,
  onGrammar?: ReportGrammarHandler,
) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["app-grammar", jobId],
    queryFn: () => getGrammar(jobId),
  });
  async function ignore(id: string) {
    const refreshed = await resolveGrammar(jobId, id, "ignore");
    queryClient.setQueryData(["app-grammar", jobId], refreshed);
    await queryClient.invalidateQueries({
      queryKey: ["app-report-detail", jobId],
    });
  }
  async function resolve(id: string, action: "accept" | "ignore") {
    if (onGrammar) {
      await onGrammar(id, action);
      await queryClient.invalidateQueries({
        queryKey: ["app-report-detail", jobId],
      });
      return;
    }
    if (action === "ignore") {
      await ignore(id);
    }
  }
  return {
    grammar: query.data,
    canAcceptHere: Boolean(onGrammar),
    resolve,
  };
}
