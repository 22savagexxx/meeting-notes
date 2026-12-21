import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { z } from "zod";

import { meetingSummarySchema, type MeetingSummary } from "@/lib/meeting-summary";
import { MODEL_FAILED_MESSAGE, SummarizeError } from "./errors";
import { buildUserMessage, MODEL, SYSTEM_PROMPT } from "./prompt";

const cliOutputSchema = z.object({ structured_output: meetingSummarySchema });

/**
 * Бэкенд для локальной разработки без API-ключа: тот же промпт и та же
 * схема уходят в установленный Claude Code в режиме без инструментов.
 * На сервере CLI нет, в продакшене работает anthropic.ts.
 */
export async function summarizeWithClaudeCli(
  transcript: string,
): Promise<MeetingSummary> {
  const stdout = await runClaude(
    [
      "--print",
      "--output-format", "json",
      "--model", MODEL,
      "--system-prompt", SYSTEM_PROMPT,
      "--json-schema", JSON.stringify(z.toJSONSchema(meetingSummarySchema, { target: "draft-7" })),
      "--tools", "",
      "--setting-sources", "",
      "--no-session-persistence",
    ],
    buildUserMessage(transcript),
  );

  try {
    return cliOutputSchema.parse(JSON.parse(stdout)).structured_output;
  } catch (cause) {
    throw new SummarizeError(MODEL_FAILED_MESSAGE, 502, { cause });
  }
}

function runClaude(args: string[], stdin: string): Promise<string> {
  return new Promise((resolve, reject) => {
    // cwd вне проекта, чтобы CLI не подхватил его настройки и память.
    const child = spawn(process.env.CLAUDE_BIN ?? "claude", args, { cwd: tmpdir(), timeout: 60_000 });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.on("error", (cause) =>
      reject(
        new SummarizeError(
          "Не удалось запустить Claude Code. Проверьте, что команда claude доступна.",
          500,
          { cause },
        ),
      ),
    );
    child.on("close", (code) => {
      if (code === 0) {
        resolve(stdout);
      } else {
        reject(
          new SummarizeError(MODEL_FAILED_MESSAGE, 502, {
            cause: new Error(`claude exited with ${code}: ${stderr || stdout}`),
          }),
        );
      }
    });
    child.stdin.end(stdin);
  });
}
