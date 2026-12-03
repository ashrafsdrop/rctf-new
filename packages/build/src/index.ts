import { readFileSync } from 'node:fs'
import { cp, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import * as esbuild from 'esbuild'

// esbuild can't tree-shake zod's `export * as locales` :shrug:
const stripZodLocales: esbuild.Plugin = {
  name: 'strip-zod-locales',
  setup: build => {
    build.onLoad(
      { filter: /[\\/]zod[\\/]v4[\\/]locales[\\/]index\.js$/ },
      () => ({
        contents: 'export { default as en } from "./en.js"',
        loader: 'js',
      })
    )
  },
}

export interface BuildAppOptions {
  root: string
  entrypoints: string[]
  /** source relative to root -> destination relative to dist */
  copy?: Record<string, string>
  runtimePackage?: boolean
  /** non-native deps to keep installed anyway */
  extraRuntimeDeps?: string[]
}

// native packages declare os/cpu constraints or a node-gyp build
const isNative = (name: string, from: string): boolean => {
  let file: string
  try {
    file = createRequire(from).resolve(`${name}/package.json`)
  } catch {
    return false
  }

  const meta = JSON.parse(readFileSync(file, 'utf8'))
  return (
    Boolean(meta.os || meta.cpu || meta.gypfile) ||
    Object.keys(meta.optionalDependencies ?? {}).some(dep =>
      isNative(dep, file)
    )
  )
}

// only deps with native binaries can't be bundled and must stay installed
const nativeDependencies = async (
  root: string,
  extra: string[]
): Promise<Record<string, string>> => {
  const pkg = JSON.parse(
    readFileSync(path.join(root, 'package.json'), 'utf8')
  )
  const deps = Object.entries(pkg.dependencies as Record<string, string>).filter(
    ([name]) =>
      extra.includes(name) || isNative(name, path.join(root, 'package.json'))
  )

  return Object.fromEntries(deps)
}

export const buildApp = async ({
  root,
  entrypoints,
  copy = {},
  runtimePackage = false,
  extraRuntimeDeps = [],
}: BuildAppOptions): Promise<void> => {
  const outdir = path.join(root, 'dist')
  await rm(outdir, { recursive: true, force: true })

  // native deps must stay external in every bundle mode; they resolve from
  // node_modules at runtime
  const natives = await nativeDependencies(root, extraRuntimeDeps)
  const external = Object.keys(natives)
  if (external.length) {
    console.log('external natives:', external.join(', '))
  }

  await esbuild.build({
    entryPoints: entrypoints.map(entry => path.join(root, entry)),
    outdir,
    bundle: true,
    platform: 'node',
    target: 'node22',
    format: 'esm',
    minify: true,
    sourcemap: true,
    splitting: true,
    entryNames: '[name]',
    chunkNames: 'chunks/[name]-[hash]',
    logLevel: 'info',
    plugins: [stripZodLocales],
    loader: { '.lua': 'text', '.html': 'text', '.txt': 'text' },
    external,
    // some bundled CJS deps still call require() for node builtins
    banner: {
      js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);",
    },
  })

  // the dist folder is deployed standalone, so pin its module type explicitly
  await writeFile(path.join(outdir, 'package.json'), '{ "type": "module" }\n')

  for (const [from, to] of Object.entries(copy)) {
    await cp(path.join(root, from), path.join(outdir, to), { recursive: true })
  }

  if (runtimePackage) {
    console.log('runtime deps:', Object.keys(natives).join(', '))
    await writeFile(
      path.join(outdir, 'runtime-package.json'),
      `${JSON.stringify({ dependencies: natives }, null, 2)}\n`
    )
  }
}
