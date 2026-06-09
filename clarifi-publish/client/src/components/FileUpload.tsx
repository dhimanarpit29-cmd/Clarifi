import { useCallback, useState, type DragEvent, type ChangeEvent } from "react";
import { Upload, FileText, CheckCircle, AlertCircle } from "lucide-react";
import { useUpload } from "../hooks/useUpload";

interface FileUploadProps {
  onUploadComplete?: () => void;
}

export function FileUpload({ onUploadComplete }: FileUploadProps) {
  const { uploading, result, error, upload } = useUpload();
  const [dragOver, setDragOver] = useState(false);
  const handleFiles = useCallback(
    async (fileList: FileList) => {
      const csvFiles = Array.from(fileList).filter(
        (f) => f.name.endsWith(".csv") || f.type === "text/csv"
      );
      if (csvFiles.length === 0) return;

      for (const file of csvFiles) {
        const res = await upload(file);
        if (res && onUploadComplete) onUploadComplete();
      }
    },
    [upload, onUploadComplete]
  );

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length > 0) handleFiles(e.dataTransfer.files);
  };

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) handleFiles(e.target.files);
  };

  return (
    <div>
      <div
        className={`upload-zone ${dragOver ? "drag-over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => document.getElementById("csv-upload")?.click()}
      >
        <Upload className="upload-icon" />
        <h3>Drop your bank statements here</h3>
        <p className="upload-hint">
          CSV files from your bank — drop one or many.
        </p>

        <label className="upload-btn" htmlFor="csv-upload" onClick={(e) => e.stopPropagation()}>
          <FileText size={15} style={{ marginRight: "0.4rem", verticalAlign: "middle" }} />
          Choose Files
        </label>
        <input
          type="file"
          accept=".csv"
          multiple
          onChange={onChange}
          style={{ display: "none" }}
          id="csv-upload"
        />

        <p className="upload-formats">
          Works with most banks: Chase, BofA, Wells Fargo, Capital One, Amex, and more.
        </p>
      </div>

      {uploading && (
        <p className="upload-status loading">⏳ Parsing your transactions...</p>
      )}
      {error && (
        <p className="upload-status error">
          <AlertCircle size={14} style={{ verticalAlign: "middle", marginRight: "0.3rem" }} />
          {error}
        </p>
      )}
      {result && !uploading && (
        <p className="upload-status success">
          <CheckCircle size={14} style={{ verticalAlign: "middle", marginRight: "0.3rem" }} />
          Imported {result.transactionsImported} transactions from {result.source}
          {result.transactionsDuplicate > 0 && ` (${result.transactionsDuplicate} duplicates skipped)`}
          {result.warnings.length > 0 && ` — ${result.warnings.length} warning(s)`}
        </p>
      )}
    </div>
  );
}
