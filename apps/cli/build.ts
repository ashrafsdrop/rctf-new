import { buildApp } from '@rctf/build'

await buildApp({
  root: import.meta.dirname,
  entrypoints: ['src/index.ts'],
})
