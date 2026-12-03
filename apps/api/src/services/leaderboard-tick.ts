import { config } from '@rctf/config'
import {
  ADVISORY_LOCK_KEYS,
  createDatabase,
  createSingleConnectionClient,
  type PostgresClient,
} from '@rctf/db'
import pino from 'pino'
import { cacheLeaderboardAndGraph } from '../cache/leaderboard'
import type { TypedRedis } from '../cache/scripts'
import { createRedis } from '../util/redis'
import { getMaxSolveCount } from './challenges'
import { createCachedLeaderboardCalculator } from './leaderboard-calculation'
import { recomputeSourceCanChangeMaxSolves } from './solve-points'

const logger = pino().child({ module: 'leaderboard-tick' })

// durable recompute requests (converted from fire-and-forget pub/sub); the
// resident worker consumes the pub/sub channels, serverless ticks consume this
export const RECOMPUTE_QUEUE_KEY = 'leaderboard:recompute'
const MAX_FAILURES_BEFORE_RESET = 3

type TickState = {
  db: ReturnType<typeof createDatabase>['db']
  redis: TypedRedis
  lockClient: PostgresClient
  calculator: ReturnType<typeof createCachedLeaderboardCalculator>
  trackMaxSolves: boolean
}

let state: TickState | undefined
let consecutiveFailures = 0
let lastTickAt = 0

const createState = async (): Promise<TickState> => {
  const { db } = createDatabase(config.database.sql)
  const redis = await createRedis()
  const lockClient = createSingleConnectionClient(config.database.sql)
  return {
    db,
    redis,
    lockClient,
    calculator: createCachedLeaderboardCalculator(redis),
    trackMaxSolves: recomputeSourceCanChangeMaxSolves('flag'),
  }
}

const tickOnce = async (state: TickState): Promise<void> => {
  void (state.trackMaxSolves ? await getMaxSolveCount(state.db) : undefined)
  const result = await state.calculator(state.db)
  await cacheLeaderboardAndGraph(state.db, state.redis, result.calculated)
  lastTickAt = Date.now()
}

/**
 * One serverless leaderboard tick. Acquires the same advisory leader lock the
 * resident worker uses, so the two execution models never double-compute.
 * Safe to call concurrently; only the lock holder does work.
 */
export const runLeaderboardTick = async (): Promise<{
  ran: boolean
  queued: number
}> => {
  state ??= await createState()

  // acquire leadership (session-scoped lock; released below / on disconnect)
  const [row] = await state.lockClient`
    SELECT pg_try_advisory_lock(${ADVISORY_LOCK_KEYS.leaderboardLeader}::bigint) AS locked
  `
  if (!row?.locked) {
    return { ran: false, queued: 0 }
  }

  try {
    // drain the durable recompute queue; a non-empty queue means points were
    // repriced and caches must be force-refreshed
    let queued = 0
    for (;;) {
      const entry = await state.redis.lpop(RECOMPUTE_QUEUE_KEY)
      if (!entry) break
      queued++
    }

    await tickOnce(state)
    if (queued > 0) {
      // points changed: tick again immediately so the cache reflects it
      await tickOnce(state)
    }

    consecutiveFailures = 0
    return { ran: true, queued }
  } catch (err) {
    consecutiveFailures++
    logger.error({ err, consecutiveFailures }, 'leaderboard tick failed')
    if (consecutiveFailures >= MAX_FAILURES_BEFORE_RESET) {
      logger.warn('resetting leaderboard calculator state')
      state.calculator = createCachedLeaderboardCalculator(state.redis)
      consecutiveFailures = 0
    }
    throw err
  } finally {
    try {
      await state.lockClient`
        SELECT pg_advisory_unlock(${ADVISORY_LOCK_KEYS.leaderboardLeader}::bigint)
      `
    } catch (err) {
      logger.warn({ err }, 'failed to release leaderboard leader lock')
    }
  }
}
