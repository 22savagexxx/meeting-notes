import { z } from "zod";

export const meetingSummarySchema = z.object({
  summary: z
    .string()
    .describe("Краткое резюме встречи: о чём договорились и что решили."),
  tasks: z
    .array(
      z.object({
        title: z
          .string()
          .describe("Что нужно сделать. Начинается с глагола в инфинитиве."),
        assignee: z
          .string()
          .nullable()
          .describe("Кто отвечает, как назван на встрече. null, если не назван."),
        deadline: z
          .string()
          .nullable()
          .describe(
            "Срок именно этой задачи, как назван на встрече. null, если не назван.",
          ),
      }),
    )
    .describe("Задачи, о которых договорились. Пустой массив, если задач не было."),
});

export type MeetingSummary = z.infer<typeof meetingSummarySchema>;
export type MeetingTask = MeetingSummary["tasks"][number];
