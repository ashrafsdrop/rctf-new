// Vercel Node function entry: serves /api/* and /uploads/*.
// Import the env shim first so config never attempts a cold-start migration.
import '../apps/api/vercel-env.mjs'
import { handle } from 'hono/vercel'
import { setupFullApiApp } from '../apps/api/src/index'

const app = await setupFullApiApp()

export default handle(app)
