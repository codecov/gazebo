import { sentryVitePlugin } from '@sentry/vite-plugin'

import viteConfig from '../vite.config.mjs'

vi.mock('vite', () => ({
  defineConfig: (config: unknown) => config,
  loadEnv: vi.fn(() => ({})),
}))

vi.mock('@codecov/vite-plugin', () => ({
  codecovVitePlugin: vi.fn(),
}))

vi.mock('@sentry/vite-plugin', () => ({
  sentryVitePlugin: vi.fn(() => ({ name: 'sentry-vite-plugin' })),
}))

vi.mock('@vitejs/plugin-react', () => ({ default: vi.fn() }))
vi.mock('@vitejs/plugin-legacy', () => ({ default: vi.fn() }))
vi.mock('vite-tsconfig-paths', () => ({ default: vi.fn() }))
vi.mock('vite-plugin-ejs', () => ({ ViteEjsPlugin: vi.fn() }))
vi.mock('vite-plugin-svgr', () => ({ default: vi.fn() }))

vi.mock('@acemarke/react-prod-sourcemaps', () => ({
  ViteReactSourcemapsPlugin: vi.fn(() => ({
    name: 'vite-react-sourcemaps-plugin',
  })),
}))

const originalSentryAuthToken = process.env.SENTRY_AUTH_TOKEN

afterEach(() => {
  vi.clearAllMocks()
  if (originalSentryAuthToken === undefined) {
    delete process.env.SENTRY_AUTH_TOKEN
  } else {
    process.env.SENTRY_AUTH_TOKEN = originalSentryAuthToken
  }
})

describe('production source maps', () => {
  it('hides and deletes source maps after uploading them to Sentry', () => {
    process.env.SENTRY_AUTH_TOKEN = 'test-token'

    const config = viteConfig({ command: 'build', mode: 'production' })

    expect(config.build?.sourcemap).toBe('hidden')
    expect(sentryVitePlugin).toHaveBeenCalledWith(
      expect.objectContaining({
        sourcemaps: {
          filesToDeleteAfterUpload: ['build/**/*.map'],
        },
      })
    )
  })

  it('does not generate source maps without Sentry', () => {
    delete process.env.SENTRY_AUTH_TOKEN

    const config = viteConfig({ command: 'build', mode: 'production' })

    expect(config.build?.sourcemap).toBe(false)
    expect(sentryVitePlugin).not.toHaveBeenCalled()
  })
})
