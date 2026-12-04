# Deploying rCTF on Vercel (Node.js)

This branch migrates rCTF from the Bun runtime to Node.js 22 and Vercel's
serverless model. The SvelteKit frontend, its UI, and every API contract are
unchanged — only the runtime and deployment differ.

## Architecture on Vercel

```
Vercel
├─ static SPA ........ apps/web (adapter-static output, served as-is)
├─ api/rctf.ts ....... the whole Hono API as one Node 22 function
│                      (rewrites: /api/* and /uploads/*)
├─ external scheduler . POST /api/internal/leaderboard/tick every minute
└─ external services . PostgreSQL, Redis, object storage, admin-bot,
                       docker-instancer / k8s-operator (self-hosted)
```

## Prerequisites

| Service               | Notes                                                                                                           |
| --------------------- | --------------------------------------------------------------------------------------------------------------- |
| PostgreSQL            | managed (Neon/Supabase/RDS…). Migrations run once, out-of-band                                                  |
| Redis                 | managed. Must accept TCP (ioredis); rate limits, caches, Lua scripts                                            |
| Object storage        | `uploads/s3`, `uploads/r2` or `uploads/gcs` provider — **the local disk provider cannot persist on serverless** |
| Admin-bot + instancer | unchanged, stay self-hosted (need Docker/browsers)                                                              |

## Environment variables (Vercel project settings)

See `.env.vercel.example` for the full template. Minimum set:

```
RCTF_TOKEN_KEY=            # 32-byte base64 AES key (generate: openssl rand -base64 32)
RCTF_ORIGIN=               # public site URL, e.g. https://ctf.example.com
RCTF_DATABASE_HOST/PORT/USERNAME/PASSWORD/DATABASE   # or RCTF_DATABASE_URL
RCTF_REDIS_HOST/PORT/PASSWORD  (or RCTF_REDIS_URL)
RCTF_DATABASE_MIGRATE=never   # functions must never migrate (shim enforces)
RCTF_UPLOAD_PROVIDER=uploads/s3   # + provider credentials
RCTF_INTERNAL_SECRET=       # enables POST/GET /api/internal/leaderboard/tick
```

Provider-specific options that have no dedicated env var go in
`RCTF_EXTRA_CONFIG` (inline YAML, e.g. instancers, admin-bot endpoint,
captcha, bloodbot). `rctf.d/` config files are not needed on Vercel.

## Database migrations

Run once per schema change from a machine with DB access (CI job recommended):

```
npm ci
npm run db:migrate            # drizzle-kit migrate (uses RCTF_DATABASE_*)
```

The function entry pins `RCTF_DATABASE_MIGRATE=never` automatically.

## Deploy

1. Push this branch to GitHub.
2. Import the repo in Vercel (framework preset: _Other_). `vercel.json`
   drives the install, web build, static output, and API rewrites.
3. Set the environment variables above.
4. Deploy.

Verify after deploy: `GET /api/healthz` → `ok`, `GET /api/readyz` → `ok`,
register/login flows, and the scoreboard.

## Leaderboard maintenance

Vercel Hobby doesn't allow the every-minute cron needed to keep leaderboard
scores and graph data fresh. Configure an external scheduler (for example,
cron-job.org) to `POST` `https://<your-domain>/api/internal/leaderboard/tick`
every minute, with the `x-rctf-internal-secret` header set to the same value
as `RCTF_INTERNAL_SECRET` in Vercel. The endpoint acquires the same advisory
leader lock the resident worker uses, drains the durable
`leaderboard:recompute` Redis list, and refreshes materialized ranks and graph
cache. The endpoint returns `403` if the header is missing or incorrect.

## Admin-bot / challenge instancing

Both remain external services (they need Docker + real browsers and cannot
run inside serverless functions). Deploy them from `deploy/admin-bot` and
`deploy/docker-instancer` as before; point them at the Vercel domain via
`RCTF_BASE_URL` / instancer config in `RCTF_EXTRA_CONFIG`.

## Known limitations (vs the Docker/Bun deployment)

| Limitation                                       | Detail                                                                                                                                    |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Request body ≈ 4.5 MB                            | Vercel function limit; large challenge attachments should be re-hosted or uploaded directly to object storage. Avatar (≤1 MB) unaffected. |
| Local upload provider                            | Non-persistent FS — use s3/r2/gcs providers                                                                                               |
| Function duration                                | 60s (`maxDuration` in vercel.json); flag submits are ms-scale, leaderboard ticks run under the advisory lock                              |
| Resident leaderboard worker                      | Not started on Vercel; replaced by the tick endpoint (identical lock + state model)                                                       |
| `tests/dynamic-scoring`, `tests/test-against-v1` | Full-stack Docker suites, still Bun-based; run via their compose stacks as CI jobs (not part of the Vercel build)                         |
| Vercel Hobby limits                              | Cron precision (above), bandwidth 100 GB, function timeouts — a real competition wants Pro                                                |
| Cold starts                                      | First request after idle pays module init (pg pool, redis, provider SDKs); a few hundred ms typical                                       |

## Local development (no Bun)

```
npm ci
docker compose -f compose.dev.yml up -d     # postgres 18 + redis 8.2
npm run db:migrate && npm run dev:seed
npm run dev                                 # API :3000 + web :5173 (Vite)
npm test                                    # vitest: web + server + admin-bot suites
```

Bun is not required at build or runtime anywhere in this tree.

## Rollback

The upstream `main` branch is untouched (`364dc3bc`). To revert, redeploy
the previous Docker image (`ghcr.io/otter-sec/rctf:<ref>`) — the database
schema is shared and backward-compatible within this migration (no schema
changes were made). Set `RCTF_DATABASE_MIGRATE` back to `before` on the
Docker deployment only if the Vercel deployment ran migrations newer than
that image (none in this branch).
