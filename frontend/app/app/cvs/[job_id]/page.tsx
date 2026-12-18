import { Suspense } from "react";
import { WorkspacePage } from "@/components/app-workspace/workspace-page";
import { WorkspaceLoadingLabel } from "@/components/app-workspace/workspace-loading-label";

export default async function Page({
  params,
}: {
  params: Promise<{ job_id: string }>;
}) {
  const { job_id } = await params;
  return (
    <Suspense
      fallback={
        <div role="status">
          <WorkspaceLoadingLabel />
        </div>
      }
    >
      <WorkspacePage jobId={job_id} />
    </Suspense>
  );
}
