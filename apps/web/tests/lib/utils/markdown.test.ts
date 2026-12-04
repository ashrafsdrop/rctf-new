import { parseMarkdown } from '$lib/utils/markdown'
import { describe, expect, test } from 'vitest'

describe('parseMarkdown countdown tags', () => {
  test.each(['<timer></timer>', '<timer/>', '<timer>'])(
    'omits %s while preserving surrounding content',
    timerTag => {
      const html = parseMarkdown(`## Heading\n\n${timerTag}\n\nVisible content`)

      expect(html).toContain('<h2>Heading</h2>')
      expect(html).toContain('<p>Visible content</p>')
      expect(html).not.toContain('timer')
    }
  )
})
