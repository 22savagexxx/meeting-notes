import type { MeetingSummary, MeetingTask } from "./meeting-summary";

export const NO_TASKS_MESSAGE = "На этой встрече задачи не обсуждали.";

/** plural(3, ["задача", "задачи", "задач"]) → "задачи" */
export function plural(n: number, forms: [string, string, string]): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

function taskLine(task: MeetingTask, index: number): string {
  const details = [task.assignee, task.deadline].filter(Boolean).join(", ");
  return `${index + 1}. ${task.title}${details ? ` — ${details}` : ""}`;
}

/** Текст для буфера обмена: его вставляют в чат или письмо после встречи. */
export function formatAsText({ summary, tasks }: MeetingSummary): string {
  const taskBlock =
    tasks.length > 0 ? tasks.map(taskLine).join("\n") : NO_TASKS_MESSAGE;
  return `Резюме встречи\n${summary}\n\nЗадачи\n${taskBlock}`;
}
