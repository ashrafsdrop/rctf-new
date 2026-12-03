import { buildApp } from '@rctf/build'

await buildApp({
  root: import.meta.dirname,
  entrypoints: ['src/index.ts', 'src/workers/leaderboard.ts'],
  runtimePackage: true,
  // sharp's package.json isn't exported for resolution, so the native-detection
  // heuristic misses it; its libvips bindings must stay installed at runtime
  extraRuntimeDeps: ['sharp'],
})
