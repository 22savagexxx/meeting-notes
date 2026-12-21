import { useEffect, useRef } from "react";

import { SAMPLES } from "@/lib/samples";
import { MAX_TRANSCRIPT_LENGTH } from "@/lib/transcript";
import { Spinner } from "./Spinner";

type Props = {
  text: string;
  error: string | null;
  loading: boolean;
  onChange: (text: string) => void;
  onSubmit: () => void;
};

export function TranscriptForm({ text, error, loading, onChange, onSubmit }: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const tooLong = text.length > MAX_TRANSCRIPT_LENGTH;

  useEffect(() => {
    if (error) textareaRef.current?.focus();
  }, [error]);

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="flex items-baseline justify-between">
        <label htmlFor="transcript" className="font-mono text-xs tracking-widest text-muted uppercase">
          Текст встречи
        </label>
        <span className={`font-mono text-xs ${tooLong ? "text-accent" : "text-muted"}`}>
          {text.length.toLocaleString("ru-RU")} / {MAX_TRANSCRIPT_LENGTH.toLocaleString("ru-RU")}
        </span>
      </div>

      <textarea
        id="transcript"
        ref={textareaRef}
        value={text}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            onSubmit();
          }
        }}
        aria-invalid={error !== null}
        aria-describedby={error ? "transcript-error" : undefined}
        placeholder="Аня: Давайте начнём с релиза…"
        className={`mt-2 block h-72 w-full resize-y rounded-lg border bg-sheet p-4 leading-relaxed shadow-sm outline-none placeholder:text-muted/60 focus:border-ink lg:h-104 ${
          error ? "border-accent" : "border-line"
        }`}
      />

      {error && (
        <p id="transcript-error" role="alert" className="mt-2 text-sm font-medium text-accent">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <p className="text-sm text-muted">
          Нет текста под рукой?{" "}
          {SAMPLES.map((sample, index) => (
            <span key={sample.label}>
              {index > 0 && " · "}
              <button
                type="button"
                onClick={() => onChange(sample.text)}
                className="cursor-pointer rounded-sm text-ink underline decoration-line decoration-2 underline-offset-4 hover:decoration-accent"
              >
                {sample.label}
              </button>
            </span>
          ))}
        </p>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-lg bg-ink px-6 font-medium text-paper transition-colors hover:bg-accent disabled:cursor-progress disabled:bg-muted"
        >
          {loading ? (
            <>
              <Spinner /> Обрабатываю…
            </>
          ) : (
            <>
              Составить резюме
              <kbd className="hidden font-mono text-xs text-paper/60 lg:inline">⌘↵</kbd>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
