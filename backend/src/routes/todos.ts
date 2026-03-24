import { FastifyPluginAsync } from "fastify";
import { ZodError } from "zod";
import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../db/client";
import { DEFAULT_USER_ID } from "../../prisma/seed";
import { createTodoSchema, updateTodoSchema } from "../schemas/todo.schema";

const TODO_SELECT = {
  id: true,
  description: true,
  completed: true,
  createdAt: true,
  // userId intentionally absent
} as const;

const todosRoute: FastifyPluginAsync = async (fastify) => {
  // GET /api/v1/todos
  fastify.get("/todos", async (_request, reply) => {
    const todos = await prisma.todo.findMany({
      where: { userId: DEFAULT_USER_ID },
      select: TODO_SELECT,
      orderBy: { createdAt: "desc" },
    });
    return reply.status(200).send(todos);
  });

  // POST /api/v1/todos
  fastify.post("/todos", async (request, reply) => {
    try {
      const body = createTodoSchema.parse(request.body);
      const todo = await prisma.todo.create({
        data: { description: body.description, userId: DEFAULT_USER_ID },
        select: TODO_SELECT,
      });
      return reply.status(201).send(todo);
    } catch (err) {
      if (err instanceof ZodError) {
        return reply
          .status(400)
          .send({ error: "Description is required", statusCode: 400 });
      }
      throw err;
    }
  });

  // PATCH /api/v1/todos/:id
  fastify.patch<{ Params: { id: string } }>(
    "/todos/:id",
    async (request, reply) => {
      try {
        const body = updateTodoSchema.parse(request.body);
        const todo = await prisma.todo.update({
          where: { id: request.params.id },
          data: body,
          select: TODO_SELECT,
        });
        return reply.status(200).send(todo);
      } catch (err) {
        if (
          err instanceof Prisma.PrismaClientKnownRequestError &&
          err.code === "P2025"
        ) {
          return reply
            .status(404)
            .send({ error: "Todo not found", statusCode: 404 });
        }
        throw err;
      }
    },
  );

  // DELETE /api/v1/todos/:id
  fastify.delete<{ Params: { id: string } }>(
    "/todos/:id",
    async (request, reply) => {
      try {
        await prisma.todo.delete({ where: { id: request.params.id } });
        return reply.status(204).send();
      } catch (err) {
        if (
          err instanceof Prisma.PrismaClientKnownRequestError &&
          err.code === "P2025"
        ) {
          return reply
            .status(404)
            .send({ error: "Todo not found", statusCode: 404 });
        }
        throw err;
      }
    },
  );
};

export default todosRoute;
