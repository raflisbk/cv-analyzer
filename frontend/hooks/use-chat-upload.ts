"use client";

import { useUpload } from "@/hooks/use-upload";

export function useChatUpload() {
  const upload = useUpload();
  const start = async (file: File): Promise<string | null> => {
    try {
      const { job_id } = await upload.mutateAsync({ file });
      return job_id;
    } catch {
      return null;
    }
  };
  return { start, pending: upload.isPending };
}
