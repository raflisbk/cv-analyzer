import { WorkspaceLoadingLabel } from "@/components/app-workspace/workspace-loading-label";

export default function AppLoading() {
  return (
    <p role="status" style={{ color: "var(--app-snow)", padding: 24 }}>
      <WorkspaceLoadingLabel home />
    </p>
  );
}
