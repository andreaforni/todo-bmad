import Fastify from 'fastify'

const fastify = Fastify({ logger: true })

const start = async () => {
  try {
    const port = parseInt(process.env.PORT ?? '3000', 10)
    await fastify.listen({ port, host: '0.0.0.0' })
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

start()
