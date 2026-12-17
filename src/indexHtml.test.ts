import { readFileSync } from 'fs'
import { resolve } from 'path'

const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8')
const document = new DOMParser().parseFromString(html, 'text/html')
const sha384Hash = /^sha384-[A-Za-z0-9+/]{64}$/

describe('external scripts', () => {
  it('adds SRI and anonymous CORS to external script elements', () => {
    const scripts = document.querySelectorAll('script[src^="https://"]')

    expect(scripts.length).toBeGreaterThan(0)
    scripts.forEach((script) => {
      expect(script.getAttribute('integrity')).toMatch(sha384Hash)
      expect(script.getAttribute('crossorigin')).toBe('anonymous')
    })
  })

  it('adds SRI and anonymous CORS to the dynamically loaded Pendo agent', () => {
    const loader = Array.from(document.querySelectorAll('script')).find(
      (script) => script.textContent?.includes("'script', 'pendo'")
    )

    expect(loader).toBeDefined()
    expect(loader?.textContent).toMatch(
      /y\.integrity =\s*'sha384-[A-Za-z0-9+/]{64}'/
    )
    expect(loader?.textContent).toContain("y.crossOrigin = 'anonymous'")
  })
})
