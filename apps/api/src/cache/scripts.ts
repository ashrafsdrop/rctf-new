import type Redis from 'ioredis'
import rateLimitLua from './scripts/rate-limit.lua'
import replaceGraphLua from './scripts/replace-graph.lua'
import setGraphLua from './scripts/set-graph.lua'

type GraphWriteCommand = (
  updateKey: string,
  dataKey: string,
  fingerprintKey: string,
  cursorKey: string,
  sourceKey: string,
  lastSample: string,
  fingerprint: string,
  cursor: string,
  source: string,
  packedUpdates: string[]
) => Promise<void>

export type TypedRedis = Redis & {
  rctfMergeGraph: GraphWriteCommand
  rctfReplaceGraph: GraphWriteCommand
  rctfRateLimit: (key: string, limit: string, ttlMs: string) => Promise<number>
  hmget(key: string, fields: string[]): Promise<(string | null)[]>
}

export const loadLuaCommands = async (redis: Redis): Promise<TypedRedis> => {
  redis.defineCommand('rctfMergeGraph', {
    numberOfKeys: 5,
    lua: setGraphLua,
  })
  redis.defineCommand('rctfReplaceGraph', {
    numberOfKeys: 5,
    lua: replaceGraphLua,
  })
  redis.defineCommand('rctfRateLimit', {
    numberOfKeys: 1,
    lua: rateLimitLua,
  })

  return redis as TypedRedis
}
