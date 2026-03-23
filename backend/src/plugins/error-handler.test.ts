import { describe, it, expect, beforeAll, afterAll } from "vitest";
import Fastify, { FastifyError } from "fastify";
import errorHandlerPlugin from "./error-handler";

describe("Global Error Handler", () => {
  const app = Fastify({ logger: false });

  beforeAll(async () => {
    await app.register(errorHandlerPlugin);

    // Test route that throws a 5xx error
    app.get("/throw-500", async () => {
      throw new Error("Something went wrong internally");
    });

    // Test route that throws a 4xx error
    app.get("/throw-400", async () => {
      const err = new Error("Bad input") as FastifyError;
      err.statusCode = 400;
      throw err;
    });

    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("returns 500 with no stack trace for unhandled errors", async () => {
    const response = await app.inject({ method: "GET", url: "/throw-500" });
    expect(response.statusCode).toBe(500);
    const body = response.json();
    expect(body).toEqual({ error: "Internal Server Error", statusCode: 500 });
    expect(body).not.toHaveProperty("stack");
  });

  it("returns 400 with client-safe message for 4xx errors", async () => {
    const response = await app.inject({ method: "GET", url: "/throw-400" });
    expect(response.statusCode).toBe(400);
    const body = response.json();
    expect(body).toEqual({ error: "Bad input", statusCode: 400 });
    expect(body).not.toHaveProperty("stack");
  });

  it("returns 404 with exact shape { error, statusCode } for not-found routes", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/does-not-exist",
    });
    expect(response.statusCode).toBe(404);
    const body = response.json();
    expect(body).toEqual({ error: "Not Found", statusCode: 404 });
    expect(body).not.toHaveProperty("message");
  });
});
