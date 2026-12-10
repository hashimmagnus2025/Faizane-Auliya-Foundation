"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

/**
 * Copies `value` to the clipboard and shows transient confirmation.
 * Used for verified donation details (UPI ID / account number). Rendered only
 * where a real value exists — never with fabricated data.
 */
export function CopyButton({
  value,
  label = "Copy",
  className = "",
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={`${label}: ${value}`}
      className={`inline-flex items-center gap-2 rounded-md border border-neutral-200 bg-ivory px-3 py-2 text-caption font-semibold text-green-700 transition-colors duration-fast hover:border-gold-300 hover:text-gold-700 focus-visible:outline-none ${className}`}
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 text-success" strokeWidth={2} aria-hidden />
          Copied
        </>
      ) : (
        <>
          <Copy className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          {label}
        </>
      )}
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied to clipboard" : ""}
      </span>
    </button>
  );
}
