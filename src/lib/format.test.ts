import { expect, test } from "vitest";

import { formatAsText, plural } from "./format";

test.each([
  [1, "задача"],
  [2, "задачи"],
  [5, "задач"],
  [11, "задач"],
  [14, "задач"],
  [21, "задача"],
  [22, "задачи"],
])("plural(%i) → %s", (n, expected) => {
  expect(plural(n, ["задача", "задачи", "задач"])).toBe(expected);
});

test("formats tasks with only the details that were named", () => {
  const text = formatAsText({
    summary: "Релиз в пятницу.",
    tasks: [
      { title: "Подготовить макет", assignee: "Аня", deadline: "до среды" },
      { title: "Проверить форму", assignee: "Борис", deadline: null },
      { title: "Проверить аналитику", assignee: null, deadline: null },
    ],
  });

  expect(text).toBe(
    [
      "Резюме встречи",
      "Релиз в пятницу.",
      "",
      "Задачи",
      "1. Подготовить макет — Аня, до среды",
      "2. Проверить форму — Борис",
      "3. Проверить аналитику",
    ].join("\n"),
  );
});

test("says so when there are no tasks", () => {
  expect(formatAsText({ summary: "Обсудили цифры.", tasks: [] })).toContain(
    "задачи не обсуждали",
  );
});
