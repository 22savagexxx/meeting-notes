"use client";

import { useState } from "react";

import { formatAsText } from "@/lib/format";
import type { MeetingSummary } from "@/lib/meeting-summary";

export function CopyButton({ result }: { result: MeetingSummary }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(formatAsText(result));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="-mt-1.5 shrink-0 cursor-pointer rounded-md border border-line px-3 py-1.5 text-sm transition-colors hover:border-ink"
    >
      {copied ? "Скопировано" : "Скопировать"}
    </button>
  );
}
