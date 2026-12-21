/**
 * Ошибка с текстом, который можно показать пользователю, и HTTP-статусом
 * для ответа. Всё остальное route отдаёт как безличную 500.
 */
export class SummarizeError extends Error {
  constructor(
    message: string,
    readonly status: number,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "SummarizeError";
  }
}

export const MODEL_FAILED_MESSAGE =
  "Модель не смогла обработать этот текст. Попробуйте ещё раз.";
