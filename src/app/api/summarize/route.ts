import { z } from "zod";

import { summarize, SummarizeError } from "@/lib/summarize";
import { validateTranscript } from "@/lib/transcript";

export const maxDuration = 60;

const requestSchema = z.object({ text: z.string() });

export async function POST(request: Request): Promise<Response> {
  const body = requestSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return errorResponse("Некорректный запрос: ожидается поле text.", 400);
  }

  const invalid = validateTranscript(body.data.text);
  if (invalid) {
    return errorResponse(invalid, 400);
  }

  try {
    return Response.json(await summarize(body.data.text.trim()));
  } catch (error) {
    console.error("summarize failed", error);
    if (error instanceof SummarizeError) {
      return errorResponse(error.message, error.status);
    }
    return errorResponse("Что-то пошло не так на сервере. Повторите запрос.", 500);
  }
}

function errorResponse(error: string, status: number): Response {
  return Response.json({ error }, { status });
}
