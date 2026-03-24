import "dotenv/config";
import Fastify from "fastify";
import corsPlugin from "./plugins/cors";
import errorHandlerPlugin from "./plugins/error-handler";
import healthRoute from "./routes/health";
import staticServePlugin from "./plugins/static-serve";
import todosRoute from "./routes/todos";

const fastify = Fastify({ logger: true });

// Register plugins in order: CORS → error handler → routes
fastify.register(corsPlugin);
fastify.register(errorHandlerPlugin);
fastify.register(healthRoute);
fastify.register(todosRoute, { prefix: "/api/v1" });

if (process.env.NODE_ENV === "production") {
  // Story 1.5: serve frontend SPA in production
  fastify.register(staticServePlugin);
}

const start = async () => {
  try {
    const rawPort = process.env.PORT ?? "3000";
    if (!/^\d+$/.test(rawPort)) {
      throw new Error(`Invalid PORT value: '${rawPort}'`);
    }
    const port = Number(rawPort);
    if (port < 1 || port > 65535) {
      throw new Error(`Invalid PORT value: '${rawPort}'`);
    }
    await fastify.listen({ port, host: "0.0.0.0" });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
