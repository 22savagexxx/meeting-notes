import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";

import { meetingSummarySchema, type MeetingSummary } from "@/lib/meeting-summary";
import { MODEL_FAILED_MESSAGE, SummarizeError } from "./errors";
import { buildUserMessage, MODEL, SYSTEM_PROMPT } from "./prompt";

// Функция на Vercel живёт 60 секунд (maxDuration в route.ts), поэтому
// таймаут SDK короче: успеваем вернуть понятную ошибку сами.
const client = new Anthropic({ timeout: 45_000, maxRetries: 1 });

export async function summarizeWithAnthropic(
  transcript: string,
): Promise<MeetingSummary> {
  let response;
  try {
    response = await client.messages.parse({
      model: MODEL,
      max_tokens: 16_000,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildUserMessage(transcript) }],
      output_config: {
        effort: "medium",
        format: zodOutputFormat(meetingSummarySchema),
      },
    });
  } catch (error) {
    throw toSummarizeError(error);
  }

  // refusal и max_tokens приходят с HTTP 200 и без валидного JSON.
  if (response.stop_reason !== "end_turn" || response.parsed_output === null) {
    throw new SummarizeError(MODEL_FAILED_MESSAGE, 502, {
      cause: new Error(`stop_reason: ${response.stop_reason}`),
    });
  }
  return response.parsed_output;
}

function toSummarizeError(error: unknown): SummarizeError {
  if (error instanceof Anthropic.RateLimitError) {
    return new SummarizeError(
      "Сейчас слишком много запросов. Подождите минуту и повторите.",
      429,
      { cause: error },
    );
  }
  if (
    error instanceof Anthropic.AuthenticationError ||
    error instanceof Anthropic.PermissionDeniedError
  ) {
    return new SummarizeError(
      "Сервис настроен неправильно: нет доступа к языковой модели.",
      500,
      { cause: error },
    );
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return new SummarizeError(
      "Модель не ответила вовремя. Повторите запрос.",
      504,
      { cause: error },
    );
  }
  return new SummarizeError(
    "Языковая модель временно недоступна. Повторите запрос чуть позже.",
    502,
    { cause: error },
  );
}
