import type { CvMenuAction } from "@/lib/app-cvs/menu-actions";

const PATHS: Record<CvMenuAction | "dots", string> = {
  dots: "M12 5h.01M12 12h.01M12 19h.01",
  downloadOriginal: "M12 4v11M7 11l5 5 5-5M5 20h14",
  downloadOptimised: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  downloadReport: "M5 20V10M12 20V4M19 20v-7",
  match:
    "M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18",
  newVersion: "M12 16V5M7 9.5l5-5 5 5M5 19h14",
  versions: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 8v4l3 2",
  rename: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  delete: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
};

export default function CvMenuIcon({ name }: { name: CvMenuAction | "dots" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth={name === "dots" ? 3 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
