import { solves, users, type DatabaseClient } from '@rctf/db'
import { takeUnique } from '@rctf/db/util'
import { ChallengeScoringKind } from '@rctf/types'
import { and, asc, desc, eq, sql, type SQLWrapper } from 'drizzle-orm'
import {
  leaderboardOrderSql,
  userIsPublicRankedSql,
} from '../cache/leaderboard'
import { preparedPerDb } from '../lib/prepared'
import { scoringKindOf } from './challenge-queries'
import { getChallenge, getLeaderboardChallengeData } from './challenges'
import { userNameSearchFilter } from './users'

type LeaderboardEntryRow = Pick<
  typeof users.$inferSelect,
  'id' | 'name' | 'division' | 'score' | 'globalRank' | 'divisionRank'
>

const leaderboardEntrySelection = {
  id: users.id,
  name: users.name,
  score: users.score,
  division: users.division,
  divisionRank: users.divisionRank,
  globalRank: users.globalRank,
}

const hydrateLeaderboardEntries = async (
  db: DatabaseClient,
  entries: LeaderboardEntryRow[]
) => {
  if (entries.length === 0) {
    return []
  }

  const {
    solves: userSolves,
    dynamicScores,
    userInfo,
  } = await getLeaderboardChallengeData(
    db,
    entries.map(entry => entry.id)
  )

  return entries.map(entry => {
    const info = userInfo.get(entry.id)
    return {
      id: entry.id,
      name: entry.name,
      division: entry.division,
      score: entry.score,
      divisionPlace: entry.divisionRank ?? 0,
      globalPlace: entry.globalRank ?? null,
      avatarUrl: info?.avatarUrl ?? null,
      countryCode: info?.countryCode ?? null,
      statusText: info?.statusText ?? null,
      solves: Array.from(userSolves.get(entry.id) ?? []).map(solve => ({
        id: solve.challengeId,
        solveTime: solve.solveTime,
      })),
      dynamicScores: dynamicScores.get(entry.id) ?? [],
    }
  })
}

const createModeRankedUsers = (db: DatabaseClient, isSolo: boolean) =>
  db.$with('mode_ranked_users').as(
    db
      .select({
        id: users.id,
        name: users.name,
        score: users.score,
        division: users.division,
        createdAt: users.createdAt,
        divisionRank: sql<number>`ROW_NUMBER() OVER (
            PARTITION BY ${users.division}
            ORDER BY ${users.globalRank} ASC NULLS LAST, ${users.createdAt} ASC, ${users.id} ASC
          )::int`.as('division_rank'),
        globalRank: sql<number>`ROW_NUMBER() OVER (
            ORDER BY ${users.globalRank} ASC NULLS LAST, ${users.createdAt} ASC, ${users.id} ASC
          )::int`.as('global_rank'),
      })
      .from(users)
      .where(and(eq(users.banned, false), eq(users.isSolo, isSolo)))
  )

export const getModeRankForUser = async (
  db: DatabaseClient,
  userId: string,
  isSolo: boolean
) => {
  const rankedUsers = createModeRankedUsers(db, isSolo)
  return db
    .with(rankedUsers)
    .select({
      score: rankedUsers.score,
      globalRank: rankedUsers.globalRank,
      divisionRank: rankedUsers.divisionRank,
    })
    .from(rankedUsers)
    .where(eq(rankedUsers.id, userId))
    .then(takeUnique)
}

const modeNameSearchFilter = (name: SQLWrapper, search: string) => {
  const pattern = `%${search.toLowerCase().replace(/[\\%_]/g, '\\$&')}%`
  return sql`(
    lower(${name}::text) LIKE ${pattern} ESCAPE ${'\\'}
    OR ${name} % ${search}
    OR ${search} <% ${name}
  )`
}

