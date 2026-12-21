"use client";

import { useRef, useState } from "react";

import type { MeetingSummary } from "@/lib/meeting-summary";
import { requestSummary } from "@/lib/request-summary";
import { validateTranscript } from "@/lib/transcript";
import { ResultPanel } from "./ResultPanel";
import { TranscriptForm } from "./TranscriptForm";

export type RequestState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: MeetingSummary }
  | { status: "error"; message: string };

export function Workspace() {
  const [text, setText] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [state, setState] = useState<RequestState>({ status: "idle" });
  const resultRef = useRef<HTMLElement>(null);

  function changeText(next: string) {
    setText(next);
    setValidationError(null);
  }

  // Текст живёт в состоянии и не сбрасывается ни при каком исходе запроса,
  // поэтому повтор после ошибки — это тот же submit.
  async function submit() {
    if (state.status === "loading") return;

    const invalid = validateTranscript(text);
    if (invalid) {
      setValidationError(invalid);
      return;
    }

    setState({ status: "loading" });
    resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    try {
      setState({ status: "success", result: await requestSummary(text) });
    } catch (error) {
      setState({
        status: "error",
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return (
    <div className="mt-10 grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-10">
      <TranscriptForm
        text={text}
        error={validationError}
        loading={state.status === "loading"}
        onChange={changeText}
        onSubmit={submit}
      />
      <section
        ref={resultRef}
        aria-label="Результат"
        aria-live="polite"
        aria-busy={state.status === "loading"}
        className="scroll-mt-6"
      >
        <ResultPanel state={state} onRetry={submit} />
      </section>
    </div>
  );
}
