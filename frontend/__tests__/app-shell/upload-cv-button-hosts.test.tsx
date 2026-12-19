import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import { render } from "../i18n/render-with-locale";
import ListHeader from "@/components/app-shell/list-header";
import EmptyState from "@/components/app-shell/empty-state";
import CvsToolbar from "@/components/app-cvs/cvs-toolbar";
import CvsEmptyDropzone from "@/components/app-cvs/cvs-empty-dropzone";
import { WorkspaceFailed } from "@/components/app-workspace/workspace-failed";
import styles from "@/components/app-shell/upload-cv-button.module.css";
import { useUpload } from "@/hooks/use-upload";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/hooks/use-upload", () => ({ useUpload: vi.fn() }));

function uploading(isPending: boolean) {
  vi.mocked(useUpload).mockReturnValue({
    mutate: vi.fn(),
    isPending,
  } as unknown as ReturnType<typeof useUpload>);
}

beforeEach(() => uploading(false));
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

const toolbar = (
  <CvsToolbar
    query=""
    onQuery={() => {}}
    sort="new"
    onSort={() => {}}
    view="grid"
    onView={() => {}}
  />
);

const hosts: [string, ReactNode, string][] = [
  ["list header", <ListHeader key="header" type="cvs" />, "Upload CV"],
  ["empty state", <EmptyState key="empty" type="reports" />, "Upload CV"],
  ["CV toolbar", toolbar, "Upload CV"],
  ["empty CV dropzone", <CvsEmptyDropzone key="drop" />, "Upload CV"],
  [
    "workspace failed state",
    <WorkspaceFailed key="failed" />,
    "Try another CV",
  ],
];

describe("Upload CV button hosts", () => {
  it.each(hosts)("%s renders the shared deep red pill", (_, host, name) => {
    render(host);
    const button = screen.getByRole("button", { name });
    expect(styles.button).toBeTruthy();
    expect(button).toHaveClass(styles.button);
    expect(button.querySelector("svg")).not.toBeNull();
  });

  it("disables the button while a CV uploads", () => {
    uploading(true);
    render(toolbar);
    const button = screen.getByRole("button", { name: "Uploading…" });
    expect(button).toBeDisabled();
    expect(button).toHaveClass(styles.button);
  });
});
