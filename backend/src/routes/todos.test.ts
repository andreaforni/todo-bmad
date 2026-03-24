import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import Fastify from "fastify";
import todosRoute from "./todos";
import { prisma } from "../db/client";
import { DEFAULT_USER_ID, DEFAULT_USER_EMAIL } from "../../prisma/seed";

describe("Todo CRUD routes", () => {
  const app = Fastify({ logger: false });

  beforeAll(async () => {
    await app.register(todosRoute, { prefix: "/api/v1" });
    await app.ready();
    // Ensure default user exists in test DB (idempotent upsert)
    await prisma.user.upsert({
      where: { id: DEFAULT_USER_ID },
      update: {},
      create: { id: DEFAULT_USER_ID, email: DEFAULT_USER_EMAIL },
    });
  });

  beforeEach(async () => {
    // Reset todo state between tests — user record is preserved
    await prisma.todo.deleteMany();
  });

  afterAll(async () => {
    await prisma.todo.deleteMany();
    await prisma.$disconnect();
    await app.close();
  });

  // GET /api/v1/todos
  describe("GET /api/v1/todos", () => {
    it("returns 200 with empty array when no todos", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/api/v1/todos",
      });
      expect(response.statusCode).toBe(200);
      expect(response.json()).toEqual([]);
    });

    it("returns todos ordered createdAt DESC", async () => {
      await prisma.todo.create({
        data: { description: "First", userId: DEFAULT_USER_ID },
      });
      // Small delay to ensure different createdAt timestamps
      await new Promise((r) => setTimeout(r, 10));
      await prisma.todo.create({
        data: { description: "Second", userId: DEFAULT_USER_ID },
      });
      const response = await app.inject({
        method: "GET",
        url: "/api/v1/todos",
      });
      expect(response.statusCode).toBe(200);
      const todos = response.json();
      expect(todos).toHaveLength(2);
      expect(todos[0].description).toBe("Second"); // newest first
      expect(todos[1].description).toBe("First");
    });

    it("never includes userId in response objects", async () => {
      await prisma.todo.create({
        data: { description: "Test", userId: DEFAULT_USER_ID },
      });
      const response = await app.inject({
        method: "GET",
        url: "/api/v1/todos",
      });
      const todos = response.json();
      expect(todos[0]).not.toHaveProperty("userId");
      expect(todos[0]).toHaveProperty("id");
      expect(todos[0]).toHaveProperty("description");
      expect(todos[0]).toHaveProperty("completed");
      expect(todos[0]).toHaveProperty("createdAt");
    });
  });

  // POST /api/v1/todos
  describe("POST /api/v1/todos", () => {
    it("returns 201 with created todo for valid description", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/api/v1/todos",
        payload: { description: "Buy milk" },
      });
      expect(response.statusCode).toBe(201);
      const todo = response.json();
      expect(todo).toHaveProperty("id");
      expect(todo.description).toBe("Buy milk");
      expect(todo.completed).toBe(false);
      expect(todo).toHaveProperty("createdAt");
      expect(todo).not.toHaveProperty("userId");
    });

    it("returns 400 for empty string description", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/api/v1/todos",
        payload: { description: "" },
      });
      expect(response.statusCode).toBe(400);
      expect(response.json()).toEqual({
        error: "Description is required",
        statusCode: 400,
      });
    });

    it("returns 400 for whitespace-only description", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/api/v1/todos",
        payload: { description: "   " },
      });
      expect(response.statusCode).toBe(400);
      expect(response.json()).toEqual({
        error: "Description is required",
        statusCode: 400,
      });
    });

    it("ignores userId and createdAt fields in body", async () => {
      const fakeUserId = "00000000-0000-0000-0000-000000000999";
      const fakeCreatedAt = "2000-01-01T00:00:00.000Z";
      const response = await app.inject({
        method: "POST",
        url: "/api/v1/todos",
        payload: {
          description: "Test",
          userId: fakeUserId,
          createdAt: fakeCreatedAt,
        },
      });
      expect(response.statusCode).toBe(201);
      const todo = response.json();
      expect(todo).not.toHaveProperty("userId");
      // The actual record in DB should have DEFAULT_USER_ID
      const record = await prisma.todo.findUnique({ where: { id: todo.id } });
      expect(record?.userId).toBe(DEFAULT_USER_ID);
    });
  });

  // PATCH /api/v1/todos/:id
  describe("PATCH /api/v1/todos/:id", () => {
    it("returns 200 with updated completed field", async () => {
      const created = await prisma.todo.create({
        data: { description: "Task", userId: DEFAULT_USER_ID },
      });
      const response = await app.inject({
        method: "PATCH",
        url: `/api/v1/todos/${created.id}`,
        payload: { completed: true },
      });
      expect(response.statusCode).toBe(200);
      const todo = response.json();
      expect(todo.completed).toBe(true);
      expect(todo.createdAt).toBe(created.createdAt.toISOString());
      expect(todo).not.toHaveProperty("userId");
    });

    it("returns 200 with updated description", async () => {
      const created = await prisma.todo.create({
        data: { description: "Original", userId: DEFAULT_USER_ID },
      });
      const response = await app.inject({
        method: "PATCH",
        url: `/api/v1/todos/${created.id}`,
        payload: { description: "Updated text" },
      });
      expect(response.statusCode).toBe(200);
      const todo = response.json();
      expect(todo.description).toBe("Updated text");
    });

    it("returns 404 for non-existent ID", async () => {
      const response = await app.inject({
        method: "PATCH",
        url: "/api/v1/todos/00000000-0000-0000-0000-000000000000",
        payload: { completed: true },
      });
      expect(response.statusCode).toBe(404);
      expect(response.json()).toEqual({
        error: "Todo not found",
        statusCode: 404,
      });
    });
  });

  // DELETE /api/v1/todos/:id
  describe("DELETE /api/v1/todos/:id", () => {
    it("returns 204 No Content for existing todo", async () => {
      const created = await prisma.todo.create({
        data: { description: "To delete", userId: DEFAULT_USER_ID },
      });
      const response = await app.inject({
        method: "DELETE",
        url: `/api/v1/todos/${created.id}`,
      });
      expect(response.statusCode).toBe(204);
      expect(response.body).toBe("");
    });

    it("returns 404 for non-existent ID", async () => {
      const response = await app.inject({
        method: "DELETE",
        url: "/api/v1/todos/00000000-0000-0000-0000-000000000000",
      });
      expect(response.statusCode).toBe(404);
      expect(response.json()).toEqual({
        error: "Todo not found",
        statusCode: 404,
      });
    });
  });
});
