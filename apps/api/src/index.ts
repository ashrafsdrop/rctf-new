import { config } from '@rctf/config'
import { BadEndpoint, ErrorInternal } from '@rctf/types'
import { withTimeout } from '@rctf/util'
import { serve, type ServerType } from '@hono/node-server'
import { Hono, type MiddlewareHandler } from 'hono'
import { pinoLogger } from 'hono-pino'
import type { ContentfulStatusCode } from 'hono/utils/http-status'
import pino from 'pino'
import { pathToFileURL } from 'node:url'
import type { AppEnv } from './lib/app-env'
import { runMigrationsOnStartup } from './lib/migrations'
import { appEnvMiddleware } from './middlewares/app-env'
import { dynamicChallengeAuthMiddleware } from './middlewares/dynamic-challenge-auth'
import { adminBotProvider } from './providers/instances/admin-bot'
import { analyticsProvider } from './providers/instances/analytics'
import { uploadProvider } from './providers/instances/uploads'
import { routeModules } from './routes'
import { analyticsScriptHandler } from './routes/v2/integrations/routes/get-analytics-script'
import { startLeaderboardWorker, stopWorkers } from './workers'

const logger = pino({
  level:
    process.env.LOG_LEVEL ??
    (process.env.NODE_ENV === 'production' ? 'info' : 'trace'),
  redact: [
    'req.headers.authorization',
    'req.headers.cookie',
    'req.headers["proxy-authorization"]',
  ],
})

const createApp = () => {
  const app = new Hono<AppEnv>()

  app.use(pinoLogger({ pino: logger }))
  app.use(appEnvMiddleware)
  // replaces Bun.serve's maxRequestBodySize (platform bounds apply on Vercel)
  app.use(async (c, next) => {
    const contentLength = Number(c.req.header('content-length') ?? 0)
    if (contentLength > config.maxRequestBodySize) {
      return c.text('Payload Too Large', 413)
    }
    await next()
  })
  registerHealthRoutes(app)
  registerInternalRoutes(app)
  registerErrorHandlers(app)

  return app
}

const registerApiRoutes = (
  app: Hono<AppEnv>,
  serviceAuth: Partial<Record<string, MiddlewareHandler>>
) => {
  for (const { router, handler } of routeModules) {
    const path = `/api${router.definition.path}`
    const middlewareName = router.definition.serviceAuth
    const middleware = middlewareName
      ? serviceAuth[router.definition.serviceAuth]
      : undefined

    if (middlewareName && !middleware) {
      throw new Error(`Unsupported API middleware: ${middlewareName}`)
    }

    if (middleware) {
      app.on(router.definition.method, path, middleware, handler)
    } else {
      app.on(router.definition.method, path, handler)
    }
  }
}

const registerHealthRoutes = (app: Hono<AppEnv>): void => {
  let dbProbe: Promise<boolean> | undefined
  let redisProbe: Promise<boolean> | undefined

  app.get('/api/healthz', c => c.text('ok'))
  app.get('/api/readyz', async c => {
    dbProbe ??= c.var.pg`SELECT 1`
      .then(() => true)
      .catch(() => false)
      .finally(() => {
        dbProbe = undefined
      })
    redisProbe ??= c.var.redis
      .ping()
      .then(pong => pong === 'PONG')
      .catch(() => false)
      .finally(() => {
        redisProbe = undefined
      })

    const [dbOk, redisOk] = await Promise.all([
      withTimeout(dbProbe, 2_000, () => false),
      withTimeout(redisProbe, 2_000, () => false),
    ])

    if (!dbOk || !redisOk) {
      c.var.logger.warn({ dbOk, redisOk }, 'readiness check failed')
      return c.text('unhealthy', 503)
    }

    return c.text('ok')
  })
}

const registerInternalRoutes = (app: Hono<AppEnv>): void => {
  const secret = process.env.RCTF_INTERNAL_SECRET
  if (!secret) {
    return
  }

  // serverless leaderboard maintenance (cron/QStash target); the resident
  // worker is used instead on long-lived deployments
  app.on(['POST', 'GET'], '/api/internal/leaderboard/tick', async c => {
    const auth = c.req.header('x-rctf-internal-secret')
    if (auth !== secret) {
      return c.text('forbidden', 403)
    }

    try {
      const { runLeaderboardTick } = await import(
        './services/leaderboard-tick'
      )
      const result = await runLeaderboardTick()
      return c.json({ kind: 'goodLeaderboardTick', data: result })
    } catch (err) {
      c.var.logger.error({ err }, 'leaderboard tick failed')
      return c.text('tick failed', 500)
    }
  })
}

const registerErrorHandlers = (app: Hono<AppEnv>): void => {
  app.notFound(c =>
    c.json(
      { kind: BadEndpoint.kind, message: BadEndpoint.message },
      BadEndpoint.status as ContentfulStatusCode
    )
  )

  app.onError((err, c) => {
    c.var.logger.error({ err })
    return c.json(
      { kind: ErrorInternal.kind, message: ErrorInternal.message },
      ErrorInternal.status as ContentfulStatusCode
    )
  })
}

export const setupFullApiApp = async () => {
  const app = createApp()

  const badEndpointMiddleware: MiddlewareHandler = async (c, _) => {
    return c.json(
      { kind: BadEndpoint.kind, message: BadEndpoint.message },
      BadEndpoint.status as ContentfulStatusCode
    )
  }

  app.get(
    '/api/v2/integrations/analytics/script',
    analyticsProvider ? analyticsScriptHandler : badEndpointMiddleware
  )
  registerApiRoutes(app, {
    adminBot: adminBotProvider?.authMiddleware || badEndpointMiddleware,
    dynamicChallenge: dynamicChallengeAuthMiddleware,
  })
  await uploadProvider.startupWebPart(app)
  if (adminBotProvider) {
    await adminBotProvider.startupWebPart(app)
  }

  return app
}

const main = async () => {
  if (config.database?.migrate !== 'never') {
    await runMigrationsOnStartup(logger)
    if (config.database?.migrate === 'only') {
      process.exit(0)
    }
  }

  if (config.instanceType === 'leaderboard' || config.instanceType === 'all') {
    startLeaderboardWorker(logger)
  }

  const app =
    config.instanceType === 'leaderboard'
      ? createApp()
      : await setupFullApiApp()

  const port = Number(process.env.PORT ?? 3000)
  logger.info(`Listening on :${port}`)

  const server: ServerType = serve({
    fetch: app.fetch,
    port,
  })

  let shuttingDown = false
  const shutdown = async (signal: string): Promise<void> => {
    if (shuttingDown) {
      logger.error({ signal }, 'received second signal; exiting immediately')
      process.exit(1)
    }
    shuttingDown = true
    logger.info({ signal }, 'shutting down')

    let forceExit: ReturnType<typeof setTimeout> | undefined
    if (config.shutdownTimeout > 0) {
      forceExit = setTimeout(() => {
        logger.error('graceful shutdown timed out; forcing exit')
        process.exit(1)
      }, config.shutdownTimeout)
      forceExit.unref?.()
    }

    const results = await Promise.allSettled([
      new Promise<void>(resolve => server.close(() => resolve())),
      stopWorkers(),
    ])
    for (const result of results) {
      if (result.status === 'rejected') {
        logger.error({ err: result.reason }, 'shutdown step failed')
      }
    }

    clearTimeout(forceExit)
    process.exit(results.some(r => r.status === 'rejected') ? 1 : 0)
  }

  process.on('SIGTERM', () => void shutdown('SIGTERM'))
  process.on('SIGINT', () => void shutdown('SIGINT'))
}

export default main
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main()
}
