import { z } from "zod";

export const createTodoSchema = z.object({
  description: z.string().trim().min(1),
  // userId: ABSENT — never accepted from client
  // createdAt: ABSENT — never accepted from client
});

export const updateTodoSchema = z.object({
  description: z.string().trim().min(1).optional(),
  completed: z.boolean().optional(),
  // userId: ABSENT — never accepted from client
  // createdAt: ABSENT — never accepted from client
});
