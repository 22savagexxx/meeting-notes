import { expect, test } from "vitest";

import { MAX_TRANSCRIPT_LENGTH, validateTranscript } from "./transcript";

test.each(["", "   ", "\n\t  \n"])("rejects blank text %j", (text) => {
  expect(validateTranscript(text)).toMatch(/Вставьте текст/);
});

test("rejects text over the limit", () => {
  expect(validateTranscript("a".repeat(MAX_TRANSCRIPT_LENGTH + 1))).toMatch(
    /слишком длинный/,
  );
});

test("accepts text up to the limit", () => {
  expect(validateTranscript("Аня подготовит макет.")).toBeNull();
  expect(validateTranscript("a".repeat(MAX_TRANSCRIPT_LENGTH))).toBeNull();
});
