// Must be imported before anything that reads @rctf/config:
// serverless functions must never run migrations on cold start.
process.env.RCTF_DATABASE_MIGRATE ??= 'never'
