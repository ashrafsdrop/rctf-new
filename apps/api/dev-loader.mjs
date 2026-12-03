// Node module load hook: inlines text resources (.lua/.html/.txt) as default
// exports, mirroring the esbuild text loader used for production bundles.
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

export async function load(url, context, nextLoad) {
  if (/\.(lua|html|txt)(\?|$)/.test(url)) {
    const text = await readFile(fileURLToPath(url.split('?')[0]), 'utf8')
    return {
      format: 'module',
      source: `export default ${JSON.stringify(text)}`,
      shortCircuit: true,
    }
  }
  return nextLoad(url, context, nextLoad)
}