const getModeLeaderboardWithTotal = async (
  db: DatabaseClient,
  limit: number,
  offset: number,
  division: string | undefined,
  isSolo: boolean
) => {
  const rankedUsers = createModeRankedUsers(db, isSolo)
  const whereClause = division ? eq(rankedUsers.division, division) : undefined

  const [totalRow, entries] = await Promise.all([
    db
      .with(rankedUsers)
      .select({ count: sql<number>`count(*)::int` })
      .from(rankedUsers)
      .where(whereClause)
      .then(takeUnique),
    limit > 0
      ? db
          .with(rankedUsers)
          .select({
            id: rankedUsers.id,
            name: rankedUsers.name,
            score: rankedUsers.score,
            division: rankedUsers.division,
            divisionRank: rankedUsers.divisionRank,
            globalRank: rankedUsers.globalRank,
          })
          .from(rankedUsers)
          .where(whereClause)
          .orderBy(asc(rankedUsers.globalRank))
          .limit(limit)
          .offset(offset)
      : Promise.resolve([]),
  ])

  return {
    total: totalRow?.count ?? 0,
    leaderboard: await hydrateLeaderboardEntries(db, entries),
  }
}

const searchModeLeaderboard = async (
  db: DatabaseClient,
  search: string,
  limit: number,
  offset: number,
  division: string | undefined,
  isSolo: boolean
) => {
  const rankedUsers = createModeRankedUsers(db, isSolo)
  const whereClause = and(
    modeNameSearchFilter(rankedUsers.name, search),
    division ? eq(rankedUsers.division, division) : undefined
  )

  const [totalRow, entries] = await Promise.all([
    db
      .with(rankedUsers)
      .select({ count: sql<number>`count(*)::int` })
      .from(rankedUsers)
      .where(whereClause)
      .then(takeUnique),
    db
      .with(rankedUsers)
      .select({
        id: rankedUsers.id,
        name: rankedUsers.name,
        score: rankedUsers.score,
        division: rankedUsers.division,
        divisionRank: rankedUsers.divisionRank,
        globalRank: rankedUsers.globalRank,
      })
      .from(rankedUsers)
      .where(whereClause)
      .orderBy(
        sql`similarity(${rankedUsers.name}, ${search}) DESC`,
        asc(rankedUsers.createdAt)
      )
      .limit(limit)
      .offset(offset),
  ])

  return {
    total: totalRow?.count ?? 0,
    leaderboard: await hydrateLeaderboardEntries(db, entries),
  }
}

export const searchLeaderboard = async (
  db: DatabaseClient,
  search: string,
  limit: number,
  offset: number,
  division?: string,
  isSolo?: boolean
) => {
  if (isSolo !== undefined) {
    return searchModeLeaderboard(db, search, limit, offset, division, isSolo)
  }

  const searchFilter = userNameSearchFilter(search)

  const whereClause = and(
    searchFilter,
    userIsPublicRankedSql,
    division ? eq(users.division, division) : undefined
  )

  const [totalRow, matchingUsers] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(whereClause)
      .then(takeUnique),
    db
      .select(leaderboardEntrySelection)
      .from(users)
      .where(whereClause)
      .orderBy(
        sql`similarity(${users.name}, ${search}) DESC`,
        asc(users.createdAt)
      )
      .limit(limit)
      .offset(offset),
  ])

  return {
    total: totalRow?.count ?? 0,
    leaderboard: await hydrateLeaderboardEntries(db, matchingUsers),
  }
}

const divisionWhereClause = and(
  userIsPublicRankedSql,
  eq(users.division, sql.placeholder('division'))
)

const preparedLeaderboardQueries = preparedPerDb(db => ({
  count: db
    .select({ count: sql<number>`count(*)::int` })
    .from(users)
    .where(userIsPublicRankedSql)
    .prepare('rctf_leaderboard_count'),
  divisionCount: db
    .select({ count: sql<number>`count(*)::int` })
    .from(users)
    .where(divisionWhereClause)
    .prepare('rctf_leaderboard_count_division'),
  page: db
    .select(leaderboardEntrySelection)
    .from(users)
    .where(userIsPublicRankedSql)
    .orderBy(leaderboardOrderSql)
    .limit(sql.placeholder('limit'))
    .offset(sql.placeholder('offset'))
    .prepare('rctf_leaderboard_page'),
  divisionPage: db
    .select(leaderboardEntrySelection)
    .from(users)
    .where(divisionWhereClause)
    .orderBy(leaderboardOrderSql)
    .limit(sql.placeholder('limit'))
    .offset(sql.placeholder('offset'))
    .prepare('rctf_leaderboard_page_division'),
}))

