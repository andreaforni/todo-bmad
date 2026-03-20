import Fastify from "fastify";

const fastify = Fastify({ logger: true });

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
