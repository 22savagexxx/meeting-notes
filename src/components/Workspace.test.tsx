// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { Workspace } from "./Workspace";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(cleanup);

const textarea = () => screen.getByLabelText("Текст встречи");
const submit = () => screen.getByRole("button", { name: /Составить резюме/ });

test("explains that text is required and sends nothing when the field is blank", async () => {
  const user = userEvent.setup();
  render(<Workspace />);

  await user.type(textarea(), "   ");
  await user.click(submit());

  expect(screen.getByRole("alert")).toHaveTextContent("Вставьте текст встречи");
  expect(fetchMock).not.toHaveBeenCalled();
});

test("shows the summary and the tasks", async () => {
  fetchMock.mockResolvedValue(
    Response.json({
      summary: "Команда выпускает первую версию в пятницу.",
      tasks: [{ title: "Подготовить макет", assignee: "Аня", deadline: null }],
    }),
  );
  const user = userEvent.setup();
  render(<Workspace />);

  await user.type(textarea(), "Аня подготовит макет.");
  await user.click(submit());

  expect(await screen.findByText("Команда выпускает первую версию в пятницу.")).toBeVisible();
  expect(screen.getByText("Подготовить макет")).toBeVisible();
  expect(screen.getByText("Аня")).toBeVisible();
  expect(screen.queryByText("Срок")).not.toBeInTheDocument();
});

test("says so when the meeting had no tasks", async () => {
  fetchMock.mockResolvedValue(Response.json({ summary: "Обсудили цифры.", tasks: [] }));
  const user = userEvent.setup();
  render(<Workspace />);

  await user.type(textarea(), "Обсудили цифры.");
  await user.click(submit());

  expect(await screen.findByText("На этой встрече задачи не обсуждали.")).toBeVisible();
});

test("keeps the text after a failure and lets the user retry", async () => {
  fetchMock
    .mockResolvedValueOnce(Response.json({ error: "Модель недоступна." }, { status: 502 }))
    .mockResolvedValueOnce(Response.json({ summary: "Готово.", tasks: [] }));
  const user = userEvent.setup();
  render(<Workspace />);

  await user.type(textarea(), "Аня подготовит макет.");
  await user.click(submit());

  expect(await screen.findByText("Модель недоступна.")).toBeVisible();
  expect(textarea()).toHaveValue("Аня подготовит макет.");

  await user.click(screen.getByRole("button", { name: "Повторить" }));

  expect(await screen.findByText("Готово.")).toBeVisible();
  expect(fetchMock).toHaveBeenCalledTimes(2);
});
