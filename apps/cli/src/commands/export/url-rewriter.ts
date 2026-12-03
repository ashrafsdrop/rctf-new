import { readdirSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'path'

const listJsonFiles = (dir: string): string[] => {
  const result: string[] = []
  const stack = [dir]
  while (stack.length) {
    const current = stack.pop()!
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        stack.push(join(current, entry.name))
      } else if (entry.name.endsWith('.json')) {
        result.push(join(current, entry.name))
      }
    }
  }
  return result
}

export async function rewriteUrls(
  outputDir: string,
  urlMap: Map<string, string>
): Promise<void> {
  if (urlMap.size === 0) {
    return
  }

  const apiDataDir = join(outputDir, 'api-data')
  const entries = listJsonFiles(apiDataDir)

  console.log(`  Rewriting URLs in ${entries.length} JSON files...`)

  for (const filePath of entries) {
    let content = await readFile(filePath, 'utf8')
    let changed = false

    for (const [original, local] of urlMap) {
      if (content.includes(original)) {
        content = content.replaceAll(original, local)
        changed = true
      }
    }

    if (changed) {
      await writeFile(filePath, content)
    }
  }
}
