export const MAX_TRANSCRIPT_LENGTH = 50_000;

/**
 * Одна проверка на клиенте и на сервере: клиент не отправляет заведомо
 * пустой запрос, сервер не доверяет клиенту.
 */
export function validateTranscript(text: string): string | null {
  if (text.trim().length === 0) {
    return "Вставьте текст встречи — без него нечего пересказывать.";
  }
  if (text.length > MAX_TRANSCRIPT_LENGTH) {
    const limit = MAX_TRANSCRIPT_LENGTH.toLocaleString("ru-RU");
    return `Текст слишком длинный. Сейчас приложение принимает до ${limit} символов.`;
  }
  return null;
}
