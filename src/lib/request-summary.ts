import { z } from "zod";

import { meetingSummarySchema, type MeetingSummary } from "./meeting-summary";

const errorSchema = z.object({ error: z.string() });

const UNEXPECTED_MESSAGE = "Сервер ответил неожиданно. Повторите запрос.";

/** Бросает Error с текстом, который можно показать пользователю как есть. */
export async function requestSummary(text: string): Promise<MeetingSummary> {
  let response: Response;
  try {
    response = await fetch("/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
  } catch {
    throw new Error(
      "Не удалось связаться с сервером. Проверьте интернет и повторите.",
    );
  }

  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = errorSchema.safeParse(body);
    throw new Error(parsed.success ? parsed.data.error : UNEXPECTED_MESSAGE);
  }

  const parsed = meetingSummarySchema.safeParse(body);
  if (!parsed.success) {
    throw new Error(UNEXPECTED_MESSAGE);
  }
  return parsed.data;
}
