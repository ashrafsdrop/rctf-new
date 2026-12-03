import path from 'path'
import { PGlite } from '@electric-sql/pglite'
import { citext } from '@electric-sql/pglite/contrib/citext'
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm'
import { afterAll, vi } from 'vitest'
import { DrizzleQueryError } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'
import RedisMock from 'ioredis-mock'
import { loadLuaCommands } from '../../apps/api/src/cache/scripts'
import * as locks from '../../packages/db/src/locks'
import * as schema from '../../packages/db/src/schema'

const testConfigDir = path.resolve(import.meta.dirname, 'data/rctf.d')
const migrationsFolder = path.resolve(
  import.meta.dirname,
  '../../packages/db/migrations'
)
process.env.LOG_LEVEL = 'silent'

const pgliteClient = new PGlite({
  extensions: { citext, pg_trgm },
})
await pgliteClient.waitReady

afterAll(async () => {
  await pgliteClient.close()
})

const rawPgliteDb = drizzle(pgliteClient, { schema })
await migrate(rawPgliteDb, { migrationsFolder })

// pglite's execute returns { rows: [...] } while postgres-js returns [...] directly
const wrapExecute = (target: any) =>
  new Proxy(target, {
    get(target, prop, receiver) {
      if (prop === 'execute') {
        return async (...args: any[]) => {
          const result = await target.execute(...args)
          if (result && typeof result === 'object' && 'rows' in result) {
            return result.rows
          }
          return result
        }
      }
      if (prop === 'transaction') {
        return async (fn: any, ...rest: any[]) => {
          return target.transaction((tx: any) => fn(wrapExecute(tx)), ...rest)
        }
      }
      return Reflect.get(target, prop, receiver)
    },
  })
const pgliteDb = wrapExecute(rawPgliteDb)

// pglite errors have a different structure than postgres-js errors
const getErrorConstraint = (error: any): string | undefined => {
  if (!(error instanceof DrizzleQueryError)) {
    return undefined
  }
  const cause = error.cause as any
  if (cause?.constraint_name) {
    return cause.constraint_name
  }
  if (cause?.constraint) {
    return cause.constraint
  }
  const message = cause?.message || ''
  if (message.includes('unique constraint')) {
    const match = message.match(/unique constraint "([^"]+)"/)
    if (match) {
      return match[1]
    }
  }
  if (message.includes('foreign key constraint')) {
    const match = message.match(/foreign key constraint "([^"]+)"/)
    if (match) {
      return match[1]
    }
  }
  return undefined
}

const takeUnique = <T extends any[]>(values: T): T[number] | undefined => {
  if (values.length !== 1) {
    return undefined
  }
  return values[0]
}

const renderTemplate = (strings: TemplateStringsArray) =>
  strings.reduce((acc, part, i) => (i === 0 ? part : `${acc}$${i}${part}`), '')

const pgClientMock = Object.assign(
  (strings: TemplateStringsArray, ...params: unknown[]) =>
    pgliteClient
      .query(renderTemplate(strings), params as any[])
      .then(result => result.rows),
  { end: async () => {} }
)

vi.mock('@rctf/db', () => {
  return {
    ...locks,
    ...schema,
    createDatabase: () => {
      return { client: pgClientMock, db: pgliteDb }
    },
    createSingleConnectionClient: () => pgClientMock,
  }
})

vi.mock('@rctf/db/util', () => {
  return {
    getErrorConstraint,
    takeUnique,
  }
})

vi.mock('@rctf/config', async () => {
  const { loadFileConfigs } = await import(
    '../../packages/config/src/loader.ts'
  )
  const { normalizeConfig } = await import(
    '../../packages/config/src/normalize.ts'
  )
  const { ServerConfigSchema } = await import(
    '../../packages/config/src/types.ts'
  )
  const env = await import('../../packages/config/src/env.ts')
  const config = normalizeConfig(
    ServerConfigSchema.parse(loadFileConfigs(testConfigDir)[0])
  )
  return { ...env, config }
})

const mockRedisInstance = new RedisMock()
const typedMockRedis = await loadLuaCommands(mockRedisInstance)

vi.mock('../../apps/api/src/util/redis', () => {
  return {
    createRedis: async () => typedMockRedis,
  }
})

export { pgliteClient, pgliteDb }
