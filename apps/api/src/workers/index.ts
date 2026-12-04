import { withTimeout } from '@rctf/util'
import pino from 'pino'
import { Worker } from 'node:worker_threads'
import type { TypedRedis } from '../cache/scripts'
import { RECOMPUTE_QUEUE_KEY } from '../services/leaderboard-tick'
import type { RecomputeSource } from '../services/solve-points'

const workerExt = process.env.WORKER_EXTENSION ?? '.ts'
const logger = pino().child({ module: 'workers' })

export const LEADERBOARD_FORCE_UPDATE_CHANNEL = 'leaderboard:force-update'
export const LEADERBOARD_RECOMPUTE_CHALLENGE_CHANNEL =
  'leaderboard:recompute-challenge'

export const LEADER_POLL_INTERVAL_MS = 5_000

const RESTART_BACKOFF_BASE_MS = 500
const RESTART_BACKOFF_MAX_MS = 30_000
const RESTART_BACKOFF_RESET_MS = 30_000
const SHUTDOWN_GRACE_MS = 1000

type Supervised = {
  get worker(): Worker | undefined
  stop(): Promise<void>
}

const supervise = (
  log: pino.Logger,
  fileName: string,
  name: string
): Supervised => {
  const workerUrl = new URL(fileName, import.meta.url)
  let current: Worker | undefined
  let stopped = false
  let attempts = 0
  let stableTimer: ReturnType<typeof setTimeout> | undefined

  const spawn = (): void => {
    if (stopped) {
      return
    }

    const w =
      workerExt === '.ts'
        ? new Worker(
            `void (async () => {
              const { register } = await import('tsx/esm/api')
              register()
              await import(${JSON.stringify(workerUrl.href)})
            })()`,
            { eval: true, name }
          )
        : new Worker(workerUrl, { name })
    let closeHandled = false

    if (stableTimer) {
      clearTimeout(stableTimer)
    }
    stableTimer = setTimeout(() => {
      attempts = 0
      stableTimer = undefined
    }, RESTART_BACKOFF_RESET_MS)

    const scheduleRestart = (cause: string, detail: unknown): void => {
      if (closeHandled || stopped) {
        return
      }
      closeHandled = true
      if (current === w) {
        current = undefined
      }
      if (stableTimer) {
        clearTimeout(stableTimer)
        stableTimer = undefined
      }
      const delay = Math.min(
        RESTART_BACKOFF_MAX_MS,
        RESTART_BACKOFF_BASE_MS * Math.pow(2, attempts)
      )
      attempts++
      log.warn(
        { workerUrl, name, cause, detail, delay, attempts },
        `${name} worker stopped; respawning`
      )
      setTimeout(spawn, delay)
    }

    w.on('error', err => {
      log.error({ workerUrl, error: err.message }, `${name} worker error`)
      try {
        w.terminate()
      } catch {}
      scheduleRestart('error', err.message)
    })

    w.on('exit', () => {
      scheduleRestart('exit', null)
    })

    current = w
    log.info({ workerUrl }, `started ${name} worker`)
  }

  spawn()

  return {
    get worker() {
      return current
    },
    async stop() {
      stopped = true
      if (stableTimer) {
        clearTimeout(stableTimer)
        stableTimer = undefined
      }

      const w = current
      if (!w) {
        return
      }

      try {
        w.postMessage({ type: 'shutdown' })
      } catch {
        // postMessage only throws when the worker is already terminated
        return
      }

      // wait for the worker to confirm it released its locks, capped by the
      // grace period so a hung worker can't stall shutdown
      const acked = new Promise<void>(resolve => {
        w.once('message', message => {
          if (
            message &&
            typeof message === 'object' &&
            (message as { type?: string }).type === 'shutdown-complete'
          ) {
            resolve()
          }
        })
        w.once('exit', () => resolve())
      })
      await withTimeout(acked, SHUTDOWN_GRACE_MS, () => undefined)

      try {
        w.terminate()
      } catch {}
    },
  }
}

let leaderboardSupervisor: Supervised | undefined

export const startLeaderboardWorker = (log: pino.Logger) => {
  leaderboardSupervisor = supervise(
    log,
    `./leaderboard${workerExt}`,
    'leaderboard-worker'
  )
}

const notifyLeaderboard = (
  message: unknown,
  redis: TypedRedis | undefined,
  channel: string,
  payload: string
): void => {
  try {
    leaderboardSupervisor?.worker?.postMessage(message)
  } catch (err) {
    logger.error({ err, channel }, 'failed to post leaderboard worker message')
  }
  redis?.publish(channel, payload).catch(err => {
    logger.error({ err, channel }, 'failed to publish leaderboard message')
  })
}

export type DecayRecomputeRequest =
  | { scope: 'all'; source?: RecomputeSource }
  | { scope: 'challenge'; challengeId: string; source?: RecomputeSource }

const publishRecompute = (
  redis: TypedRedis | undefined,
  request: DecayRecomputeRequest
): void => {
  // durable delivery for serverless consumers (pub/sub alone is fire-and-forget)
  redis
    ?.lpush(RECOMPUTE_QUEUE_KEY, JSON.stringify(request))
    .catch(err =>
      logger.error({ err }, 'failed to enqueue leaderboard recompute')
    )
  notifyLeaderboard(
    { type: 'recompute-decay', ...request },
    redis,
    LEADERBOARD_RECOMPUTE_CHALLENGE_CHANNEL,
    JSON.stringify(request)
  )
}

export const forceLeaderboardUpdate = (redis?: TypedRedis): void =>
  notifyLeaderboard(
    { type: 'force-update' },
    redis,
    LEADERBOARD_FORCE_UPDATE_CHANNEL,
    '1'
  )

export const requestChallengeRecompute = (
  redis: TypedRedis | undefined,
  challengeId: string,
  source: RecomputeSource = 'decay-recompute'
): void => publishRecompute(redis, { scope: 'challenge', challengeId, source })

export const requestAllChallengesRecompute = (
  redis: TypedRedis | undefined,
  source: RecomputeSource = 'decay-recompute'
): void => publishRecompute(redis, { scope: 'all', source })

export const stopWorkers = async (): Promise<void> => {
  await leaderboardSupervisor?.stop()
}
