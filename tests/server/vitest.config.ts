import { defineConfig } from 'vitest/config'

// resource files are imported as inline strings by app code
const textLoader = {
  name: 'rctf-text-loader',
  transform(code: string, id: string) {
    if (/\.(lua|html|txt)(\?|$)/.test(id)) {
      return `export default ${JSON.stringify(code)}`
    }
  },
}

export default defineConfig({
  plugins: [textLoader],
  test: {
    globals: true,
    include: ['tests/**/*.test.ts'],
    setupFiles: ['setup.ts'],
    testTimeout: 30000,
    hookTimeout: 30000,
  },
})
