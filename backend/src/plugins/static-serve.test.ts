import { describe, it, expect, beforeAll, afterAll } from "vitest";
import Fastify from "fastify";
import staticServePlugin from "./static-serve";
import path from "path";
import fs from "fs";
import os from "os";

// Create a temporary directory with an index.html fixture for testing
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "static-serve-test-"));
fs.writeFileSync(
  path.join(tmpDir, "index.html"),
  "<html><body>SPA</body></html>",
);

describe("staticServePlugin", () => {
  const app = Fastify({ logger: false });

  beforeAll(async () => {
    await app.register(staticServePlugin, { root: tmpDir });
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
    fs.rmSync(tmpDir, { recursive: true });
  });

  it("returns JSON 404 for /api/* routes", async () => {
    const response = await app.inject({ method: "GET", url: "/api/missing" });
    expect(response.statusCode).toBe(404);
    const body = response.json();
    expect(body).toEqual({ error: "Not Found", statusCode: 404 });
  });

  it("serves index.html for unknown non-API routes (SPA fallback)", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/some/spa-route",
    });
    expect(response.statusCode).toBe(200);
    expect(response.body).toContain("<html>");
  });
});
