"use client";

import { Button } from "@/components/ui/Button";

/** Opens the browser's print dialog. Hidden on paper. */
export function PrintButton({ label }: { label: string }) {
  return (
    <Button onClick={() => window.print()} className="print:hidden">
      <svg
        aria-hidden="true"
        width={18}
        height={18}
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinejoin="round"
      >
        <path d="M5 8V3h10v5M5 15H3V8h14v7h-2M5 12h10v6H5z" />
      </svg>
      {label}
    </Button>
  );
}
