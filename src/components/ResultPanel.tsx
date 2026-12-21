import type { ReactNode } from "react";

import { NO_TASKS_MESSAGE, plural } from "@/lib/format";
import type { MeetingSummary, MeetingTask } from "@/lib/meeting-summary";
import { CopyButton } from "./CopyButton";
import { Spinner } from "./Spinner";
import type { RequestState } from "./Workspace";

type Props = {
  state: RequestState;
  onRetry: () => void;
};

export function ResultPanel({ state, onRetry }: Props) {
  switch (state.status) {
    case "idle":
      return <Placeholder />;
    case "loading":
      return <Loading />;
    case "error":
      return <Failure message={state.message} onRetry={onRetry} />;
    case "success":
      return <Protocol result={state.result} />;
  }
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <h2 className="font-mono text-xs tracking-widest text-muted uppercase">{children}</h2>
  );
}

function Placeholder() {
  return (
    <div className="rounded-lg border border-dashed border-line p-6 sm:p-8">
      <SectionLabel>Что получится</SectionLabel>
      <dl className="mt-5 space-y-5">
        <div>
          <dt className="font-serif text-xl font-semibold">Резюме встречи</dt>
          <dd className="mt-1 text-muted">Несколько предложений о том, что решили.</dd>
        </div>
        <div>
          <dt className="font-serif text-xl font-semibold">Задачи</dt>
          <dd className="mt-1 text-muted">
            Кто что делает и к какому сроку. Если ответственного или срок не
            называли, приложение их не выдумывает.
          </dd>
        </div>
      </dl>
    </div>
  );
}

function Loading() {
  return (
    <div role="status" className="rounded-lg border border-line bg-sheet p-6 shadow-sm sm:p-8">
      <p className="flex items-center gap-2.5 font-medium">
        <Spinner /> Читаю расшифровку…
      </p>
      <p className="mt-1 text-sm text-muted">Обычно это занимает до 20 секунд.</p>
      <div aria-hidden="true" className="mt-7 animate-pulse space-y-3">
        <div className="h-4 w-11/12 rounded bg-line/70" />
        <div className="h-4 w-full rounded bg-line/70" />
        <div className="h-4 w-2/3 rounded bg-line/70" />
        <div className="mt-8! h-4 w-1/2 rounded bg-line/50" />
        <div className="h-4 w-3/5 rounded bg-line/50" />
      </div>
    </div>
  );
}

function Failure({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="animate-rise rounded-lg border border-accent/40 bg-accent-soft p-6 sm:p-8">
      <h2 className="font-serif text-xl font-semibold">Не получилось обработать текст</h2>
      <p className="mt-2 leading-relaxed">{message}</p>
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
        <button
          type="button"
          onClick={onRetry}
          className="h-11 cursor-pointer rounded-lg bg-ink px-5 font-medium text-paper transition-colors hover:bg-accent"
        >
          Повторить
        </button>
        <span className="text-sm text-muted">Текст встречи остался в поле ввода.</span>
      </div>
    </div>
  );
}

function Protocol({ result }: { result: MeetingSummary }) {
  const { summary, tasks } = result;
  return (
    <article className="animate-rise rounded-lg border border-line bg-sheet shadow-sm">
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <SectionLabel>Резюме встречи</SectionLabel>
          <CopyButton result={result} />
        </div>
        <p className="mt-4 font-serif text-lg leading-relaxed text-pretty sm:text-xl">
          {summary}
        </p>
      </div>

      <div className="border-t border-line p-6 sm:p-8">
        <div className="flex items-baseline justify-between">
          <SectionLabel>Задачи</SectionLabel>
          {tasks.length > 0 && (
            <span className="font-mono text-xs text-muted">
              {tasks.length} {plural(tasks.length, ["задача", "задачи", "задач"])}
            </span>
          )}
        </div>
        {tasks.length > 0 ? (
          <ol className="mt-2 divide-y divide-line">
            {tasks.map((task, index) => (
              <TaskItem key={index} task={task} number={index + 1} />
            ))}
          </ol>
        ) : (
          <p className="mt-4 rounded-md border border-dashed border-line px-4 py-3.5 text-muted">
            {NO_TASKS_MESSAGE}
          </p>
        )}
      </div>
    </article>
  );
}

function TaskItem({ task, number }: { task: MeetingTask; number: number }) {
  return (
    <li className="grid grid-cols-[2rem_1fr] py-4 last:pb-0">
      <span className="pt-0.5 font-mono text-sm text-accent">
        {String(number).padStart(2, "0")}
      </span>
      <div>
        <p className="text-lg leading-snug font-medium">{task.title}</p>
        {(task.assignee || task.deadline) && (
          <dl className="mt-2 flex flex-wrap gap-2 text-sm">
            {task.assignee && <Detail term="Ответственный">{task.assignee}</Detail>}
            {task.deadline && <Detail term="Срок">{task.deadline}</Detail>}
          </dl>
        )}
      </div>
    </li>
  );
}

function Detail({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline gap-1.5 rounded-full bg-paper px-3 py-1">
      <dt className="text-muted">{term}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}
