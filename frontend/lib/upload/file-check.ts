const MAX_BYTES = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export type FileCheckError = "FILE_TOO_LARGE" | "INVALID_FILE_TYPE";

export function checkCvFile(file: File): FileCheckError | null {
  if (file.size > MAX_BYTES) {
    return "FILE_TOO_LARGE";
  }
  return ALLOWED_TYPES.includes(file.type) ? null : "INVALID_FILE_TYPE";
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function fileExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot < 0 ? "FILE" : name.slice(dot + 1).toUpperCase();
}
