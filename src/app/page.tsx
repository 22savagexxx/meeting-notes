import { Workspace } from "@/components/Workspace";

export default function Home() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-5 sm:px-8">
      <header className="flex items-baseline justify-between border-b border-line py-5">
        <span className="font-serif text-2xl font-semibold tracking-tight">
          Итог<span className="text-accent">.</span>
        </span>
        <span className="hidden font-mono text-xs text-muted sm:inline">
          расшифровка → резюме и задачи
        </span>
      </header>

      <main className="flex-1 py-10 sm:py-14">
        <div className="max-w-2xl">
          <h1 className="font-serif text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
            <span className="block">Встреча закончилась.</span>
            <span className="block">О чём договорились?</span>
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-muted text-pretty">
            Вставьте расшифровку разговора. Через несколько секунд получите
            короткое резюме и список задач. Ответственные и сроки появятся
            только там, где их действительно назвали.
          </p>
        </div>

        <Workspace />
      </main>

      <footer className="border-t border-line py-5 font-mono text-xs text-muted">
        Приложение не хранит текст встречи: он уходит в языковую модель только для составления резюме.
      </footer>
    </div>
  );
}
