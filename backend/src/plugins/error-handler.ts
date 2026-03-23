import fp from "fastify-plugin";
import { FastifyPluginAsync, FastifyError } from "fastify";

const errorHandlerPlugin: FastifyPluginAsync = async (fastify) => {
  fastify.setErrorHandler((error, _request, reply) => {
    // Log full error details server-side (never sent to client)
    fastify.log.error(error);

    const statusCode = (error as FastifyError).statusCode ?? 500;
    const message =
      statusCode < 500
        ? (error as FastifyError).message // validation/client errors: safe to expose
        : "Internal Server Error"; // 5xx: never expose internals

    reply.status(statusCode).send({
      error: message,
      statusCode,
    });
  });

  // Enforce consistent error shape for route-not-found responses (AC#7)
  fastify.setNotFoundHandler((_request, reply) => {
    reply.status(404).send({ error: "Not Found", statusCode: 404 });
  });
};

export default fp(errorHandlerPlugin);
