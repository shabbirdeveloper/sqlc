"use client";

import { FileDownIcon } from "lucide-react";

/** Opens the browser print dialog, where "Save as PDF" produces an exact A4 PDF. */
export function PrintCertificateButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[0_10px_24px_-12px_color-mix(in_oklab,var(--primary)_80%,transparent)] transition-colors hover:bg-sidebar focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <FileDownIcon className="size-4" aria-hidden="true" />
      {label}
    </button>
  );
}
