import fp from "fastify-plugin";
import cors from "@fastify/cors";
import { FastifyPluginAsync } from "fastify";

const corsPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(cors, {
    origin:
      process.env.NODE_ENV === "production"
        ? false // same-origin only
        : "http://localhost:5173",
    methods: ["GET", "POST", "PATCH", "DELETE"],
  });
};

export default fp(corsPlugin);
