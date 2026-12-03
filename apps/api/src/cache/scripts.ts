import path from 'node:path'
import { readFile } from 'node:fs/promises'
import type Redis from 'ioredis'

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
  const baseDir = path.resolve(import.meta.dirname, './scripts')

  const loadLuaScript = async (name: string): Promise<string> => {
    return await readFile(path.join(baseDir, name), 'utf8')
  }

  redis.defineCommand('rctfMergeGraph', {
    numberOfKeys: 5,
    lua: await loadLuaScript('set-graph.lua'),
  })
  redis.defineCommand('rctfReplaceGraph', {
    numberOfKeys: 5,
    lua: await loadLuaScript('replace-graph.lua'),
  })
  redis.defineCommand('rctfRateLimit', {
    numberOfKeys: 1,
    lua: await loadLuaScript('rate-limit.lua'),
  })

  return redis as TypedRedis
}
