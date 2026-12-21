import { beforeEach, expect, test, vi } from "vitest";

import { summarize, SummarizeError } from "@/lib/summarize";
import { POST } from "./route";

vi.mock("@/lib/summarize", async () => ({
  SummarizeError: (await import("@/lib/summarize/errors")).SummarizeError,
  summarize: vi.fn(),
}));

function post(body: string) {
  return POST(new Request("http://localhost/api/summarize", { method: "POST", body }));
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

test("returns the summary for a valid transcript", async () => {
  const result = { summary: "Релиз в пятницу.", tasks: [] };
  vi.mocked(summarize).mockResolvedValue(result);

  const response = await post(JSON.stringify({ text: "  Релиз в пятницу.  " }));

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual(result);
  expect(summarize).toHaveBeenCalledWith("Релиз в пятницу.");
});

test.each([
  ["blank text", JSON.stringify({ text: "   " })],
  ["missing field", JSON.stringify({})],
  ["wrong type", JSON.stringify({ text: 42 })],
  ["broken JSON", "{"],
])("rejects %s without calling the model", async (_name, body) => {
  const response = await post(body);

  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({ error: expect.any(String) });
  expect(summarize).not.toHaveBeenCalled();
});

test("passes through the status and message of a known failure", async () => {
  vi.mocked(summarize).mockRejectedValue(new SummarizeError("Слишком много запросов.", 429));

  const response = await post(JSON.stringify({ text: "Встреча" }));

  expect(response.status).toBe(429);
  expect(await response.json()).toEqual({ error: "Слишком много запросов." });
});

test("hides the details of an unexpected failure", async () => {
  vi.mocked(summarize).mockRejectedValue(new Error("ECONNRESET 10.0.0.1"));

  const response = await post(JSON.stringify({ text: "Встреча" }));

  expect(response.status).toBe(500);
  expect((await response.json()).error).not.toContain("ECONNRESET");
});
