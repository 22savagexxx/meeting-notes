import type { MeetingSummary } from "@/lib/meeting-summary";
import { summarizeWithAnthropic } from "./anthropic";
import { summarizeWithClaudeCli } from "./claude-cli";

export { SummarizeError } from "./errors";

export function summarize(transcript: string): Promise<MeetingSummary> {
  return process.env.SUMMARIZER_BACKEND === "claude-cli"
    ? summarizeWithClaudeCli(transcript)
    : summarizeWithAnthropic(transcript);
}
