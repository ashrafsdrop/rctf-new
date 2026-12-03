import { expect } from 'vitest'

// matchers provided globally by bun:test that vitest doesn't ship
expect.extend({
  toBeString(received: unknown) {
    return {
      pass: typeof received === 'string',
      message: () => `expected ${received} ${this.isNot ? 'not ' : ''}to be a string`,
    }
  },
  toBeNumber(received: unknown) {
    return {
      pass: typeof received === 'number',
      message: () => `expected ${received} ${this.isNot ? 'not ' : ''}to be a number`,
    }
  },
  toBeBoolean(received: unknown) {
    return {
      pass: typeof received === 'boolean',
      message: () => `expected ${received} ${this.isNot ? 'not ' : ''}to be a boolean`,
    }
  },
})
