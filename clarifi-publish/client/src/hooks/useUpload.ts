import { useState } from "react";
import type { UploadResult } from "../types/api";
import { api } from "../services/api";

export function useUpload() {
  const [result, setResult] = useState<UploadResult | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = async (file: File, source?: string) => {
    setUploading(true);
    setError(null);
    try {
      const res = await api.upload(file, source);
      setResult(res);
      return res;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
      return null;
    } finally {
      setUploading(false);
    }
  };

  return { result, uploading, error, upload };
}
