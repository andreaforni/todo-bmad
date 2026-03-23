import fp from "fastify-plugin";
import staticPlugin from "@fastify/static";
import path from "path";
import { FastifyPluginAsync } from "fastify";

// Serves the pre-built frontend SPA in production.
// Registered only when NODE_ENV=production (see server.ts).
// Overrides the default JSON 404 handler from error-handler.ts:
//   - API routes (/api/*) still return JSON { error, statusCode }
//   - All other routes serve index.html for React Router to handle client-side navigation
const staticServePlugin: FastifyPluginAsync<{ root?: string }> = async (
  fastify,
  opts,
) => {
  // __dirname is dist/src/plugins/ at runtime → ../../.. = /app (WORKDIR)
  // opts.root is only used in tests to override the default path
  const staticRoot =
    opts.root ?? path.join(__dirname, "..", "..", "..", "public");

  await fastify.register(staticPlugin, {
    root: staticRoot,
    wildcard: false,
  });

  // SPA fallback: override error-handler's setNotFoundHandler
  fastify.setNotFoundHandler((request, reply) => {
    if (request.url.startsWith("/api/")) {
      return reply.status(404).send({ error: "Not Found", statusCode: 404 });
    }
    return reply.sendFile("index.html");
  });
};

export default fp(staticServePlugin);