export const getLeaderboardWithTotal = async (
  db: DatabaseClient,
  limit: number,
  offset: number,
  division?: string,
  isSolo?: boolean
) => {
  if (isSolo !== undefined) {
    return getModeLeaderboardWithTotal(db, limit, offset, division, isSolo)
  }

  const prepared = preparedLeaderboardQueries(db)

  const [totalRow, leaderboard] = await Promise.all([
    (division
      ? prepared.divisionCount.execute({ division })
      : prepared.count.execute()
    ).then(takeUnique),
    limit > 0
      ? division
        ? prepared.divisionPage.execute({ division, limit, offset })
        : prepared.page.execute({ limit, offset })
      : Promise.resolve([]),
  ])

  return {
    total: totalRow?.count ?? 0,
    leaderboard: await hydrateLeaderboardEntries(db, leaderboard),
  }
}

export const getChallengeLeaderboardWithTotal = async (
  db: DatabaseClient,
  challengeId: string,
  limit: number,
  offset: number,
  division?: string,
  search?: string,
  isSolo?: boolean
) => {
  const challenge = await getChallenge(db, challengeId)
  if (!challenge) {
    return { total: 0, leaderboard: [] }
  }

  if (isSolo !== undefined) {
    const rankedUsers = createModeRankedUsers(db, isSolo)
    const whereClause = and(
      division ? eq(rankedUsers.division, division) : undefined,
      search ? modeNameSearchFilter(rankedUsers.name, search) : undefined
    )
    const solveJoin = and(
      eq(solves.userid, rankedUsers.id),
      eq(solves.challengeid, challengeId)
    )
    const orderBy =
      scoringKindOf(challenge.data) === ChallengeScoringKind.DYNAMIC
        ? [desc(solves.points), asc(solves.pointsUpdatedAt), asc(solves.userid)]
        : [asc(solves.createdat), asc(solves.userid)]

    const [totalRow, entries] = await Promise.all([
      db
        .with(rankedUsers)
        .select({ count: sql<number>`count(*)::int` })
        .from(rankedUsers)
        .innerJoin(solves, solveJoin)
        .where(whereClause)
        .then(takeUnique),
      db
        .with(rankedUsers)
        .select({
          id: rankedUsers.id,
          name: rankedUsers.name,
          score: rankedUsers.score,
          division: rankedUsers.division,
          divisionRank: rankedUsers.divisionRank,
          globalRank: rankedUsers.globalRank,
        })
        .from(rankedUsers)
        .innerJoin(solves, solveJoin)
        .where(whereClause)
        .orderBy(...orderBy)
        .limit(limit)
        .offset(offset),
    ])

    return {
      total: totalRow?.count ?? 0,
      leaderboard: await hydrateLeaderboardEntries(db, entries),
    }
  }

  const whereClause = and(
    userIsPublicRankedSql,
    division ? eq(users.division, division) : undefined,
    search ? userNameSearchFilter(search) : undefined
  )
  const solveJoin = and(
    eq(solves.userid, users.id),
    eq(solves.challengeid, challengeId)
  )
  const orderBy =
    scoringKindOf(challenge.data) === ChallengeScoringKind.DYNAMIC
      ? [desc(solves.points), asc(solves.pointsUpdatedAt), asc(solves.userid)]
      : [asc(solves.createdat), asc(solves.userid)]

  const [totalRow, leaderboard] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .innerJoin(solves, solveJoin)
      .where(whereClause)
      .then(takeUnique),
    db
      .select(leaderboardEntrySelection)
      .from(users)
      .innerJoin(solves, solveJoin)
      .where(whereClause)
      .orderBy(...orderBy)
      .limit(limit)
      .offset(offset),
  ])

  return {
    total: totalRow?.count ?? 0,
    leaderboard: await hydrateLeaderboardEntries(db, leaderboard),
  }
}

type LeaderboardFilters = {
  limit: number
  offset: number
  division?: string
  search?: string
  challenge?: string
  isSolo: boolean
}

export const getLeaderboardWithFilters = (
  db: DatabaseClient,
  { limit, offset, division, search, challenge, isSolo }: LeaderboardFilters
) => {
  if (challenge) {
    return getChallengeLeaderboardWithTotal(
      db,
      challenge,
      limit,
      offset,
      division,
      search,
      isSolo
    )
  }

  if (search) {
    return searchLeaderboard(db, search, limit, offset, division, isSolo)
  }

  return getLeaderboardWithTotal(db, limit, offset, division, isSolo)
}
