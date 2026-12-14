"use client";

import { useRef, useState } from "react";
import { FileSpreadsheet, UploadCloud } from "lucide-react";
import { cx } from "@/components/ui/primitives";

export function FileDropzone({
  onFile,
  disabled,
}: {
  onFile: (file: File) => void;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const pick = (files: FileList | null) => {
    const f = files?.[0];
    if (f) onFile(f);
    // allow re-selecting the same file after a fix
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (!disabled) pick(e.dataTransfer.files);
      }}
      className={cx(
        "flex flex-col items-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
        dragging ? "border-emerald-500 bg-emerald-50" : "border-stone-300 bg-white",
        disabled && "opacity-60",
      )}
    >
      <div className="mb-3 rounded-full bg-stone-100 p-3 text-stone-500">
        {dragging ? <FileSpreadsheet className="h-6 w-6" aria-hidden /> : <UploadCloud className="h-6 w-6" aria-hidden />}
      </div>
      <p className="text-sm font-medium text-stone-900">Drag and drop a CSV file here</p>
      <p className="mt-1 text-xs text-stone-500">or</p>
      <label
        className={cx(
          "mt-2 inline-flex cursor-pointer items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 focus-within:ring-2 focus-within:ring-emerald-600 focus-within:ring-offset-2",
          disabled && "pointer-events-none bg-stone-300",
        )}
      >
        Choose CSV file
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          disabled={disabled}
          onChange={(e) => pick(e.target.files)}
        />
      </label>
      <p className="mt-3 text-xs text-stone-500">.csv up to 5 MB and 20,000 rows. Parsed in your browser.</p>
    </div>
  );
}
