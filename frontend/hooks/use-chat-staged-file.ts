"use client";

import { useCallback, useState } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import { ApiError } from "@/lib/api";
import { apiErrorMessage } from "@/lib/api-error-message";
import { checkCvFile } from "@/lib/upload/file-check";

export function useChatStagedFile() {
  const { t } = useT();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const choose = useCallback(
    (candidate: File | undefined | null) => {
      if (!candidate) {
        return;
      }
      const code = checkCvFile(candidate);
      if (code) {
        setError(apiErrorMessage(new ApiError(code, code), t));
        return;
      }
      setError("");
      setFile(candidate);
    },
    [t],
  );
  const remove = useCallback(() => {
    setFile(null);
    setError("");
  }, []);
  const fail = useCallback((message: string) => setError(message), []);
  return { file, error, choose, remove, restore: setFile, fail };
}
